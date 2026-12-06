import {expect,test} from "@playwright/test";
import type {SimulationSnapshot} from "../src/types";

test("guided coverage formula distinguishes measured coverage from planner targets",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:/Coverage Path Planning/}).click();
  const slide=page.getByRole("main",{name:"Coverage Path Planning"});
  await expect(slide.getByRole("status")).toHaveText("PYTHON CONNECTED");
  const next=page.getByRole("button",{name:"بعدی",exact:true});
  await next.click();
  await expect.poll(async()=>Number(await slide.locator(".lesson-tick b").textContent())).toBeGreaterThan(0);
  const pause=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="pause");
  await next.click();
  const s=await (await pause).json() as SimulationSnapshot;
  expect(s.running).toBe(false);
  await expect(slide.getByRole("heading",{name:"مجموعه قابل‌دسترسی"})).toBeVisible();
  await expect(slide.locator(".math-explanation")).toHaveText("R: سلول‌های امن متصل؛ S: پیموده‌شده؛ U: باقی‌مانده.");
  await expect(slide.getByLabel("Illustrative worked example")).toBeVisible();
  await expect(slide.getByLabel("Related source line")).toBeVisible();
  const readout=slide.locator(".guided-math-readings");
  await expect.poll(async()=>Number(await readout.getAttribute("data-sequence"))).toBeGreaterThanOrEqual(s.sequence);
  await expect(readout).toHaveAttribute("data-tick",String(s.tick));
  await expect(readout.locator("dd").nth(0)).toHaveText(s.coverage.cleaned_cell_count+" / "+s.coverage.cleanable_cell_count);
  await expect(readout.locator("dd").nth(1)).toHaveText(s.metrics.coverage_percent.toFixed(1)+" %");
  await next.click();
  await next.click();
  await expect(slide.getByRole("heading",{name:"پوشش اندازه‌گیری‌شده"})).toBeVisible();
  await expect(slide.getByLabel("Mathematical formula")).toHaveCSS("direction","ltr");
  await expect(slide.getByLabel("Actual Python source")).toHaveCSS("direction","ltr");
  await expect.poll(()=>slide.evaluate(el=>Math.max(el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth))).toBeLessThanOrEqual(1);
  await page.screenshot({path:testInfo.outputPath("guided-coverage-math-evidence.png"),animations:"disabled"});
});

test("inspect retains detailed mathematical explanation",async({page})=>{
  await page.goto("/?view=inspect");
  await page.getByRole("navigation",{name:"Presentation chapters"}).getByRole("button",{name:"Coverage Path Planning",exact:true}).click();
  await expect(page.locator(".lesson-engine")).toHaveText("PYTHON CONNECTED");
  await page.getByRole("button",{name:"Mathematics",exact:true}).click();
  await expect(page.locator(".math-explanation")).toContainText("مجموعه سلول‌های امن متصل به موقعیت ربات با حرکت چهارجهته");
});
