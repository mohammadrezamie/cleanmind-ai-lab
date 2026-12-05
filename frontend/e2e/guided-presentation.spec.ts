import { expect, test, type Page } from "@playwright/test";

const next = (page:Page)=>page.getByRole("button",{name:"بعدی",exact:true});
const previous = (page:Page)=>page.getByRole("button",{name:"قبلی",exact:true});
async function jump(page:Page,name:RegExp){
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name}).click();
}
async function fit(page:Page){
  const root=page.locator(".guided-deck");
  await expect(root).toBeVisible();
  const bounds=await root.boundingBox();
  const viewport=page.viewportSize()!;
  expect(bounds!.width/bounds!.height).toBeCloseTo(16/9,3);
  expect(bounds!.width).toBeLessThanOrEqual(viewport.width+1);
  expect(bounds!.height).toBeLessThanOrEqual(viewport.height+1);
  await expect.poll(()=>page.locator(".guided-deck > .deck-stage").evaluate(el=>({vertical:el.scrollHeight-el.clientHeight,horizontal:el.scrollWidth-el.clientWidth}))).toEqual({vertical:0,horizontal:0});
  expect(await page.evaluate(()=>window.scrollY)).toBe(0);
}
test("guided Next and Previous reveal content before changing slides",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/");
  await fit(page);
  await expect(page.getByRole("button",{name:"Explode",exact:true})).toBeHidden();
  await next(page).click();
  const step=page.getByLabel("Slide step");
  await expect(step).toHaveText("1 / 4");
  await expect(page.getByRole("heading",{name:"iRobot Roomba"})).toBeVisible();
  await next(page).click();
  await expect(step).toHaveText("2 / 4");
  await expect(page.getByRole("heading",{name:"Roborock Q5 Pro"})).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(step).toHaveText("1 / 4");
  for(let n=0;n<3;n++)await next(page).click();
  await expect(step).toHaveText("4 / 4");
  await fit(page);
  await next(page).click();
  await expect(page.getByRole("main",{name:"Robot anatomy"})).toBeVisible();
  await expect(page.getByLabel("Slide step")).toContainText("1 /");
  await page.screenshot({path:testInfo.outputPath("guided-anatomy.png"),animations:"disabled"});
  await previous(page).click();
  await expect(step).toHaveText("4 / 4");
});
test("guided A-star runs actual Python, then reveals paired math and source",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1440,height:900});
  await page.goto("/");
  await jump(page,/A\* Search/);
  await expect(page.locator(".lesson-engine")).toHaveText("PYTHON CONNECTED");
  await expect(page.getByLabel("Slide step")).toHaveText("1 / 5");
  await expect(page.getByRole("button",{name:"Run",exact:true})).toBeHidden();
  await next(page).click();
  await expect(page.getByLabel("Slide step")).toHaveText("2 / 5");
  await expect.poll(async()=>Number(await page.locator(".lesson-tick b").textContent())).toBeGreaterThan(0);
  await next(page).click();
  await expect(page.getByLabel("Mathematical formula")).toContainText("f(n)");
  const code=page.getByLabel("Actual Python source");
  await expect(code).toContainText("def astar");
  await expect(code).toHaveCSS("direction","ltr");
  await expect(code).toHaveCSS("text-align","left");
  await expect(code.locator("[data-highlight=true]")).toHaveCount(1);
  await fit(page);
  await next(page).click();
  await expect(page.getByLabel("Mathematical formula")).toContainText("h(n)");
  await page.setViewportSize({width:1280,height:720});
  await fit(page);
  await page.screenshot({path:testInfo.outputPath("guided-astar-math-source.png"),animations:"disabled"});
  await previous(page).click();
  await expect(page.getByLabel("Mathematical formula")).toContainText("f(n)");
});
