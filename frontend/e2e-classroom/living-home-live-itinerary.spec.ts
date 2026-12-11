import {expect,test} from "@playwright/test";
import type {SimulationSnapshot} from "../src/types";
import {kitchenActivity} from "../src/components/scene/kitchenActivity";
import {activityLeg,gaitGeometry} from "../src/components/scene/groundedGait";
import {attentionYaw} from "../src/components/scene/householdAttention";
import {turningLeg} from "../src/components/scene/turningGait";
import {readerSeatRise,seatedRiseLeg,readerReservation} from "../src/components/scene/seatRise";

test("the actual offline renderer shows a resident walking between rooms and holds the paused pose",async({page,baseURL},info)=>{
  test.setTimeout(180_000);
  const origin=new URL(baseURL!).origin,external:string[]=[],errors:string[]=[];
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol)||url.origin===origin)return route.continue();
    external.push(url.href);return route.abort();
  });
  page.on("pageerror",error=>errors.push(error.message));
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await lab.getByLabel("Live algorithm").selectOption("baseline-reactive-avoidance");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("0");
  await page.evaluate(()=>Object.defineProperty(document.documentElement,"requestFullscreen",{value:()=>Promise.reject(new Error("denied")),configurable:true}));
  await lab.getByRole("button",{name:"Toggle simulation fullscreen"}).click();
  await expect(page.locator(".presentation-root")).toHaveAttribute("data-simulation-focus","true");
  await lab.getByRole("button",{name:"Toggle decorative living home"}).click();
  const canvas=lab.locator(".room-viewport canvas");
  await expect(canvas).toHaveAttribute("data-ambient-resident2",/^kitchen,/);
  const initial=await canvas.getAttribute("data-ambient-resident2");
  await expect(canvas).toHaveAttribute("data-ambient-tv-channel","0");
  await expect(canvas).toHaveAttribute("data-ambient-remote-rendered","true");
  const rate=lab.getByRole("combobox",{name:"Simulation playback speed"});
  const changed=page.waitForResponse(r=>r.url().endsWith("/playback")&&r.request().method()==="PUT");
  await rate.selectOption("2");
  expect(await (await changed).json()).toEqual({rate:2});
  const toggle=lab.getByLabel("Toggle live run");
  await toggle.press("Enter");
  await expect(canvas).toHaveAttribute("data-ambient-tv-channel","1",{timeout:25_000});
  await page.screenshot({path:info.outputPath("guided-ambient-tv-channel.png"),animations:"disabled"});
  const position=async()=>{
    const v=(await canvas.getAttribute("data-ambient-resident2"))?.split(",");
    return v?.length===4?[Number(v[1]),Number(v[3])]:[NaN,NaN];
  };
  // Actual draw callback world coordinates; no mocked snapshot or synthetic clock.
  await expect.poll(async()=>{const [x,z]=await position();return x>4.35&&x<5.55&&z>2.65&&z<5.45;},{timeout:80_000}).toBe(true);
  await page.screenshot({path:info.outputPath("guided-ambient-resident-hallway.png"),animations:"disabled"});
  await expect.poll(async()=>{const [x,z]=await position();return x>3.1&&x<3.95&&z>1.55&&z<3.4;},{timeout:60_000}).toBe(true);
  const pause=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="pause");
  await toggle.press("Enter");
  const held=await (await pause).json() as SimulationSnapshot;
  expect(held.running).toBe(false);
  expect(held.simulation_time_s).toBeGreaterThan(20);
  expect(held.simulation_time_s).toBeCloseTo(held.tick*.1,7);
  const expected=kitchenActivity(held,false);
  expect(expected).not.toBeNull();
  const marker=["kitchen",expected!.x.toFixed(5),"0.00000",expected!.z.toFixed(5)].join(",");
  await expect(canvas).toHaveAttribute("data-ambient-resident2",marker);
  expect(marker).not.toBe(initial);
  const sofa=held.world.obstacles.find(o=>o.id==="living-sofa")!;
  const viewer={x:sofa.x+sofa.width*.25,z:sofa.y+sofa.height*.72,heading:0};
  const glance=expected!.preparationWeight<.01?attentionYaw(held.world,viewer,expected!,false):0;
  const yaw=Math.sin(held.simulation_time_s*.7)*.07+glance;
  await expect.poll(async()=>Math.abs(Number(await canvas.getAttribute("data-ambient-head-yaw1"))-yaw)).toBeLessThan(.0001);
  for(const side of [-1,1]){
    const attribute=side<0?"data-ambient-sole-left":"data-ambient-sole-right";
    const leg=activityLeg(expected!.stride,side,expected!.walk);
    const turn=expected!.turn?turningLeg(expected!.turn,side):null;
    await expect.poll(async()=>Math.abs(Number(await canvas.getAttribute(attribute))-(turn?.lift??leg.lift))).toBeLessThan(.0001);
    // Compare submitted world-space shoe geometry with the deterministic pose.
    const forward=turn?.shoe[2]??leg.forward+.045,lateral=turn?.shoe[0]??side*.096,heading=expected!.heading;
    const target=[expected!.x+lateral*Math.cos(heading)+forward*Math.sin(heading),
      (turn?.lift??leg.lift)+gaitGeometry.shoeHeight/2,
      expected!.z-lateral*Math.sin(heading)+forward*Math.cos(heading)];
    const foot=side<0?"data-ambient-foot-left":"data-ambient-foot-right";
    await expect.poll(async()=>{
      const point=(await canvas.getAttribute(foot))?.split(",").map(Number);
      return point?.length===3?Math.hypot(...point.map((value,i)=>value-target[i])):Infinity;
    }).toBeLessThan(.0002);
  }
  await expect(lab.getByLabel("Live simulation tick")).toHaveText(String(held.tick));
  await page.screenshot({path:info.outputPath("guided-ambient-resident-living.png"),animations:"disabled"});
  await page.evaluate(()=>new Promise<void>(resolve=>{
    let n=12;const next=()=>{if(--n===0)resolve();else requestAnimationFrame(next);};requestAnimationFrame(next);
  }));
  await expect(canvas).toHaveAttribute("data-ambient-resident2",marker);
  await lab.getByRole("button",{name:"2D",exact:true}).click();
  const actor=lab.locator('[data-ambient-actor="resident-2"]');
  await expect(actor).toHaveAttribute("data-ambient-activity","kitchen");
  expect(Number(await actor.getAttribute("cx"))).toBeCloseTo(expected!.x,4);
  expect(Number(await actor.getAttribute("cy"))).toBeCloseTo(expected!.z,4);
  await page.screenshot({path:info.outputPath("guided-ambient-resident-living-plan.png"),animations:"disabled"});
  await expect(lab.getByLabel("Live simulation tick")).toHaveText(String(held.tick));
  expect(held.world.obstacles.every(o=>!o.id.startsWith("resident-")&&!o.id.startsWith("ambient-"))).toBe(true);
  expect(external).toEqual([]);expect(errors).toEqual([]);
});


