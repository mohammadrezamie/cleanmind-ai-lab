import {expect,test} from "@playwright/test";

test("guided DWA evidence matches actual Python decision snapshot",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/");
  // Capture the prepared controller, then the paused snapshot applied in step 0.
  const paused=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="pause");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:/Dynamic Window Approach/}).click();
  const slide=page.getByRole("main",{name:"Dynamic Window Approach"});
  const evidence=slide.getByRole("region",{name:"Python DWA decision evidence"});
  const snapshot=await (await paused).json();
  await expect.poll(async()=>Number(await evidence.getAttribute("data-sequence"))).toBeGreaterThanOrEqual(snapshot.sequence);
  const decision=snapshot.local_planner.decision;
  if(decision){
    const rejected=decision.candidates.filter((c:{score:number|null})=>c.score===null).length;
    const selected=decision.selected===null?0:1;
    await expect(evidence.locator(".dwa-evidence-counts [data-kind=rejected] bdi")).toHaveText(String(rejected));
    await expect(evidence.locator(".dwa-evidence-counts [data-kind=accepted] bdi")).toHaveText(String(decision.candidates.length-rejected-selected));
    await expect(evidence.locator(".dwa-evidence-counts [data-kind=selected] bdi")).toHaveText(String(selected));
  }else await expect(evidence).toContainText("هنوز تصمیمی");
  await page.getByRole("button",{name:"بعدی",exact:true}).click();
  await expect(evidence.getByRole("img",{name:/Candidates:/})).toBeVisible();
  await expect(evidence.locator(".dwa-evidence-counts [data-kind=selected] bdi")).toHaveText(/^[01]$/);
  await expect.poll(()=>slide.evaluate(el=>Math.max(el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth))).toBeLessThanOrEqual(1);
  await page.screenshot({path:testInfo.outputPath("guided-dwa-decision-evidence.png"),animations:"disabled"});
});
