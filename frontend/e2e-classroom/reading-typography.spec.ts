import {expect, test} from "@playwright/test";
import type {Locator} from "@playwright/test";
test("Persian live status uses the bundled Arabic font and numeric readings stay monospaced",async({page,baseURL},info)=>{
 const origin=new URL(baseURL!).origin;
 await page.route("**/*",route=>new URL(route.request().url()).origin===origin?route.continue():route.abort());
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.setViewportSize({width:1280,height:720});
 await page.goto("/");
 async function chapter(name:string){
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  const link=page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name,exact:true});
  const first=Number(await link.getAttribute("data-first-slide"));
  const last=Number(await link.getAttribute("data-last-slide"));
  await link.click();
  const next=page.getByRole("button",{name:"بعدی",exact:true});
  for(let n=first;n<last;n++)await next.press("Enter");
 }
 const font=(locator:Locator)=>locator.evaluate(el=>({font:getComputedStyle(el).fontFamily,dir:getComputedStyle(el).direction}));
 await chapter("A* Search");
 const math=page.getByRole("main",{name:"A* Search"}).locator(".guided-math-readings");
 await expect(math.locator("dd bdi").first()).toHaveText("یافت شد");
 const persian=await font(math.locator("dd bdi").first());
 const numeric=await font(math.locator("dd bdi").last());
 const code=await font(page.getByRole("main",{name:"A* Search"}).getByLabel("Python code viewer"));
 await page.screenshot({path:info.outputPath("guided-astar-720.png")});
 await chapter("Final live simulation");
 const lab=page.getByRole("main",{name:"Final live simulation"});
 await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
 await lab.getByLabel("Step live run").press("Enter");
 await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
 const status=lab.getByLabel("Algorithm live state");
 await expect(status).toContainText("نظافت");
 const mission=await font(status);
 await page.screenshot({path:info.outputPath("guided-final-lab-720.png")});
 expect({persian:persian.font.includes("Vazirmatn Variable"),mission:mission.font.includes("Vazirmatn Variable")}).toEqual({persian:true,mission:true});
 expect(numeric.font).toMatch(/Cascadia|JetBrains|monospace/i);
 expect(code.dir).toBe("ltr");
 expect(mission.dir).toBe("rtl");
});
