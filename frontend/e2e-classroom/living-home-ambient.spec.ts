import assert from "node:assert/strict";
import {expect,test} from "@playwright/test";
import type {SimulationSnapshot} from "../src/types";
import {kitchenActivity} from "../src/components/scene/kitchenActivity";
import {petMotion} from "../src/components/scene/petMotion";
import {roomToRoomRoute} from "../src/components/scene/roomToRoomActivity";
import {groundedLeg,gaitGeometry} from "../src/components/scene/groundedGait";
import {armLengths, kitchenHandTarget, seatedInteraction, solveArm, televisionScene, type Point3} from "../src/components/scene/householdInteraction";

// Use Playwright assertions for DOM retry semantics. The deterministic numeric
// samples below do not need a Playwright trace entry for every obstacle or pose.
function close(actual:number,expected:number,precision:number,label:string){
  assert.ok(Math.abs(actual-expected)<.5*10**(-precision),`${label}: expected ${expected}, got ${actual}`);
}

test("opt-in decorative household is paused by simulation time and never changes Python state",async({page,baseURL},info)=>{
  test.setTimeout(90000);
  const local=new URL(baseURL!).origin,external:string[]=[],errors:string[]=[];
  let writes=0;
  await page.route(/.*/,route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol)||url.origin===local){
      if(url.pathname.endsWith("/commands")&&route.request().method()==="POST")writes++;
      return route.continue();
    }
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
  await lab.getByLabel("Live room").selectOption("apartment");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await page.evaluate(()=>{Object.defineProperty(document.documentElement,"requestFullscreen",{value:()=>Promise.reject(new Error("denied")),configurable:true});});
  await page.getByRole("button",{name:"Toggle simulation fullscreen"}).click();
  await expect(page.locator(".presentation-root")).toHaveAttribute("data-simulation-focus","true");
  const button=lab.getByRole("button",{name:"Toggle decorative living home"});
  const canvas=lab.locator(".room-viewport canvas");
  await expect(button).toHaveAttribute("aria-pressed","false");
  await expect(canvas).not.toHaveAttribute("data-ambient-resident1",/.+/);
  const before=writes;
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed","true");
  await expect(lab.getByLabel("Decorative actors notice")).toBeVisible();
  for(let i=1;i<=3;i++)await expect(canvas).toHaveAttribute("data-ambient-resident"+i,/^(tv|reading|laptop|kitchen),/);
  for(let i=1;i<=3;i++)await expect(canvas).toHaveAttribute("data-ambient-resident-face"+i,"rendered");
  await expect(canvas).toHaveAttribute("data-home-tv-state","ambient-on");
  await expect(canvas).toHaveAttribute("data-ambient-kitchen-phase","prepare");
  await expect(canvas).toHaveAttribute("data-ambient-sole-left",/^-?0\.00000$/);
  await expect(canvas).toHaveAttribute("data-ambient-sole-right",/^-?0\.00000$/);
  // Forward kinematics independent of the inverse solution, for every
  // sampled stride and both legs. Check actual neutral render above.
  const g=gaitGeometry;
  for(let i=0;i<=200;i++){
    const stride=-1+i/100;
    const soles:number[]=[];
    for(const side of [-1,1]){
      const p=groundedLeg(stride,side);
      const h=g.hipHeight-g.thigh*Math.cos(p.hip)-g.shin*Math.cos(p.hip+p.knee);
      const z=-g.thigh*Math.sin(p.hip)-g.shin*Math.sin(p.hip+p.knee);
      const sole=h-g.shoeOffset-g.shoeHeight/2;
      close(z,p.forward,8,`leg stride ${stride}, side ${side}: forward`);
      close(sole,p.lift,8,`leg stride ${stride}, side ${side}: lift`);
      close(p.hip+p.knee+p.ankle,0,8,`leg stride ${stride}, side ${side}: sole orientation`);
      assert.ok(sole>=-1e-8&&sole<=.05500001,`leg stride ${stride}, side ${side}: sole height ${sole}`);
      soles.push(sole);
    }
    close(Math.min(...soles),0,8,`leg stride ${stride}: at least one sole is grounded`);
  }
  await expect(canvas).toHaveAttribute("data-ambient-kitchen-props-rendered","true");
  await expect(canvas).toHaveAttribute("data-ambient-remote-rendered","true");
  await expect(canvas).toHaveAttribute("data-ambient-tv-channel","0");
  await expect(canvas).toHaveAttribute("data-ambient-laptop-screen","rendered");
  await expect(canvas).toHaveAttribute("data-ambient-utensil-rendered","true");
  for(let id=1;id<=3;id++){
    for(const side of ["left","right"]){
      await expect(canvas).toHaveAttribute("data-ambient-hand"+id+"-"+side,/^-?\d+\.\d+,-?\d+\.\d+,-?\d+\.\d+$/);
    }
  }
  // Independent segment length and target checks for the entire activity
  // cycle. Include out-of-reach input to validate finite clamped geometry.
  const length=(a:Point3,b:Point3)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  const checkArm=(shoulder:Point3,target:Point3,side:number,label:string)=>{
    const pose=solveArm(shoulder,target,side);
    close(length(pose.shoulder,pose.elbow),armLengths.upper,8,`${label}: upper segment`);
    close(length(pose.elbow,pose.hand),armLengths.lower,8,`${label}: lower segment`);
    if(length(shoulder,target)<=armLengths.upper+armLengths.lower-.001&&length(shoulder,target)>=.021)
      assert.ok(length(pose.hand,target)<1e-8,`${label}: reachable hand misses its target`);
  };
  for(let i=0;i<=160;i++){
    const t=i/10;
    for(const side of [-1,1]){
      for(const activity of ["tv","laptop","reading"] as const){
        const motion=seatedInteraction(activity,t,side);
        const label=`${activity} arm at ${t}s, side ${side}`;
        checkArm([side*.195,.42,.015],motion.target,side,label);
        assert.ok(motion.active>=0&&motion.active<=1,`${label}: activity weight ${motion.active}`);
      }
      checkArm([side*.195,1.24,0],kitchenHandTarget(i/160,Math.sin(t),t,side),side,`kitchen arm at ${t}s, side ${side}`);
    }
  }
  checkArm([0,0,0],[10,10,10],1,"out-of-reach target");
  checkArm([0,0,0],[0,0,0],-1,"zero-distance target");
  expect(seatedInteraction("tv",4,1).target[1]).toBeGreaterThan(seatedInteraction("tv",0,1).target[1]+.09);
  expect(televisionScene(0).channel).toBe(0);
  expect(televisionScene(4.5).channel).toBe(1);
  expect(televisionScene(12.5).channel).toBe(0);
  expect(seatedInteraction("reading",8,1).pageAngle).toBeGreaterThan(2);
  expect(seatedInteraction("reading",9,1).pageAngle).toBe(0);
  await expect(canvas).toHaveAttribute("data-ambient-pet-position",/^[\d.]+,[\d.]+$/);
  expect(writes).toBe(before);
  const start=(await canvas.getAttribute("data-ambient-pet-position"))!;
  const tick=await lab.getByLabel("Live simulation tick").textContent();
  // A deliberately paused robot does not advance the decorative time either.
  await page.evaluate(()=>new Promise<void>(resolve=>{
    let n=12;const next=()=>{if(--n===0)resolve();else requestAnimationFrame(next);};requestAnimationFrame(next);
  }));
  expect(await canvas.getAttribute("data-ambient-pet-position")).toBe(start);
  expect(await lab.getByLabel("Live simulation tick").textContent()).toBe(tick);
  let snapshot:SimulationSnapshot|undefined;
  for(let i=0;i<16;i++){
    const response=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="single_step");
    await lab.getByLabel("Step live run").press("Space");
    snapshot=await (await response).json() as SimulationSnapshot;
    await expect(lab.getByLabel("Live simulation tick")).toHaveText(String(snapshot.tick));
  }
  await expect(canvas).not.toHaveAttribute("data-ambient-pet-position",start);
  expect(snapshot!.world.obstacles.every(o=>!o.id.startsWith("resident-")&&!o.id.startsWith("ambient-"))).toBe(true);
  // Check the whole deterministic activity cycle against actual Python
  // room geometry, not a separately invented fixture.
  const at=(t:number,reduced=false)=>kitchenActivity({...snapshot!,simulation_time_s:t},reduced)!;
  const startKitchen=at(0);
  expect(startKitchen).not.toBeNull();
  expect(at(7).phase).toBe("walk");
  expect(at(8).x).toBeGreaterThan(startKitchen.x+.5);
  expect(at(11).phase).toBe("rest");
  expect(at(15).phase).toBe("walk");
  expect(at(20)).toMatchObject({x:startKitchen.x,z:startKitchen.z,heading:startKitchen.heading,phase:"prepare"});
  expect(at(8,true)).toEqual(startKitchen);
  for(let i=0;i<=200;i++){
    const actor=at(i/10);
    for(const o of snapshot!.world.obstacles){
      const dx=Math.max(o.x-actor.x,0,actor.x-o.x-o.width),dy=Math.max(o.y-actor.z,0,actor.z-o.y-o.height);
      assert.ok(Math.hypot(dx,dy)>=.299,`kitchen clearance at sample ${i}, obstacle ${o.id}`);
    }
    if(i>0)assert.ok(Math.abs(actor.x-at((i-1)/10).x)<.07,`kitchen motion jumps at sample ${i}`);
  }
  // The extended itinerary must actually visit the hallway and living room,
  // then return with no center discontinuities or wall intersections.
  const route=roomToRoomRoute(snapshot!,[startKitchen.x,startKitchen.z]);
  expect(route).not.toBeNull();
  const total=20+route!.duration;
  const visited=new Set<string>();
  let previous=at(20);
  for(let t=20.1;t<total;t+=.1){
    const actor=at(t);
    const zone=snapshot!.world.zones?.find(z=>actor.x>=z.x&&actor.x<=z.x+z.width&&actor.z>=z.y&&actor.z<=z.y+z.height);
    if(zone)visited.add(zone.room_id);
    for(const o of snapshot!.world.obstacles){
      const dx=Math.max(o.x-actor.x,0,actor.x-o.x-o.width),dy=Math.max(o.y-actor.z,0,actor.z-o.y-o.height);
      assert.ok(Math.hypot(dx,dy)>=.299,`itinerary clearance at ${t}s, obstacle ${o.id}`);
    }
    assert.ok(Math.hypot(actor.x-previous.x,actor.z-previous.z)<.07,`itinerary jumps at ${t}s`);
    const delta=actor.heading-previous.heading;
    assert.ok(Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))<.40,`itinerary heading jumps at ${t}s`);
    previous=actor;
  }
  expect([...visited].sort()).toEqual(["hallway","kitchen","living"]);
  expect(at(total)).toMatchObject({x:startKitchen.x,z:startKitchen.z,phase:"prepare"});
  expect(at(total,true)).toEqual(startKitchen);
  const obstructed={...snapshot!,world:{...snapshot!.world,obstacles:[...snapshot!.world.obstacles,{id:"test-blocked-door",label:"Test obstruction",x:4,y:4.7,width:.14,height:1.1}]}};
  expect(roomToRoomRoute(obstructed,[startKitchen.x,startKitchen.z])).toBeNull();
  expect(kitchenActivity({...obstructed,simulation_time_s:28},false)).toMatchObject({x:at(8).x,z:at(8).z,phase:"walk"});
  // Inspect the entire pet cycle using the real furnished-world snapshot.
  const petAt=(t:number,reduced=false)=>petMotion({...snapshot!,simulation_time_s:t},reduced)!;
  const first=petAt(0);
  expect(first).not.toBeNull();
  const phases=new Set<string>();
  for(let i=0;i<=240;i++){
    const actor=petAt(i/20);
    phases.add(actor.phase);
    assert.ok(actor.crouch>=0&&actor.crouch<=1,`pet crouch at sample ${i}: ${actor.crouch}`);
    for(const o of snapshot!.world.obstacles){
      const dx=Math.max(o.x-actor.x,0,actor.x-o.x-o.width),dy=Math.max(o.y-actor.z,0,actor.z-o.y-o.height);
      assert.ok(Math.hypot(dx,dy)>=.429,`pet clearance at sample ${i}, obstacle ${o.id}`);
    }
    if(i>0){
      const prev=petAt((i-1)/20);
      assert.ok(Math.abs(actor.x-prev.x)<.025,`pet position jumps at sample ${i}`);
      const delta=actor.heading-prev.heading;
      assert.ok(Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))<.25,`pet heading jumps at sample ${i}`);
      assert.ok(Math.abs(actor.crouch-prev.crouch)<.08,`pet crouch jumps at sample ${i}`);
    }
  }
  expect([...phases].sort()).toEqual(["rest","turn","walk"]);
  expect(petAt(0,true)).toEqual(petAt(9,true));
  expect(petAt(0,true).stride).toBe(0);
  expect(petAt(0,true).crouch).toBe(1);
  expect(at(4.7).preparationWeight).toBeCloseTo(.5);
  expect(at(5).preparationWeight).toBe(0);
  expect(at(17.3).preparationWeight).toBeCloseTo(.5);
  await expect(canvas).toHaveAttribute("data-ambient-pet-phase",/^(rest|turn|walk)$/);
  await expect(canvas).toHaveAttribute("data-ambient-pet-crouch",/^[\d.]+$/);
  // Wait for the renderer to submit the exact final Python snapshot's
  // decorative pose, not merely any changed position from an earlier tick.
  const expected=petMotion(snapshot!,false);
  expect(expected).not.toBeNull();
  const marker=[expected!.x.toFixed(5),expected!.z.toFixed(5)].join(",");
  await expect(canvas).toHaveAttribute("data-ambient-pet-position",marker);
  const position=(await canvas.getAttribute("data-ambient-pet-position"))!.split(",").map(Number);
  for(const o of snapshot!.world.obstacles){
    const dx=Math.max(o.x-position[0],0,position[0]-o.x-o.width),dy=Math.max(o.y-position[1],0,position[1]-o.y-o.height);
    expect(Math.hypot(dx,dy)).toBeGreaterThanOrEqual(.279);
  }
  await page.screenshot({path:info.outputPath("guided-ambient-home-3d.png"),animations:"disabled"});
  await lab.getByRole("button",{name:"2D",exact:true}).click();
  const pet=lab.locator('[data-ambient-actor="pet"]');
  await expect(lab.locator("[data-ambient-actor]")).toHaveCount(4);
  await expect(pet).toHaveAttribute("data-ambient-phase",/^(rest|turn|walk)$/);
  await expect(lab.locator('[data-ambient-activity="kitchen"]')).toHaveCount(1);
  expect(Number(await pet.getAttribute("cx"))).toBeCloseTo(position[0],4);
  expect(Number(await pet.getAttribute("cy"))).toBeCloseTo(position[1],4);
  await page.screenshot({path:info.outputPath("guided-ambient-home-plan.png"),animations:"disabled"});
  await button.click();
  await expect(lab.locator("[data-ambient-actor]")).toHaveCount(0);
  await expect(lab.getByLabel("Decorative actors notice")).toHaveCount(0);
  expect(external).toEqual([]);expect(errors).toEqual([]);
});
