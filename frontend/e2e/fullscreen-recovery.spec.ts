import { expect, test } from "@playwright/test";

test("denied fullscreen keeps the slide and controls in place with Persian guidance", async ({page}) => {
  await page.setViewportSize({width:1024,height:768});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  const stage=page.getByRole("main",{name:"Opening"});
  const fullscreen=page.getByRole("button",{name:"Toggle fullscreen",exact:true});
  const next=page.getByRole("button",{name:"بعدی",exact:true});
  await expect(stage).toBeVisible();
  await page.evaluate(()=>document.fonts.ready.then(()=>undefined));
  const before=await stage.boundingBox();
  expect(before).not.toBeNull();

  // Emulate browser/embedding policy rejection, not a Linux fullscreen limitation.
  await page.evaluate(()=>Object.defineProperty(document.documentElement,"requestFullscreen",{
    configurable:true,value:()=>Promise.reject(new Error("Fullscreen denied by test policy")),
  }));
  await fullscreen.click();
  const notice=page.getByRole("status").filter({hasText:/Fullscreen unavailable|تمام‌صفحه.*مرورگر/});
  await expect(notice).toBeVisible({timeout:3000});
  await expect(notice).toBeInViewport();
  await expect(next).toBeInViewport();
  expect(await stage.boundingBox()).toEqual(before);
  await expect(notice).toContainText(/تمام‌صفحه.*مرورگر/);
  await expect(page.getByLabel("Slide step")).toHaveText("1 / 1");
  expect(await page.evaluate(()=>window.scrollY)).toBe(0);
  await fullscreen.focus();
  await page.keyboard.press("PageDown");
  await expect(page.getByRole("main",{name:"Presentation roadmap"})).toBeVisible();
  await expect(next).toBeInViewport();

  // A retry can clear the message without remounting the presentation.
  await page.evaluate(()=>Object.defineProperty(document.documentElement,"requestFullscreen",{
    configurable:true,value:()=>Promise.resolve(),
  }));
  await fullscreen.click();
  await expect(notice).toHaveCount(0);
  await expect(page.getByRole("main",{name:"Presentation roadmap"})).toBeVisible();
});
