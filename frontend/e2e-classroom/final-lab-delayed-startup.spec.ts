import { expect,test } from "@playwright/test";

const hold=()=>{let resume!:()=>void;const wait=new Promise<void>(resolve=>{resume=resolve;});return {wait,resume};};

test("a delayed start cannot block a fresh retry or take over its session",async({page,baseURL})=>{
 const origin=new URL(baseURL!).origin;
 const base=origin+"/api/sessions";
 const delayedCreate=hold(),delayedPrepare=hold();
 const creates:string[]=[],deleted:string[]=[],outside:string[]=[],errors:string[]=[];
 let prepared=0;
 const wsStarts:string[]=[];
 page.on("pageerror",error=>errors.push(error.message));
 page.on("websocket",socket=>wsStarts.push(socket.url()));
 page.on("request",r=>{if(r.method()==="DELETE"&&r.url().startsWith(base+"/"))deleted.push(r.url().slice(base.length+1));});
 await page.route(/.*/,route=>{
  const url=new URL(route.request().url());
  if(!["https:","http:"].includes(url.protocol)||url.origin===origin)return route.continue();
  outside.push(url.href);
  return route.abort();
 });
 await page.route(base,async route=>{
  if(route.request().method()!=="POST")return route.continue();
  const response=await route.fetch();
  expect(response.ok()).toBe(true);
  creates.push((await response.json()).session_id);
  if(creates.length===1)await delayedCreate.wait;
  await route.fulfill({response});
 });
 await page.route(/\/api\/sessions\/[^/]+\/commands$/,async route=>{
  if(route.request().method()!=="POST"||route.request().postDataJSON().command!=="integrated_mission")return route.continue();
  const response=await route.fetch();
  expect(response.ok()).toBe(true);
  if(++prepared===1)await delayedPrepare.wait;
  await route.fulfill({response});
 });
 try{
  await page.setViewportSize({width:1024,height:768});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  const status=lab.getByRole("status");
  const retry=lab.getByRole("button",{name:"دوباره آزمایش را آغاز کن",exact:true});
  const tick=lab.getByLabel("Live simulation tick");
  const step=lab.getByLabel("Step live run");
  await expect.poll(()=>creates.length).toBe(1);
  await expect(status).toHaveText("آزمایش هنوز آغاز نشده است",{timeout:12_000});
  await expect(tick).toHaveText("—");
  await expect(step).toBeDisabled();
  await retry.click();
  await expect.poll(()=>prepared).toBe(1);
  await expect(status).toHaveText("آزمایش هنوز آغاز نشده است",{timeout:12_000});
  const second=creates[1];
  await expect.poll(()=>deleted).toEqual([second]);
  expect((await page.request.get(base+"/"+second)).status()).toBe(404);
  await retry.click();
  await expect(status).toHaveText("PYTHON CONNECTED");
  const [first, ,live]=creates;
  expect(new Set(creates).size).toBe(3);
  await expect(tick).toHaveText("0");
  const firstReleased=page.waitForResponse(r=>r.request().method()==="DELETE"&&r.url()===base+"/"+first);
  delayedCreate.resume();
  delayedPrepare.resume();
  expect((await firstReleased).status()).toBe(204);
  expect((await page.request.get(base+"/"+first)).status()).toBe(404);
  expect((await page.request.get(base+"/"+live)).status()).toBe(200);
  expect(wsStarts).toHaveLength(1);
  expect(wsStarts[0]).toContain(live);
  expect(deleted).toEqual([second,first]);
  await step.click();
  await expect(tick).toHaveText("1");
  await expect(status).toHaveText("PYTHON CONNECTED");
  expect(outside).toEqual([]);
  expect(errors).toEqual([]);
 }finally{delayedCreate.resume();delayedPrepare.resume();}
});
