import {expect,test} from "@playwright/test";

test("compact deck shows one algorithm overview and retains detailed study separately",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/");
  const overview=page.getByRole("dialog",{name:"Chapter overview"});
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await expect(overview.getByRole("button",{name:"A* Search",exact:true})).toHaveCount(0);
  await overview.getByRole("button",{name:"Algorithm evolution",exact:true}).click();
  const slide=page.getByRole("main",{name:"Algorithm overview"});
  await expect(slide.getByLabel("Seven algorithm roles").locator("article")).toHaveCount(7);
  await expect(slide.locator("[data-method=dwa]")).toContainText("سرعت و جهت");
  await expect(slide.locator("a[href]")).toHaveCount(0);
  await expect(page.getByLabel("Slide step")).toHaveText("1 / 1");
  await expect.poll(()=>slide.evaluate(el=>Math.max(el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth))).toBeLessThanOrEqual(1);
  await page.screenshot({path:testInfo.outputPath("guided-algorithm-overview.png"),animations:"disabled"});
  await page.getByRole("button",{name:"بعدی",exact:true}).click();
  await expect(page.getByRole("main",{name:"Route planning tournament"})).toBeVisible();
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await overview.getByRole("button",{name:"Open detailed study"}).click();
  await expect(page).toHaveURL(/view=study/);
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await overview.getByRole("button",{name:"A* Search",exact:true}).click();
  await expect(page.locator(".lesson-engine")).toHaveText("PYTHON CONNECTED");
  await expect(page.getByLabel("Slide step")).toHaveText("1 / 5");
});
