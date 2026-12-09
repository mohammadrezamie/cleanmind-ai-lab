import {expect, test} from "@playwright/test";
import type {SimulationSnapshot} from "../src/types";

test("the guided battery lesson displays the actual Python travel, charge and resumed cleaning", async ({page, baseURL}, info) => {
  const origin=new URL(baseURL!).origin;
  const egress:string[]=[];
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol)||url.origin===origin)return route.continue();
    egress.push(url.href);
    return route.abort();
  });
  const errors:string[]=[];
  page.on("pageerror",error=>errors.push(error.message));
  const frames:SimulationSnapshot[]=[];
  page.on("websocket",socket=>{
    if(!new URL(socket.url()).pathname.endsWith("/stream"))return;
    socket.on("framereceived",frame=>{
      const snapshot=JSON.parse(frame.payload.toString()) as SimulationSnapshot;
      if(snapshot.battery_mission)frames.push(snapshot);
    });
  });
  await page.setViewportSize({width:1280,height:720});
  await page.emulateMedia({reducedMotion:"reduce"});
  // Keep the full teaching route even when the main deck is made more compact.
  await page.goto("/?view=study");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  const prepared=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="battery_mission");
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:/Battery-Aware Mission Planning/}).click();
  const initial:SimulationSnapshot=await (await prepared).json();
  const lesson=page.getByRole("main",{name:"Battery-Aware Mission Planning"});
  const mission=lesson.getByLabel("Battery mission status");
  const phase=mission.locator("[aria-current=step]");
  const photo=(name:string)=>page.screenshot({path:info.outputPath("guided-battery-"+name+".png")});
  await expect(lesson.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(phase).toHaveText("returning");
  expect(initial.tick).toBe(0);
  expect(initial.robot.battery_percent).toBe(19);
  const dock=initial.world.dock;
  const pose=initial.robot.pose;
  expect(Math.hypot(pose.x-dock.x,pose.y-dock.y)).toBeGreaterThan(1.75);
  const canvas=lesson.locator(".room-viewport canvas");
  const checkStation=async()=>{
    await expect(canvas).toHaveAttribute("data-dock-goal-position",[dock.x,dock.y].join(","));
    await expect.poll(async()=>Number(await canvas.getAttribute("data-dock-heading"))).toBeCloseTo(dock.heading,6);
    await expect(canvas).toHaveAttribute("data-dock-left-contact-rendered","true");
    await expect(canvas).toHaveAttribute("data-dock-right-contact-rendered","true");
  };
  const checkFit=async()=>{
    await expect.poll(async()=>{
      const bounds=(await canvas.getAttribute("data-room-fit-projection")??"").split(",").map(Number);
      return bounds.length===2&&bounds.every(value=>Number.isFinite(value)&&value<=.98)&&Math.max(...bounds)>=.80;
    }).toBe(true);
    await expect(canvas).toHaveAttribute("data-room-fit-outline-vertices",String(initial.world.floor_outline?.length??4));
  };
  await checkStation();
  await checkFit();
  await expect(canvas).toHaveAttribute("data-dock-indicator-state","standby");
  await page.setViewportSize({width:1024,height:768});
  await checkFit();
  await photo("fitted-xga");
  await page.setViewportSize({width:1280,height:720});
  await checkFit();
  // Guided lessons intentionally hide room controls outside simulation focus.
  await page.evaluate(()=>{Object.defineProperty(document.documentElement,"requestFullscreen",{value:()=>Promise.reject(new Error("denied")),configurable:true});});
  const focus=page.getByRole("button",{name:"Toggle simulation fullscreen"});
  await focus.click();
  await expect(page.locator(".presentation-root")).toHaveAttribute("data-simulation-focus","true");
  await lesson.getByRole("button",{name:"2D",exact:true}).click();
  const plan=lesson.locator("[data-dock-phase]");
  await expect(plan).toHaveAttribute("data-dock-phase","standby");
  await expect(plan).toHaveAttribute("transform",`translate(${dock.x} ${dock.y}) rotate(${dock.heading*180/Math.PI})`);
  await photo("dock-plan");
  await lesson.getByRole("button",{name:"3D",exact:true}).click();
  await checkStation();
  await focus.click();
  await expect(page.locator(".presentation-root")).toHaveAttribute("data-simulation-focus","false");
  await checkFit();
  await photo("returning-from-room");
  const fittedPose=await canvas.getAttribute("data-room-orbit-camera");
  expect(fittedPose).not.toBeNull();
  await page.getByRole("button",{name:"بعدی",exact:true}).click();
  await expect(phase).toHaveText("charging",{timeout:35_000});
  await expect(canvas).toHaveAttribute("data-dock-indicator-state","charging");
  await expect(canvas).toHaveAttribute("data-room-orbit-camera",fittedPose!);
  await photo("charging-at-dock");
  await expect(phase).toHaveText("cleaning",{timeout:35_000});
  await expect(canvas).toHaveAttribute("data-dock-indicator-state","standby");
  const firstCharging=frames.find(f=>f.battery_mission.phase==="charging")!;
  const firstCleaning=frames.find(f=>f.battery_mission.phase==="cleaning")!;
  expect(firstCharging.tick).toBeGreaterThan(1);
  expect(firstCharging.metrics.distance_travelled_m).toBeGreaterThan(2.3);
  expect(Math.hypot(firstCharging.robot.pose.x-dock.x, firstCharging.robot.pose.y-dock.y)).toBeLessThan(0.15);
  expect(firstCleaning.tick).toBeGreaterThan(firstCharging.tick);
  expect(firstCleaning.robot.battery_percent).toBe(80);
  expect(firstCleaning.battery_mission.charge_cycles).toBe(1);
  expect(new Set(frames.filter(f=>f.battery_mission.phase==="charging").map(f=>JSON.stringify([f.robot.pose.x,f.robot.pose.y]))).size).toBe(1);
  expect(frames.filter(f=>f.battery_mission.phase==="charging").every(f=>f.metrics.distance_travelled_m===firstCharging.metrics.distance_travelled_m)).toBe(true);
  await expect.poll(()=>frames.at(-1)?.metrics.distance_travelled_m??0,{timeout:20_000}).toBeGreaterThan(firstCharging.metrics.distance_travelled_m+0.03);
  const resumed=frames.at(-1)!;
  await photo("cleaning-resumed");
  await page.getByRole("button",{name:"بعدی",exact:true}).click();
  await expect(lesson.getByLabel("Actual Python source")).toBeVisible();
  expect(egress).toEqual([]);
  expect(errors).toEqual([]);
  console.log("BATTERY evidence",JSON.stringify({
    initial:[pose.x,pose.y,initial.robot.battery_percent],
    dock:[dock.x,dock.y],
    arrival:[firstCharging.tick,firstCharging.simulation_time_s,firstCharging.metrics.distance_travelled_m],
    cleaned:[firstCleaning.tick,firstCleaning.simulation_time_s,firstCleaning.robot.battery_percent],
    resumed:[resumed.tick,resumed.metrics.distance_travelled_m,resumed.metrics.blocked_motion_events],
  }));
});
