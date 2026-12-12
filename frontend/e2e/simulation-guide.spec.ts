import {expect,test} from "@playwright/test";
import type {SimulationSnapshot} from "../src/types";

test("simulation guide shows a real paused Python map and apartment before mapping",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  const response=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="navigate_auto");
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Simulation guide",exact:true}).click();
  const state=await (await response).json() as SimulationSnapshot;
  expect(state.room_layout).toBe("apartment");
  expect(state.running).toBe(false);
  expect(state.tick).toBe(0);
  expect(state.navigation.status).toBe("found");
  const slide=page.getByRole("main",{name:"Simulation guide"});
  await expect(slide.getByRole("status")).toContainText("وضعیت واقعی موتور پایتون");
  await expect(slide.getByLabel("Simulation legend").locator("[data-key]")).toHaveCount(6);
  await expect(slide.getByLabel("Paused Python demonstration")).toHaveAttribute("data-route","found");
  await expect(slide.getByRole("img",{name:"Actual inferred map"}).locator("rect")).toHaveCount(state.occupancy.columns*state.occupancy.rows);
  await expect(slide.getByLabel("Guide measured coverage")).toContainText(state.metrics.coverage_percent.toFixed(1)+"%");
  await expect(slide.getByLabel("Coverage denominator")).toContainText(`${state.coverage.cleaned_cell_count} / ${state.coverage.cleanable_cell_count}`);
  await expect(slide.getByLabel("Coverage denominator").locator("bdi")).toHaveCSS("direction","ltr");
  await expect(slide.locator("canvas")).toHaveAttribute("data-home-floor-rendered","true");
  await expect(slide.locator("canvas")).toHaveAttribute("data-live-vacuum-rendered","true");
  await expect(slide.locator("a[href]")).toHaveCount(0);
  for(const [width,height] of [[1280,720],[1920,1080],[1024,768]]){
    await page.setViewportSize({width,height});
    await page.screenshot({path:testInfo.outputPath(`guided-guide-${width}x${height}.png`),animations:"disabled"});
    await expect.poll(()=>slide.evaluate(el=>Math.max(el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth))).toBeLessThanOrEqual(1);
    // Check actual content bounds as well as scroll size: an overflow mask must not hide teaching material.
    const bounds=await slide.evaluate(el=>{
      const stage=el.getBoundingClientRect();
      return Array.from(el.querySelectorAll("h1,.simulation-guide-key,.simulation-guide-controls,.simulation-guide-room,.simulation-guide-map-row,.simulation-guide-note")).map(child=>{
        const rect=child.getBoundingClientRect();
        return {name:child.className||child.tagName,visible:rect.width>0&&rect.height>0,
          excess:Math.max(stage.left-rect.left,stage.top-rect.top,rect.right-stage.right,rect.bottom-stage.bottom)};
      });
    });
    for(const child of bounds){
      expect(child.visible,String(child.name)).toBe(true);
      expect(child.excess,String(child.name)).toBeLessThanOrEqual(1);
    }
  }
  await page.setViewportSize({width:1280,height:720});
  await page.screenshot({path:testInfo.outputPath("guided-simulation-guide.png"),animations:"disabled"});
  await page.getByRole("button",{name:"بعدی",exact:true}).click();
  await expect(page.getByRole("main",{name:"Occupancy Grid Mapping"})).toBeVisible();
});
