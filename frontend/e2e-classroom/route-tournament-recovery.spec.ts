import {expect, test} from "@playwright/test";

test("the guided route tournament retries the same scenario without showing stale measurements",async({page,baseURL},info)=>{
  const failures:string[]=[];
  const egress:string[]=[];
  const origin=new URL(baseURL!).origin;
  page.on("pageerror",error=>failures.push(error.message));
  await page.route(/.*/,route=>{
    const url=new URL(route.request().url());
    if(!["https:","http:"].includes(url.protocol)||url.origin===origin)return route.continue();
    egress.push(url.href);return route.abort();
  });
  const calls:string[]=[];
  const failed=new Set<string>();
  const endpoint=origin+"/api/route-comparison";
  await page.route(endpoint,route=>{
    const request=route.request();
    expect(request.method()).toBe("POST");
    const {scenario}=request.postDataJSON();
    calls.push(scenario);
    if(!failed.has(scenario)){
      failed.add(scenario);
      return route.fulfill({status:503,json:{detail:"Synthetic classroom interruption"}});
    }
    return route.continue();
  });
  await page.setViewportSize({width:1024,height:768});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Route planning tournament",exact:true}).click();
  const arena=page.getByRole("main",{name:"Route planning tournament"});
  const step=page.getByLabel("Slide step");
  const next=page.getByRole("button",{name:"بعدی",exact:true});
  const recovery=arena.getByRole("button",{name:"Retry route comparison"});
  const waitFailed=async()=>{
    await expect(arena.getByRole("alert")).toBeVisible();
    await expect(arena.getByRole("status")).toHaveText("نتایج پایتون در دسترس نیست");
    await expect(recovery).toBeInViewport();
    await expect(arena.getByLabel("Route cost")).toHaveCount(0);
    await expect(arena.getByLabel("Comparison conclusion")).toHaveCount(0);
  };
  await waitFailed();
  await expect(step).toHaveText("1 / 4");
  await next.click();await next.click();
  await expect(step).toHaveText("3 / 4");
  const ready=page.waitForResponse(r=>r.url()===endpoint&&r.status()===200);
  await recovery.press("Enter");
  const furnished=await (await ready).json();
  expect(furnished.scenario).toBe("furnished");
  expect(furnished.results.map((r:{cost:number;expanded_count:number})=>[r.cost,r.expanded_count])).toEqual([[24,54],[24,181]]);
  await expect(arena.getByRole("status")).toHaveText("PYTHON RESULTS READY");
  await expect(step).toHaveText("3 / 4");
  await expect(arena.getByLabel("Route cost")).toHaveText(["24","24"]);
  await expect(arena.getByLabel("Expanded nodes")).toHaveText(["54","181"]);
  await expect(arena.getByLabel("Computed route")).toHaveCount(2);
  await next.click();
  await expect(step).toHaveText("4 / 4");
  await waitFailed();
  await page.screenshot({path:info.outputPath("guided-route-tournament-retry.png"),animations:"disabled"});
  const blockedReady=page.waitForResponse(r=>r.url()===endpoint&&r.status()===200);
  await recovery.press("Enter");
  const blocked=await (await blockedReady).json();
  expect(blocked.scenario).toBe("blocked");
  expect(blocked.results.map((r:{status:string;cost:number|null;expanded_count:number})=>[r.status,r.cost,r.expanded_count])).toEqual([["no_path",null,108],["no_path",null,108]]);
  await expect(arena.getByLabel("Comparison conclusion")).toHaveText("هر دو روش نبود مسیر را تشخیص دادند.");
  await expect(arena.getByLabel("Computed route")).toHaveCount(0);
  expect(calls).toEqual(["furnished","furnished","blocked","blocked"]);
  expect(failures).toEqual([]);
  expect(egress).toEqual([]);
});
