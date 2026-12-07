import {expect,test} from "@playwright/test";

test("guided A-star evidence matches actual Python search result",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=study");
  const paused=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="pause");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:/A\* Search/}).click();
  const slide=page.getByRole("main",{name:"A* Search"});
  const evidence=slide.getByRole("region",{name:"Python A-star search evidence"});
  const snapshot=await (await paused).json();
  await expect.poll(async()=>Number(await evidence.getAttribute("data-sequence"))).toBeGreaterThanOrEqual(snapshot.sequence);
  const n=snapshot.navigation;
  await expect(evidence.locator("[data-kind=expanded] bdi")).toHaveText(String(n.explored.length));
  await expect(evidence.locator("[data-kind=frontier] bdi")).toHaveText(String(n.frontier.length));
  await expect(evidence.locator("[data-kind=route] bdi")).toHaveText(String(n.path.length));
  await expect(evidence.getByLabel("A-star route status")).toHaveAttribute("data-status",n.status);
  await expect(evidence.getByLabel("A-star planned cost")).toHaveText(n.cost_m===null?"—":n.cost_m.toFixed(2)+" m");
  await expect.poll(()=>slide.evaluate(el=>Math.max(el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth))).toBeLessThanOrEqual(1);
  await page.screenshot({path:testInfo.outputPath("guided-astar-search-evidence.png"),animations:"disabled"});
  await page.getByRole("button",{name:"بعدی",exact:true}).click();
  await expect.poll(async()=>Number(await slide.locator(".lesson-tick b").textContent())).toBeGreaterThan(0);
  await page.getByRole("button",{name:"بعدی",exact:true}).click();
  await expect(slide.getByLabel("Mathematical formula")).toContainText("f(n)");
  await expect(slide.getByLabel("Actual Python source")).toContainText("def astar");
});
