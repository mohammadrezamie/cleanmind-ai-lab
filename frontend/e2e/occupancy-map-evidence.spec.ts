import {expect,test} from "@playwright/test";

test("guided occupancy evidence matches actual Python map classification",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=study");
  const paused=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="pause");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:/Occupancy Grid Mapping/}).click();
  const slide=page.getByRole("main",{name:"Occupancy Grid Mapping"});
  const evidence=slide.getByRole("region",{name:"Python occupancy map evidence"});
  const snapshot=await (await paused).json();
  expect(snapshot.running).toBe(false);
  // Paused stream snapshots may have newer sequence numbers without changing the map.
  await expect.poll(async()=>Number(await evidence.getAttribute("data-sequence"))).toBeGreaterThanOrEqual(snapshot.sequence);
  const map=snapshot.occupancy;
  expect(map.counts.unknown+map.counts.free+map.counts.occupied).toBe(map.columns*map.rows);
  await expect(evidence.getByLabel("Map scan count")).toHaveText(String(map.scan_count));
  await expect(evidence.getByLabel("Map resolution")).toHaveText(map.resolution_m+" m/cell");
  for(const kind of ["unknown","free","occupied"]){
    await expect(evidence.locator(".occupancy-evidence-counts [data-kind="+kind+"] bdi")).toHaveText(String(map.counts[kind]));
    const fraction=await evidence.locator(".occupancy-evidence-bar [data-kind="+kind+"]").evaluate(el=>parseFloat((el as HTMLElement).style.width));
    expect(fraction).toBeCloseTo(100*map.counts[kind]/(map.columns*map.rows),3);
  }
  await expect.poll(()=>slide.evaluate(el=>Math.max(el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth))).toBeLessThanOrEqual(1);
  await page.screenshot({path:testInfo.outputPath("guided-occupancy-evidence.png"),animations:"disabled"});
  await page.getByRole("button",{name:"بعدی",exact:true}).click();
  await expect.poll(async()=>Number(await evidence.getByLabel("Map scan count").textContent())).toBeGreaterThan(map.scan_count);
});
