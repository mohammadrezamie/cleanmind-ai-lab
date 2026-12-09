import {expect, test} from "@playwright/test";
import type {Comparison} from "../src/routeComparison";

test("incomplete or inconsistent Python comparisons never replace the classroom slide",async({page,baseURL})=>{
  const origin=new URL(baseURL!).origin;
  const endpoint=origin+"/api/route-comparison";
  const pageErrors:string[]=[],egress:string[]=[],calls:string[]=[];
  page.on("pageerror",error=>pageErrors.push(error.message));
  await page.route(/.*/,route=>{
    const url=new URL(route.request().url());
    if(!["https:","http:"].includes(url.protocol)||url.origin===origin)return route.continue();
    egress.push(url.href);
    return route.abort();
  });
  const mutations=[
    (result:Comparison)=>({...result,blocked:undefined}),
    (result:Comparison)=>({...result,columns:result.columns+100}),
    (result:Comparison)=>({...result,results:[{...result.results[0],expanded_count:result.results[0].expanded_count+1},result.results[1]]}),
    (result:Comparison)=>({...result,results:[result.results[0],{...result.results[1],cost:(result.results[1].cost??0)+1}]}),
  ];
  await page.route(endpoint,async route=>{
    const request=route.request();
    expect(request.method()).toBe("POST");
    const {scenario}=request.postDataJSON();
    calls.push(scenario);
    const mutate=mutations[calls.length-1];
    if(!mutate)return route.continue();
    const authentic=await route.fetch();
    expect(authentic.ok()).toBe(true);
    await route.fulfill({response:authentic,json:mutate(await authentic.json())});
  });
  await page.setViewportSize({width:1280,height:720});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Route planning tournament",exact:true}).click();
  const arena=page.getByRole("main",{name:"Route planning tournament"});
  const retry=arena.getByRole("button",{name:"Retry route comparison"});
  const before=await page.getByLabel("Slide number").getAttribute("data-slide-number");
  for(let i=0;i<mutations.length;i++){
    await expect(retry).toBeVisible({timeout:4000});
    await expect(arena.getByRole("alert")).toBeVisible();
    await expect(arena.getByLabel("Route cost")).toHaveCount(0);
    await expect(arena.getByLabel("Expanded nodes")).toHaveCount(0);
    await expect(page.getByLabel("Slide number")).toHaveAttribute("data-slide-number",before!);
    expect(calls).toHaveLength(i+1);
    await retry.press("Enter");
  }
  await expect(arena.getByRole("status")).toHaveText("PYTHON RESULTS READY");
  const next=page.getByRole("button",{name:"بعدی",exact:true});
  await next.click();await next.click();
  await expect(arena.getByLabel("Route cost")).toHaveText(["24","24"]);
  await expect(arena.getByLabel("Expanded nodes")).toHaveText(["54","181"]);
  expect(calls).toEqual(["furnished","furnished","furnished","furnished","furnished"]);
  expect(pageErrors).toEqual([]);
  expect(egress).toEqual([]);
});
