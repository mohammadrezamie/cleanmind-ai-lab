import {test,expect} from "@playwright/test";
import {hasBenchmarkEvidence} from "../src/components/battleEvidence";
import type {BenchmarkResult} from "../src/types";

test("the benchmark contract rejects wrong conditions and incomplete time series",()=>{
  const options={duration_s:20,moving_cart:false,initial_battery_percent:100};
  for(const value of [null,{},[],{duration_s:20,frames:[]},{duration_s:5}]){
    expect(hasBenchmarkEvidence(value,options)).toBe(false);
  }
});

test("guided benchmark retries the same failed or mismatched experiment without fictitious results",async({page,baseURL},info)=>{
  test.setTimeout(120000);
  const origin=new URL(baseURL!).origin;
  const external:string[]=[],errors:string[]=[],requests:unknown[]=[];
  page.on("pageerror",e=>errors.push(e.message));
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol))return route.continue();
    if(url.origin!==origin){external.push(url.href);return route.abort();}
    if(url.pathname!=="/api/benchmark"||route.request().method()!=="POST")return route.continue();
    requests.push(route.request().postDataJSON());
    if(requests.length===1)return route.fulfill({status:503,body:"Unavailable"});
    if(requests.length===2)return route.fulfill({json:{seed:7,duration_s:5,frames:[]}});
    return route.continue();
  });
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1024,height:768});
  await page.addInitScript(()=>{
    const getContext=HTMLCanvasElement.prototype.getContext;
    Reflect.set(HTMLCanvasElement.prototype,"getContext",function(this:HTMLCanvasElement,mode:string,...args:unknown[]){
      if(["webgl","webgl2","experimental-webgl"].includes(mode))return null;
      return Reflect.apply(getContext,this,[mode,...args]);
    });
  });
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Algorithm Battle",exact:true}).click();
  const battle=page.getByRole("main",{name:"Algorithm Battle"}),retry=battle.getByRole("button",{name:"Retry benchmark"});
  await expect(battle.getByRole("alert")).toContainText("هنوز نتیجه‌ای");
  await expect(battle.locator(".battle-run")).toHaveCount(0);
  await retry.click();
  await expect(battle.getByRole("alert")).toContainText("سازگار نیست");
  await expect(battle.locator(".battle-run")).toHaveCount(0);
  await page.screenshot({path:info.outputPath("guided-benchmark-recovery.png"),animations:"disabled"});
  const measured=page.waitForResponse(r=>r.url()===origin+"/api/benchmark"&&r.ok(),{timeout:60000});
  await retry.click();
  const result=await (await measured).json() as BenchmarkResult;
  expect(hasBenchmarkEvidence(result,{duration_s:20,moving_cart:false,initial_battery_percent:100})).toBe(true);
  await expect(battle.getByLabel("Benchmark protocol")).toBeVisible();
  await expect(battle.getByRole("alert")).toHaveCount(0);
  await expect(battle.getByLabel("Measured cleaned cells")).toHaveText(result.frames[0].snapshots.map(s=>s.coverage.cleaned_cell_count+" / "+s.coverage.cleanable_cell_count));
  expect(requests).toEqual(Array(3).fill(requests[0]));
  expect(external).toEqual([]);expect(errors).toEqual([]);
});
