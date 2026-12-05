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
    const [fa,en]=await Promise.all([document.fonts.load('400 18px "Vazirmatn Variable"',"ارائه‌دهندگان"),document.fonts.load('800 48px "Manrope Variable"',"Intelligence")]);
    return [fa.length,en.length];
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
  await expect(page.getByLabel("Actual Python source")).toContainText("def astar");
  expect(external).toEqual([]);
  expect(failed).toEqual([]);
});
