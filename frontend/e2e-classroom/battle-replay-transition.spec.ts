import {expect,test} from "@playwright/test";

test("a queued replay tick cannot erase the measured result reveal",async({page,baseURL})=>{
  const origin=new URL(baseURL!).origin;
  const errors:string[]=[];
  page.on("pageerror",error=>errors.push(error.message));
  await page.route(/.*/,route=>{
    const url=new URL(route.request().url());
    return url.origin===origin||!["http:","https:"].includes(url.protocol)?route.continue():route.abort();
  });
  // This is a replay-timing check; use the supported 2D renderer to isolate it from GPU load.
  await page.addInitScript(()=>{
    const getContext=HTMLCanvasElement.prototype.getContext;
    Reflect.set(HTMLCanvasElement.prototype,"getContext",function(this:HTMLCanvasElement,name:string,...args:unknown[]){
      if (name==="webgl"||name==="webgl2"||name==="experimental-webgl") return null;
      return Reflect.apply(getContext,this,[name,...args]);
    });
  });
  // Use normal motion so this test continues to exercise a genuinely scheduled replay tick.
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=study");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Algorithm Battle",exact:true}).click();
  const battle=page.getByRole("main",{name:"Algorithm Battle"});
  const next=page.getByRole("button",{name:"بعدی",exact:true});
  await expect(battle.getByLabel("Benchmark protocol")).toBeVisible({timeout:60_000});
  await page.evaluate(()=>{
    const schedule=window.setTimeout.bind(window);
    const replay=window as typeof window & {qaDeliverReplayTick?:()=>void};
    window.setTimeout=(callback,delay,...args)=>{
      if(delay===1000&&typeof callback==="function"&&!replay.qaDeliverReplayTick){
        replay.qaDeliverReplayTick=()=>{callback(...args);};
      }
      return schedule(callback,delay,...args);
    };
  });
  await next.click();
  await expect(page.getByLabel("Slide step")).toHaveText("2 / 3");
  await page.waitForFunction(()=>typeof (window as typeof window & {qaDeliverReplayTick?:()=>void}).qaDeliverReplayTick==="function");
  await next.click();
  await expect(page.getByLabel("Slide step")).toHaveText("3 / 3");
  await expect(battle.getByLabel("Comparison clock")).toHaveText("20 / 20 s");
  await page.evaluate(async()=>{
    const replay=window as typeof window & {qaDeliverReplayTick?:()=>void};
    replay.qaDeliverReplayTick?.();
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  });
  await expect(battle.getByLabel("Comparison clock")).toHaveText("20 / 20 s",{timeout:3000});
  await expect(battle.getByRole("img",{name:"Measured coverage over comparison time"})).toBeVisible();
  await expect(battle.getByLabel("Coverage difference")).toHaveText("0.09 pp");
  expect(errors).toEqual([]);
});
