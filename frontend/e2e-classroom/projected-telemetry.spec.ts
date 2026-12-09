import {expect, test} from "@playwright/test";

const viewports=[{width:1280,height:720},{width:1024,height:768}];
for(const viewport of viewports){
 test("live telemetry stays legible without covering the room at "+viewport.width+"×"+viewport.height,async({page,baseURL},info)=>{
  const local=new URL(baseURL!).origin;
  const external:string[]=[],errors:string[]=[];
  await page.route(/.*/,route=>{
   const url=new URL(route.request().url());
   if(!["http:","https:"].includes(url.protocol)||url.origin===local)return route.continue();
   external.push(url.href);return route.abort();
  });
  page.on("pageerror",error=>errors.push(error.message));
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize(viewport);
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await lab.getByRole("combobox",{name:"Live room"}).selectOption("iranian-home");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  const telemetry=lab.getByRole("complementary",{name:"Live sensor console"});
  await expect(telemetry.getByLabel("Sensor beam counts")).toHaveText("180 / 180");
  await lab.getByLabel("Step live run").press("Space");
  await expect(telemetry.getByLabel("Sensor console tick")).toHaveText("1");
  await expect(telemetry.getByLabel("Minimum measured range")).toHaveText(/^\d+\.\d{2} m$/);
  await expect(telemetry.getByRole("img",{name:"Measured robot-relative range scan"})).toBeInViewport();
  await expect(page.locator(".guided-deck > .deck-stage")).toBeInViewport();
  const measure=await telemetry.evaluate(element=>{
   const scene=element.closest(".room-surface")!.querySelector(".room-viewport")!.getBoundingClientRect();
   const deck=element.closest(".guided-deck")!;
   const scale=deck.getBoundingClientRect().width/deck.clientWidth;
   const box=element.getBoundingClientRect();
   return {sceneWidth:scene.width, sceneRight:scene.right, consoleLeft:box.left,
    top:box.top,bottom:box.bottom,
    values:Array.from(element.querySelectorAll("dd"),el=>{
     const node=el.getBoundingClientRect();
     const css=getComputedStyle(el);
     return {size:parseFloat(css.fontSize)*scale, lines:el.clientHeight/parseFloat(css.lineHeight),
      widthOverflow:el.scrollWidth-el.clientWidth, bottom:node.bottom};
    })};
  });
  console.log(JSON.stringify({viewport,...measure}));
  await page.screenshot({path:info.outputPath("projected-live-telemetry.png"),animations:"disabled"});
  expect(measure.sceneRight).toBeLessThanOrEqual(measure.consoleLeft+1);
  expect(measure.sceneWidth).toBeGreaterThanOrEqual(viewport.width*.36);
  expect(measure.top).toBeGreaterThanOrEqual(0);
  expect(measure.bottom).toBeLessThanOrEqual(viewport.height+1);
  expect(measure.values).toHaveLength(5);
  for(const value of measure.values){
   expect(value.size).toBeGreaterThanOrEqual(14);
   expect(value.lines).toBeLessThanOrEqual(1.09);
   expect(value.widthOverflow).toBeLessThanOrEqual(1);
   expect(value.bottom).toBeLessThanOrEqual(measure.bottom+1);
  }
  expect(external).toEqual([]);expect(errors).toEqual([]);
 });
}
