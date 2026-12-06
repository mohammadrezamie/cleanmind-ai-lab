import {expect,test} from "@playwright/test";

test("final apartment A-star uses an actual automatically selected Python goal",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:/Final live simulation/}).click();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(lab.getByLabel("Live room")).toHaveValue("apartment");
  const plan=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="navigate_auto");
  await lab.getByLabel("Live algorithm").selectOption("astar");
  const response=await plan;
  expect(response.ok()).toBe(true);
  const snapshot=await response.json();
  expect(snapshot.room_layout).toBe("apartment");
  expect(snapshot.navigation.status).toBe("found");
  expect(snapshot.navigation.path.length).toBeGreaterThan(1);
  expect(snapshot.navigation.path.at(-1)).toEqual(snapshot.navigation.goal);
  await expect(lab.getByLabel("Automatic demo goal")).toContainText("("+snapshot.navigation.goal.join(", ")+")");
  await expect(lab.getByLabel("Algorithm live state")).toContainText("Route: found");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect.poll(()=>lab.evaluate(el=>Math.max(el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth))).toBeLessThanOrEqual(1);
  // Connected telemetry does not establish that the 3D scene has rendered.
  const canvas=lab.locator("canvas");
  await expect(canvas).toHaveAttribute("data-home-floor-rendered","true");
  await expect(canvas).toHaveAttribute("data-live-vacuum-rendered","true");
  await expect(canvas).toHaveAttribute("data-room-finishes-rendered","true");
  await page.screenshot({path:testInfo.outputPath("guided-apartment-astar-auto-goal.png"),animations:"disabled"});
  await lab.getByLabel("Step live run").click();
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
});
