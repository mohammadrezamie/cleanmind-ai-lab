import {expect, test} from "@playwright/test";
import type { Page } from "@playwright/test";

const key="cleanmind.compact-reveal.v1";
const openChapter=async(page:Page,name:string)=>{
 await page.getByRole("button",{name:"Open chapter overview"}).click();
 await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name,exact:true}).click();
};
const slide=(page:Page)=>page.getByLabel("Slide number");

test("a compact reload restores the exact reveal in only the current tab",async({page,context,baseURL})=>{
 const origin=new URL(baseURL!).origin,external:string[]=[],errors:string[]=[];
 await context.route(/.*/,route=>{
  const u=new URL(route.request().url());
  if(!/^https?:$/.test(u.protocol)||u.origin===origin)return route.continue();
  external.push(u.origin);return route.abort();
 });
 page.on("pageerror",e=>errors.push(e.message));
 await page.setViewportSize({width:1024,height:768});
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.addInitScript(()=>{
  const getContext=HTMLCanvasElement.prototype.getContext;
  Reflect.set(HTMLCanvasElement.prototype,"getContext",function(this:HTMLCanvasElement,type:string,...args:unknown[]){
   return /^webgl|^experimental-webgl/.test(type)?null:Reflect.apply(getContext,this,[type,...args]);
  });
 });
 await page.goto("/");
 await openChapter(page,"Robot anatomy");
 await page.keyboard.press("PageDown");await page.keyboard.press("PageDown");
 await expect(page.locator(".guided-deck")).toHaveAttribute("data-slide-step","3");
 const before=await slide(page).getAttribute("data-slide-number");
 await page.reload();
 await expect(slide(page)).toHaveAttribute("data-slide-number",before!);
 await expect(page.locator(".guided-deck")).toHaveAttribute("data-slide-step","3");
 await expect(page).toHaveURL(origin+"/");
 await page.keyboard.press("PageDown");
 await expect(page.locator(".guided-deck")).toHaveAttribute("data-slide-step","4");
 const other=await context.newPage();
 await other.goto("/");
 await expect(slide(other)).toHaveAttribute("data-slide-number","1");
 await other.close();
 await expect(page.locator(".guided-deck")).toHaveAttribute("data-slide-step","4");
 await page.getByRole("button",{name:"Return to opening"}).click();
 await page.reload();
 await expect(slide(page)).toHaveAttribute("data-slide-number","1");
 expect(errors).toEqual([]);expect(external).toEqual([]);
});

test("a live slide reload starts a new paused Python session, not stale telemetry",async({page,baseURL})=>{
 const origin=new URL(baseURL!).origin,external:string[]=[],errors:string[]=[],sessions:string[]=[];
 await page.route(/.*/,route=>{
  const u=new URL(route.request().url());
  if(!/^https?:$/.test(u.protocol)||u.origin===origin)return route.continue();
  external.push(u.origin);return route.abort();
 });
 page.on("pageerror",e=>errors.push(e.message));
 page.on("websocket",socket=>{
  const match=new URL(socket.url()).pathname.match(/^\/api\/sessions\/([^/]+)\/stream$/);
  if(match)sessions.push(match[1]);
 });
 await page.setViewportSize({width:1280,height:720});await page.emulateMedia({reducedMotion:"reduce"});
 await page.goto("/");
 await openChapter(page,"Final live simulation");
 const lab=page.getByRole("main",{name:"Final live simulation"});
 const tick=lab.getByLabel("Live simulation tick");
 await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
 await lab.getByLabel("Step live run").click();await expect(tick).toHaveText("1");
 await expect.poll(()=>sessions.length).toBe(1);
 const before=await slide(page).getAttribute("data-slide-number");
 await page.reload();
 await expect(slide(page)).toHaveAttribute("data-slide-number",before!);
 await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
 await expect(tick).toHaveText("0");
 await expect.poll(()=>sessions.length).toBe(2);
 expect(sessions[0]).not.toBe(sessions[1]);
 await lab.getByLabel("Step live run").press("Enter");await expect(tick).toHaveText("1");
 expect(external).toEqual([]);expect(errors).toEqual([]);
});

test("explicit return, different deck, invalid cursor and blocked storage stay safe",async({page,context})=>{
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.goto("/?resume=anatomy.2");
 await expect(page.locator(".guided-deck")).toHaveAttribute("data-slide-step","3");
 await page.reload();
 await expect(page.locator(".guided-deck")).toHaveAttribute("data-slide-step","3");
 const stored=await page.evaluate(key=>sessionStorage.getItem(key),key);
 expect(stored).not.toBeNull();
 expect(Object.keys(JSON.parse(stored!)).sort()).toEqual(["cursor","deck"]);
 await page.evaluate(({key,stored})=>{const data=JSON.parse(stored!);data.cursor="anatomy.99";sessionStorage.setItem(key,JSON.stringify(data));},{key,stored});
 await page.reload();await expect(slide(page)).toHaveAttribute("data-slide-number","1");
 await page.evaluate(({key,stored})=>{const data=JSON.parse(stored!);data.deck="different";sessionStorage.setItem(key,JSON.stringify(data));},{key,stored});
 await page.reload();await expect(slide(page)).toHaveAttribute("data-slide-number","1");
 await page.evaluate(key=>sessionStorage.setItem(key,"{broken JSON"),key);
 await page.reload();await expect(slide(page)).toHaveAttribute("data-slide-number","1");
 await page.goto("/?view=study");
 await openChapter(page,"Robot anatomy");
 await page.reload();await expect(slide(page)).toHaveAttribute("data-slide-number","1");
 const blocked=await context.newPage();
 await blocked.addInitScript(()=>Object.defineProperty(window,"sessionStorage",{get(){throw new Error("blocked");},configurable:true}));
 const errors:string[]=[];blocked.on("pageerror",e=>errors.push(e.message));
 await blocked.goto("/");
 await openChapter(blocked,"Robot anatomy");
 await blocked.reload();await expect(slide(blocked)).toHaveAttribute("data-slide-number","1");
 expect(errors).toEqual([]);
});
