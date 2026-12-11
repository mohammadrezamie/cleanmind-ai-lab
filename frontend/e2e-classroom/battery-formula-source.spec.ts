import {expect, test} from "@playwright/test";

test("each battery formula links to its actual Python operation without stepping the simulator",async({page,baseURL})=>{
 const origin=new URL(baseURL!).origin;
 const outside:string[]=[],errors:string[]=[];
 await page.route(/.*/,route=>{
  const url=new URL(route.request().url());
  if(!["https:","http:"].includes(url.protocol)||url.origin===origin)return route.continue();
  outside.push(url.href);return route.abort();
 });
 page.on("pageerror",error=>errors.push(error.message));
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.setViewportSize({width:1024,height:768});
 await page.goto("/?view=inspect");
 const source=page.waitForResponse(r=>r.url().endsWith("/api/algorithms/battery-mission/source")&&r.ok());
 await page.getByRole("navigation",{name:"Presentation chapters"}).getByRole("button",{name:"Battery-Aware Mission Planning",exact:true}).click();
 const lesson=page.getByRole("main",{name:"Battery-Aware Mission Planning"});
 const actual=await (await source).json();
 expect(actual.path).toBe("backend/src/cleanmind/battery.py");
 await expect(lesson.locator(".lesson-engine")).toHaveText("PYTHON CONNECTED");
 await expect(lesson.locator(".lesson-tick b")).toHaveText("0");
 const anchors=[
  ["Energy consumption","return dt * (0.012"],
  ["Return reserve","segments = steps + 1"],
  ["Decision threshold","if battery > LOW_BATTERY:"],
  ["Charging model","return min(CHARGE_TARGET - battery, CHARGE_RATE * dt)"],
 ];
 for(const [name,anchor] of anchors){
  await lesson.getByRole("button",{name:"Mathematics",exact:true}).click();
  await lesson.getByRole("button",{name,exact:true}).click();
  await expect(lesson.getByLabel("Mathematical formula")).toHaveCSS("direction","ltr");
  await lesson.getByRole("button",{name:"Related Python code"}).click();
  const code=lesson.getByLabel("Actual Python source");
  const highlight=code.locator('[data-highlight="true"]');
  await expect(highlight.locator("code")).toContainText(anchor);
  const index=actual.code.split("\n").findIndex((line:string)=>line.includes(anchor));
  expect(index).toBeGreaterThanOrEqual(0);
  await expect(highlight.locator(".ide-line-number")).toHaveText(String(actual.line_start+index));
  await expect(lesson.locator(".lesson-tick b")).toHaveText("0");
 }
 expect(outside).toEqual([]);
 expect(errors).toEqual([]);
});

test("the four detailed battery reveals retain guided fit and exact highlighted source",async({page})=>{
 await page.setViewportSize({width:1024,height:768});
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.goto("/?view=study");
 await page.getByRole("button",{name:"Open chapter overview"}).click();
 const overview=page.getByRole("dialog",{name:"Chapter overview"});
 await overview.getByRole("button",{name:/Battery-Aware Mission Planning/}).click();
 const stage=page.getByRole("main",{name:"Battery-Aware Mission Planning"});
 const next=page.getByRole("button",{name:"بعدی",exact:true});
 await expect(stage.locator(".lesson-engine")).toHaveText("PYTHON CONNECTED");
 await next.click();
 await next.click();
 const anchors=["return dt * (0.012","segments = steps + 1","if battery > LOW_BATTERY:",
  "return min(CHARGE_TARGET - battery, CHARGE_RATE * dt)"];
 for(let i=0;i<anchors.length;i++){
  const highlight=stage.getByLabel("Actual Python source").locator('[data-highlight="true"]');
  await expect(highlight.locator("code")).toContainText(anchors[i]);
  await expect(stage.getByLabel("Related source line")).toHaveText("Ln "+await highlight.locator(".ide-line-number").textContent());
  await expect(stage.getByLabel("Mathematical formula")).toHaveCSS("direction","ltr");
  await expect.poll(()=>stage.evaluate(el=>Math.max(el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth))).toBeLessThanOrEqual(1);
  if(i<anchors.length-1)await next.click();
 }
});
