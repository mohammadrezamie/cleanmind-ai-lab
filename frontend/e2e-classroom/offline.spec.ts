import { expect, test } from "@playwright/test";

test("prepared production deck uses only local resources and real Python",async ({page},testInfo)=>{
  const external:string[]=[];
  const failed:string[]=[];
  await page.route("**/*",async route=>{
    const url=new URL(route.request().url());
    if (["http:","https:"].includes(url.protocol)&&url.origin!=="http://127.0.0.1:8010"){
      external.push(url.href);
      await route.abort();
    }else await route.continue();
  });
  page.on("pageerror",error=>failed.push(error.message));
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1440,height:900});
  await page.goto("/");
  await expect(page.getByRole("heading",{name:"Intelligence in motion."})).toBeVisible();
  await expect(page.locator(".robot-reveal canvas")).toBeVisible();
  const fonts=await page.evaluate(async()=>{
    const [fa,en,code]=await Promise.all([document.fonts.load('400 18px "Vazirmatn Variable"',"ارائه‌دهندگان"),document.fonts.load('800 48px "Manrope Variable"',"Intelligence"),document.fonts.load('400 16px "JetBrains Mono Variable"',"def astar")]);
    return [fa.length,en.length,code.length];
  });
  expect(fonts.every(n=>n>0)).toBe(true);
  await page.getByRole("button",{name:"Explode",exact:true}).click();
  await page.screenshot({path:testInfo.outputPath("studio-production-opening.png"),animations:"disabled"});
  await page.getByRole("navigation",{name:"Presentation chapters"}).getByRole("button",{name:"A* Search",exact:true}).click();
  await expect(page.locator(".lesson-engine")).toHaveText("PYTHON CONNECTED");
  await expect(page.getByLabel("Lesson telemetry")).toContainText("Route: found");
  await page.getByRole("button",{name:"Step",exact:true}).click();
  await expect(page.locator(".lesson-tick b")).toHaveText("1");
  await page.screenshot({path:testInfo.outputPath("studio-production-lesson.png"),animations:"disabled"});
  await page.getByRole("button",{name:"Python source",exact:true}).click();
  const source=page.getByLabel("Actual Python source");
  await expect(source).toContainText("def astar");
  await expect(source).toHaveCSS("direction","ltr");
  await expect(source).toHaveCSS("text-align","left");
  await expect(page.getByLabel("Python code viewer").locator(".syntax-keyword").first()).toBeVisible();
  await expect(page.locator(".lesson-tick b")).toHaveText("1");
  for (const [width,height] of [[1440,900],[1280,720]]) {
    await page.setViewportSize({width,height});
    await page.evaluate(()=>window.scrollTo(0,0));
    const metrics=page.locator(".lesson-metrics");
    const footer=page.locator(".deck-footer");
    await expect.poll(async()=>{
      const m=await metrics.boundingBox(),f=await footer.boundingBox();
      return !!m && !!f && m.y+m.height<=f.y+1;
    }).toBe(true);
    await expect(source).toHaveCSS("font-size","16px");
    await page.screenshot({path:testInfo.outputPath("studio-production-python-ide-"+height+".png"),animations:"disabled"});
  }
  await page.setViewportSize({width:1440,height:900});
  await page.getByRole("button",{name:"Mathematics",exact:true}).click();
  await expect(page.getByLabel("Mathematical formula")).toHaveCSS("direction","ltr");
  await expect(page.getByLabel("Measured Python values")).toBeVisible();
  await page.getByRole("button",{name:"Manhattan heuristic",exact:true}).click();
  await expect(page.getByLabel("Mathematical formula")).toContainText("h(n)");
  await expect(page.locator(".lesson-tick b")).toHaveText("1");
  await page.getByRole("button",{name:"Related Python code"}).click();
  await expect(source.locator("[data-highlight=true]")).toHaveCount(1);
  await page.getByRole("button",{name:"Mathematics",exact:true}).click();
  await expect(page.getByRole("button",{name:"Manhattan heuristic",exact:true})).toHaveAttribute("aria-pressed","true");
  await expect(page.getByLabel("Mathematical formula")).toContainText("h(n)");
  await expect(page.locator(".lesson-tick b")).toHaveText("1");
  await page.getByRole("button",{name:"Live map",exact:true}).click();
  await expect(page.locator(".lesson-tick b")).toHaveText("1");
  await page.getByRole("button",{name:"Step",exact:true}).click();
  await expect(page.locator(".lesson-tick b")).toHaveText("2");
  expect(external).toEqual([]);
  expect(failed).toEqual([]);
});
