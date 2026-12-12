import {expect, test} from "@playwright/test";

for(const mode of ["inspect","study"] as const){
 test(`Python source retry and keyboard stay local in ${mode}`,async({page,baseURL})=>{
  const origin=new URL(baseURL!).origin, url=origin+"/api/algorithms/astar/source";
  let reads=0,commands=0,sessions=0,id="";const external:string[]=[],errors:string[]=[];
  page.on("websocket",socket=>{const match=new URL(socket.url()).pathname.match(/^\/api\/sessions\/([^/]+)\/stream$/);if(match)id=match[1];});
  let releaseFirst:()=>void=()=>{};
  const held=new Promise<void>(resolve=>{releaseFirst=resolve;});
  page.on("pageerror",error=>errors.push(error.message));
  page.on("request",r=>{
   if(r.method()!=="POST")return;
   if(r.url()===origin+"/api/sessions")sessions++;
   if(r.url().endsWith("/commands"))commands++;
  });
  await page.route(/.*/,route=>{
   const target=new URL(route.request().url());
   if(!/^https?:$/.test(target.protocol)||target.origin===origin)return route.continue();
   external.push(target.origin);return route.abort();
  });
  await page.route(url,async route=>{
   reads++;
   if(reads===1){
    if(mode==="study")await held;
    return route.fulfill({status:503,json:{detail:"Synthetic local source interruption"}}).catch(()=>{});
   }
   if(reads===2)return route.fulfill({status:200,json:{id:"dwa",path:"not-the-lesson.py",code:"def wrong(): pass",line_start:1}});
   return route.continue();
  });
  await page.setViewportSize(mode==="inspect"?{width:1280,height:720}:{width:1024,height:768});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/?view="+mode);
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"A* Search",exact:true}).click();
  const chapter=page.getByRole("main",{name:"A* Search",exact:true});
  await expect(chapter.locator(".lesson-engine")).toHaveText("PYTHON CONNECTED");
  if(mode==="inspect")await chapter.getByRole("button",{name:"Python source",exact:true}).click();
  else{
   const next=page.getByRole("button",{name:"بعدی",exact:true});
   await next.click();await next.click();
   await expect(page.getByLabel("Slide step")).toHaveText("3 / 5");
   await expect(chapter.getByLabel("Mathematical formula")).toContainText("f(n)");
   await expect.poll(()=>commands).toBeGreaterThanOrEqual(3);
   await expect.poll(async()=>id&&(await (await page.request.get(origin+"/api/sessions/"+id)).json()).running).toBe(false);
  }
  const position=await page.getByLabel("Slide number").getAttribute("data-slide-number");
  const count=commands, tick=await chapter.locator(".lesson-tick b").textContent();
  const retry=chapter.getByRole("button",{name:"دریافت دوبارهٔ کد پایتون",exact:true});
  try {
   await expect(chapter.getByRole("alert")).toBeVisible({timeout:mode==="study"?12000:3000});
  } finally {releaseFirst();}
  await retry.press("Enter");
  await expect.poll(()=>reads).toBe(2);
  await expect(retry).toBeFocused();
  await expect(chapter.getByText("def wrong(): pass",{exact:true})).toHaveCount(0);
  await retry.press("Enter");
  const source=chapter.getByRole("region",{name:"Actual Python source",exact:true});
  await expect(source).toContainText("def astar");
  await expect(source).toHaveAttribute("dir","ltr");
  await expect(source).toHaveCSS("text-align","left");
  await expect(chapter.locator(".lesson-engine")).toHaveText("PYTHON CONNECTED");
  await expect(chapter.locator(".lesson-tick b")).toHaveText(tick!);
  expect(reads).toBe(3);expect(sessions).toBe(1);expect(commands).toBe(count);
  if(mode==="inspect"){
   await expect(source).toBeFocused();
   await source.evaluate(el=>{el.scrollTop=0;});
   await source.press("PageDown");
   await expect.poll(()=>source.evaluate(el=>el.scrollTop)).toBeGreaterThan(0);
   await expect(source).toBeFocused();
   await source.press("Home");
   await expect.poll(()=>source.evaluate(el=>el.scrollTop)).toBe(0);
   await expect(source.locator(".ide-line-number").first()).toBeVisible();
  }else{
   await expect(source).toBeFocused();
   await expect.poll(()=>chapter.evaluate(el=>el.scrollHeight-el.clientHeight)).toBeLessThanOrEqual(1);
  }
  await expect(page.getByLabel("Slide number")).toHaveAttribute("data-slide-number",position!);
  expect(external).toEqual([]);expect(errors).toEqual([]);
 });
}
