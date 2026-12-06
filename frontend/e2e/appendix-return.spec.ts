import {expect, test} from "@playwright/test";

test("the appendix returns the presenter to the exact guided reveal",async({page})=>{
  await page.setViewportSize({width:1280,height:720});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  const overview=page.getByRole("button",{name:"Open chapter overview"});
  const map=page.getByRole("dialog",{name:"Chapter overview"});
  const next=page.getByRole("button",{name:"بعدی",exact:true});
  const returnButton=page.getByRole("button",{name:"بازگشت به ارائه",exact:true});
  await expect(returnButton).toHaveCount(0);
  await overview.click();
  await map.getByRole("button",{name:/^\d+ References/}).click();
  await next.click();
  await next.click();
  const sources=page.getByLabel("Bibliography entries");
  const original=await sources.innerText();
  await expect(page.getByLabel("Slide step")).toHaveText("3 / 4");

  await overview.click();
  await map.getByRole("button",{name:/^A1 /}).click();
  await expect(page.getByRole("heading",{name:"From perception to action."})).toBeVisible();
  await expect(returnButton).toBeVisible({timeout:3000});
  await next.click();
  await expect(page.locator(".deck-lab")).toBeVisible();
  await returnButton.click();

  await expect(page.getByRole("main",{name:"References"})).toBeVisible();
  await expect(page.getByLabel("Slide step")).toHaveText("3 / 4");
  await expect(sources).toHaveText(original,{useInnerText:true});
  await expect(overview).toBeFocused();
  await expect(returnButton).toHaveCount(0);
  await page.keyboard.press("PageDown");
  await expect(page.getByLabel("Slide step")).toHaveText("4 / 4");
  await expect(next).toBeDisabled();
});

test("a standalone lab or inspect session has no guided return to invent",async({page})=>{
  const returnButton=page.getByRole("button",{name:"بازگشت به ارائه",exact:true});
  await page.goto("/?view=lab");
  await expect(page.locator(".deck-lab")).toBeVisible();
  await expect(returnButton).toHaveCount(0);
  await page.goto("/?view=inspect");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:/^A1 /}).click();
  await expect(page.getByRole("heading",{name:"From perception to action."})).toBeVisible();
  await expect(returnButton).toHaveCount(0);
});
