import { expect, test } from "@playwright/test";

test("apartment kitchen details draw without altering the Python session", async ({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:/Final live simulation/}).click();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  await expect(lab.getByLabel("Live room")).toHaveValue("apartment");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(lab.locator("canvas")).toHaveAttribute("data-home-cooktop-detail-rendered","true");
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("0");
  await lab.getByLabel("Step live run").click();
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
  await page.screenshot({path:testInfo.outputPath("guided-kitchen-detail.png"),animations:"disabled"});
});
