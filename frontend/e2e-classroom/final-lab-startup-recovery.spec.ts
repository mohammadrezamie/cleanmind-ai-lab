import {expect, test} from "@playwright/test";

test("the final lab explicitly retries a failed startup and cleans up an unprepared session",async({page,baseURL})=>{
 const origin=new URL(baseURL!).origin;
 const outside:string[]=[];
 const errors:string[]=[];
 await page.route(/.*/,route=>{
  const url=new URL(route.request().url());
  if(!["https:","http:"].includes(url.protocol)||url.origin===origin)return route.continue();
  outside.push(url.href);
  return route.abort();
 });
 page.on("pageerror",error=>errors.push(error.message));
 const creates:unknown[]=[];
 const releases:string[]=[];
 const sessionRoot=origin+"/api/sessions";
 page.on("request",r=>{
  if(r.method()==="DELETE"&&r.url().startsWith(sessionRoot+"/"))releases.push(r.url());
 });
 await page.route(sessionRoot,route=>{
  if(route.request().method()!=="POST")return route.continue();
  creates.push(route.request().postDataJSON());
  if(creates.length===1)return route.fulfill({status:503,json:{detail:"Synthetic startup interruption"}});
  return route.continue();
 });
 let prepares=0;
 await page.route(/\/api\/sessions\/[^/]+\/commands$/,route=>{
  const request=route.request();
  if(request.method()==="POST"&&request.postDataJSON().command==="integrated_mission"){
   prepares++;
   if(prepares===1)return route.fulfill({status:503,json:{detail:"Synthetic preparation interruption"}});
  }
  return route.continue();
 });
 await page.setViewportSize({width:1024,height:768});
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.goto("/");
 await page.getByRole("button",{name:"Open chapter overview"}).click();
 const first=page.waitForResponse(r=>r.url()===sessionRoot&&r.status()===503);
 await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
 await first;
 const lab=page.getByRole("main",{name:"Final live simulation"});
 const status=lab.getByRole("status");
 const tick=lab.getByLabel("Live simulation tick");
 const step=lab.getByLabel("Step live run");
 const retry=lab.getByRole("button",{name:"دوباره آزمایش را آغاز کن",exact:true});
 await expect(status).toHaveText("آزمایش هنوز آغاز نشده است",{timeout:4000});
 await expect(step).toBeDisabled();
 await expect(tick).toHaveText("—");
 expect(creates).toHaveLength(1);
 const failedSession=page.waitForResponse(r=>r.url()===sessionRoot&&r.request().method()==="POST"&&r.ok());
 const released=page.waitForResponse(r=>r.url().startsWith(sessionRoot+"/")&&r.request().method()==="DELETE");
 await retry.focus();
 await retry.press("Enter");
 const abandoned=await (await failedSession).json();
 expect((await released).status()).toBe(204);
 await expect(status).toHaveText("آزمایش هنوز آغاز نشده است");
 expect((await page.request.get(sessionRoot+"/"+abandoned.session_id)).status()).toBe(404);
 expect(creates).toHaveLength(2);
 expect(releases).toEqual([sessionRoot+"/"+abandoned.session_id]);
 await expect(step).toBeDisabled();
 const actualSession=page.waitForResponse(r=>r.url()===sessionRoot&&r.request().method()==="POST"&&r.ok());
 await retry.focus();
 await retry.press("Enter");
 const actual=await (await actualSession).json();
 expect(actual.session_id).not.toBe(abandoned.session_id);
 expect(creates).toEqual([creates[0],creates[0],creates[0]]);
 await expect(lab.getByLabel("Live room")).toHaveValue("apartment");
 await expect(lab.getByLabel("Live algorithm")).toHaveValue("integrated-mission");
 await expect(status).toHaveText("PYTHON CONNECTED");
 await expect(lab.getByRole("alert")).toHaveCount(0);
 await expect(tick).toHaveText("0");
 const stepped=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="single_step");
 await step.click();
 expect((await (await stepped).json()).tick).toBe(1);
 await expect(tick).toHaveText("1");
 await expect.poll(()=>lab.evaluate(el=>Math.max(el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth))).toBeLessThanOrEqual(1);
 expect(errors).toEqual([]);
 expect(outside).toEqual([]);
});