test("Iranian living room renders reading and holds a reduced-motion pose",async({page,baseURL},info)=>{
  test.setTimeout(90_000);
  const external:string[]=[],errors:string[]=[];
  const origin=new URL(baseURL!).origin;
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol)||url.origin===origin)return route.continue();
    external.push(url.href);return route.abort();
  });
  page.on("pageerror",error=>errors.push(error.message));
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await lab.getByLabel("Live room").selectOption("iranian-home");
  await lab.getByLabel("Live algorithm").selectOption("baseline-reactive-avoidance");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("0");
  await page.evaluate(()=>Object.defineProperty(document.documentElement,"requestFullscreen",{value:()=>Promise.reject(new Error("denied")),configurable:true}));
  await lab.getByRole("button",{name:"Toggle simulation fullscreen"}).click();
  await expect(page.locator(".presentation-root")).toHaveAttribute("data-simulation-focus","true");
  await lab.getByRole("button",{name:"Toggle decorative living home"}).click();
  const canvas=lab.locator(".room-viewport canvas");
  await expect(canvas).toHaveAttribute("data-ambient-resident2",/^reading,/);
  await expect(canvas).toHaveAttribute("data-ambient-book-page","0.00000");
  const rate=lab.getByRole("combobox",{name:"Simulation playback speed"});
  const changed=page.waitForResponse(r=>r.url().endsWith("/playback")&&r.request().method()==="PUT");
  await rate.selectOption("2");
  expect(await (await changed).json()).toEqual({rate:2});
  const toggle=lab.getByLabel("Toggle live run");
  await toggle.press("Enter");
  await expect.poll(async()=>Number(await canvas.getAttribute("data-ambient-book-page")),{timeout:30_000}).toBeGreaterThan(1.5);
  const gripError=()=>canvas.evaluate(el=>{
    const distance=(side:string)=>{
      const hand=el.getAttribute("data-ambient-hand2-"+side)?.split(",").map(Number);
      const grip=el.getAttribute("data-ambient-book-grip-"+side)?.split(",").map(Number);
      return hand?.length===3&&grip?.length===3?Math.hypot(...hand.map((n,i)=>n-grip[i])):Infinity;
    };
    return Math.max(distance("left"),distance("right"));
  });
  await expect.poll(gripError).toBeLessThan(3e-5);
  await page.screenshot({path:info.outputPath("guided-ambient-reading-page.png"),animations:"disabled"});
  await expect(canvas).toHaveAttribute("data-ambient-reader-phase","standing",{timeout:30000});
  const pause=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="pause");
  await toggle.press("Enter");
  const held=await (await pause).json() as SimulationSnapshot;
  await expect(lab.getByLabel("Live simulation tick")).toHaveText(String(held.tick));
  const reader=readerSeatRise(held.world,held.simulation_time_s)!;
  await expect(canvas).toHaveAttribute("data-ambient-reader-phase",reader.phase);
  const expectedHip=[reader.x,reader.hipHeight,reader.z];
  const check=async(name:string,target:number[])=>await expect.poll(async()=>{
    const point=(await canvas.getAttribute(name))?.split(",").map(Number);
    return point?.length===3?Math.hypot(...point.map((n,k)=>n-target[k])):Infinity;
  }).toBeLessThan(2e-5);
  await check("data-ambient-reader-hip",expectedHip);
  await expect.poll(gripError).toBeLessThan(3e-5);
  const reserved=readerReservation(held.world)!;
  await expect.poll(async()=>{
    const p=(await canvas.getAttribute("data-ambient-pet-position"))?.split(",").map(Number);
    return p?.length===2?Math.hypot(Math.max(reserved.x-p[0],0,p[0]-reserved.x-reserved.width),Math.max(reserved.z-p[1],0,p[1]-reserved.z-reserved.depth)):0;
  }).toBeGreaterThanOrEqual(.43-2e-5);
  for(const side of [-1,1]){
    const shoe=seatedRiseLeg(reader,side).shoe;
    await check("data-ambient-reader-shoe-"+(side<0?"left":"right"),[reader.x+shoe[0],shoe[1],reader.z+shoe[2]]);
  }
  await page.screenshot({path:info.outputPath("guided-ambient-reader-rise.png"),animations:"disabled"});
  await lab.getByRole("button",{name:"2D",exact:true}).click();
  const actor=lab.locator('[data-ambient-actor="resident-2"]');
  await expect(actor).toHaveAttribute("data-ambient-reader-phase",reader.phase);
  expect(Number(await actor.getAttribute("cy"))).toBeCloseTo(reader.z,5);
  await lab.getByRole("button",{name:"3D",exact:true}).click();
  await page.emulateMedia({reducedMotion:"reduce"});
  await expect(canvas).toHaveAttribute("data-ambient-reader-phase","seated");
  await expect.poll(gripError).toBeLessThan(3e-5);
  await expect(canvas).toHaveAttribute("data-ambient-book-page","0.00000");
  await expect(canvas).toHaveAttribute("data-ambient-tv-channel","0");
  const hand=await canvas.getAttribute("data-ambient-hand2-right");
  expect(hand).not.toBeNull();
  const step=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().postDataJSON().command==="single_step");
  await lab.getByLabel("Step live run").press("Enter");
  const next=await (await step).json() as SimulationSnapshot;
  expect(next.tick).toBe(held.tick+1);
  await expect(lab.getByLabel("Live simulation tick")).toHaveText(String(next.tick));
  await expect(canvas).toHaveAttribute("data-ambient-book-page","0.00000");
  await expect(canvas).toHaveAttribute("data-ambient-hand2-right",hand!);
  await page.screenshot({path:info.outputPath("guided-ambient-reading-reduced-motion.png"),animations:"disabled"});
  expect(external).toEqual([]);expect(errors).toEqual([]);
});
