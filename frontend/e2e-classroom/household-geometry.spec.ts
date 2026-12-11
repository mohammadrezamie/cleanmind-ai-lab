import {expect,test} from "@playwright/test";
import type {SimulationSnapshot} from "../src/types";
import {kitchenActivity} from "../src/components/scene/kitchenActivity";
import {petMotion} from "../src/components/scene/petMotion";
import {roomToRoomRoute} from "../src/components/scene/roomToRoomActivity";
import {activityLeg,groundedLeg,gaitGeometry,walkFootTarget} from "../src/components/scene/groundedGait";
import {petExpression,residentPosture} from "../src/components/scene/actorPosture";
import {attentionYaw} from "../src/components/scene/householdAttention";
import {sameArchitecture,sameAtmosphere,sameFurniture} from "../src/components/scene/sceneGeometryEquality";
import {doorThresholds} from "../src/components/scene/doorThresholds";
import {armLengths, kitchenHandTarget, seatedInteraction, solveArm, televisionScene, type Point3} from "../src/components/scene/householdInteraction";

test("household geometric motion invariants use real furnished Python geometry without a live WebGL canvas",async({request})=>{
  test.setTimeout(120000);
  const created=await request.post("/api/sessions",{data:{room_layout:"apartment",seed:7,beam_count:180}});
  expect(created.status()).toBe(201);
  const payload=await created.json() as {session_id:string;snapshot:SimulationSnapshot};
  const snapshot=payload.snapshot;
  try {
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
      expect(z).toBeCloseTo(p.forward,8);
      expect(sole).toBeCloseTo(p.lift,8);
      expect(p.hip+p.knee+p.ankle).toBeCloseTo(0,8);
      expect(sole).toBeGreaterThanOrEqual(-1e-8);
      expect(sole).toBeLessThanOrEqual(.05500001);
      soles.push(sole);
    }
    expect(Math.min(...soles)).toBeCloseTo(0,8);
  }
  // Independent segment length and target checks for the entire activity
  // cycle. Include out-of-reach input to validate finite clamped geometry.
  const length=(a:Point3,b:Point3)=>Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
  const checkArm=(shoulder:Point3,target:Point3,side:number)=>{
    const pose=solveArm(shoulder,target,side);
    expect(length(pose.shoulder,pose.elbow)).toBeCloseTo(armLengths.upper,8);
    expect(length(pose.elbow,pose.hand)).toBeCloseTo(armLengths.lower,8);
    if(length(shoulder,target)<=armLengths.upper+armLengths.lower-.001&&length(shoulder,target)>=.021)
      expect(length(pose.hand,target)).toBeLessThan(1e-8);
  };
  for(let i=0;i<=160;i++){
    const t=i/10;
    for(const side of [-1,1]){
      for(const activity of ["tv","laptop","reading"] as const){
        const motion=seatedInteraction(activity,t,side);
        checkArm([side*.195,.42,.015],motion.target,side);
        expect(motion.active).toBeGreaterThanOrEqual(0);
        expect(motion.active).toBeLessThanOrEqual(1);
      }
      checkArm([side*.195,1.24,0],kitchenHandTarget(i/160,Math.sin(t),t,side),side);
    }
  }
  checkArm([0,0,0],[10,10,10],1);
  checkArm([0,0,0],[0,0,0],-1);
  expect(seatedInteraction("tv",4,1).target[1]).toBeGreaterThan(seatedInteraction("tv",0,1).target[1]+.09);
  expect(televisionScene(0).channel).toBe(0);
  expect(televisionScene(4.5).channel).toBe(1);
  expect(televisionScene(12.5).channel).toBe(0);
  expect(seatedInteraction("reading",8,1).pageAngle).toBeGreaterThan(2);
  expect(seatedInteraction("reading",9,1).pageAngle).toBe(0);
  // Check the whole deterministic activity cycle against actual Python
  // room geometry, not a separately invented fixture.
  const at=(t:number,reduced=false)=>kitchenActivity({...snapshot,simulation_time_s:t},reduced)!;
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
    for(const o of snapshot.world.obstacles){
      const dx=Math.max(o.x-actor.x,0,actor.x-o.x-o.width),dy=Math.max(o.y-actor.z,0,actor.z-o.y-o.height);
      expect(Math.hypot(dx,dy)).toBeGreaterThanOrEqual(.299);
    }
    if(i>0)expect(Math.abs(actor.x-at((i-1)/10).x)).toBeLessThan(.07);
  }
  // The extended itinerary must actually visit the hallway and living room,
  // then return with no center discontinuities or wall intersections.
  const route=roomToRoomRoute(snapshot,[startKitchen.x,startKitchen.z]);
  expect(route).not.toBeNull();
  const total=20+route!.duration;
  const visited=new Set<string>();
  let previous=at(20);
  for(let t=20.1;t<total;t+=.1){
    const actor=at(t);
    const zone=snapshot.world.zones?.find(z=>actor.x>=z.x&&actor.x<=z.x+z.width&&actor.z>=z.y&&actor.z<=z.y+z.height);
    if(zone)visited.add(zone.room_id);
    for(const o of snapshot.world.obstacles){
      const dx=Math.max(o.x-actor.x,0,actor.x-o.x-o.width),dy=Math.max(o.y-actor.z,0,actor.z-o.y-o.height);
      expect(Math.hypot(dx,dy)).toBeGreaterThanOrEqual(.299);
    }
    expect(Math.hypot(actor.x-previous.x,actor.z-previous.z)).toBeLessThan(.07);
    const delta=actor.heading-previous.heading;
    expect(Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))).toBeLessThan(.40);
    previous=actor;
  }
  expect([...visited].sort()).toEqual(["hallway","kitchen","living"]);
  expect(at(total)).toMatchObject({x:startKitchen.x,z:startKitchen.z,phase:"prepare"});
  expect(at(total,true)).toEqual(startKitchen);
  const obstructed={...snapshot,world:{...snapshot.world,obstacles:[...snapshot.world.obstacles,{id:"test-blocked-door",label:"Test obstruction",x:4,y:4.7,width:.14,height:1.1}]}};
  expect(roomToRoomRoute(obstructed,[startKitchen.x,startKitchen.z])).toBeNull();
  expect(kitchenActivity({...obstructed,simulation_time_s:28},false)).toMatchObject({x:at(8).x,z:at(8).z,phase:"walk"});
  // Inspect the entire pet cycle using the real furnished-world snapshot.
  const petAt=(t:number,reduced=false)=>petMotion({...snapshot,simulation_time_s:t},reduced)!;
  const first=petAt(0);
  expect(first).not.toBeNull();
  const phases=new Set<string>();
  for(let i=0;i<=240;i++){
    const actor=petAt(i/20);
    phases.add(actor.phase);
    expect(actor.crouch).toBeGreaterThanOrEqual(0);
    expect(actor.crouch).toBeLessThanOrEqual(1);
    for(const o of snapshot.world.obstacles){
      const dx=Math.max(o.x-actor.x,0,actor.x-o.x-o.width),dy=Math.max(o.y-actor.z,0,actor.z-o.y-o.height);
      expect(Math.hypot(dx,dy)).toBeGreaterThanOrEqual(.429);
    }
    if(i>0){
      const prev=petAt((i-1)/20);
      expect(Math.abs(actor.x-prev.x)).toBeLessThan(.025);
      const delta=actor.heading-prev.heading;
      expect(Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))).toBeLessThan(.25);
      expect(Math.abs(actor.crouch-prev.crouch)).toBeLessThan(.08);
    }
  }
  expect([...phases].sort()).toEqual(["rest","turn","walk"]);
  expect(petAt(0,true)).toEqual(petAt(9,true));
  expect(petAt(0,true).stride).toBe(0);
  expect(petAt(0,true).crouch).toBe(1);
  expect(at(4.7).preparationWeight).toBeCloseTo(.5);
  expect(at(5).preparationWeight).toBe(0);
  expect(at(17.3).preparationWeight).toBeCloseTo(.5);
  } finally {
    const disposed=await request.delete("/api/sessions/"+payload.session_id);
    expect(disposed.status()).toBe(204);
  }
});

// Check straight-line contact geometry separately from the live renderer.
test("distance-driven gait has a fixed support anchor, continuous swing and neutral endpoints",()=>{
  const g=gaitGeometry;
  for(const length of [.04,.17,.36,1.55,3.8]){
    const count=Math.max(2,Math.ceil(length/.17)),step=length/count;
    for(let i=0;i<count;i++){
      const support=i%2===0?-1:1;
      const start=(i+.001)*step,end=(i+.999)*step;
      const anchor=start+walkFootTarget({distance:start,length},support).forward;
      for(let j=0;j<=20;j++){
        const distance=start+(end-start)*j/20,walk={distance,length};
        const stance=walkFootTarget(walk,support);
        expect(stance.support).toBe(true);
        expect(stance.lift).toBe(0);
        expect(distance+stance.forward).toBeCloseTo(anchor,9);
        for(const side of [-1,1]){
          const target=walkFootTarget(walk,side),pose=activityLeg(0,side,walk);
          const height=g.hipHeight-g.thigh*Math.cos(pose.hip)-g.shin*Math.cos(pose.hip+pose.knee);
          const forward=-g.thigh*Math.sin(pose.hip)-g.shin*Math.sin(pose.hip+pose.knee);
          expect(forward).toBeCloseTo(target.forward,8);
          expect(height-g.shoeOffset-g.shoeHeight/2).toBeCloseTo(target.lift,8);
          expect(Math.abs(target.forward)).toBeLessThanOrEqual(.171);
          expect(target.lift).toBeLessThanOrEqual(.05500001);
        }
      }
      if(i<count-1){
        const boundary=(i+1)*step,epsilon=1e-8;
        for(const side of [-1,1]){
          const before=walkFootTarget({distance:boundary-epsilon,length},side);
          const after=walkFootTarget({distance:boundary+epsilon,length},side);
          expect(before.forward).toBeCloseTo(after.forward,6);
          expect(before.lift).toBeCloseTo(after.lift,6);
        }
      }
    }
    for(const distance of [0,length])for(const side of [-1,1]){
      const actual=activityLeg(0,side,{distance,length}),neutral=groundedLeg(0,side);
      for(const key of ["hip","knee","ankle","lift","forward"] as const)
        expect(actual[key]).toBeCloseTo(neutral[key],10);
    }
  }
});

test("secondary actor poses remain bounded, continuous and static in reduced motion",()=>{
  for(let i=0;i<=600;i++){
    const t=i/50,p=petExpression(t,7,.5,false);
    expect(p.breath).toBeGreaterThanOrEqual(.981);
    expect(p.breath).toBeLessThanOrEqual(1.019);
    expect(Math.abs(p.headYaw)).toBeLessThanOrEqual(.16);
    expect(p.eye).toBeGreaterThanOrEqual(.12-1e-8);
    expect(p.eye).toBeLessThanOrEqual(1);
    expect(petExpression(t,7,.5,true)).toEqual(petExpression(0,7,1,true));
    const distance=1.55*i/600;
    const a=residentPosture({x:0,z:0,heading:0,stride:0,preparationWeight:0,phase:"walk",time:t,walk:{distance,length:1.55}});
    expect(Math.abs(a.yaw)).toBeLessThanOrEqual(.075);
    expect(Math.abs(a.roll)).toBeLessThanOrEqual(.035);
    expect(Math.abs(a.armStride)).toBeLessThanOrEqual(1);
    if(i===0||i===600)expect(Math.abs(a.yaw)).toBe(0);
  }
  expect(petExpression(0,7,.5,false)).toEqual(petExpression(12,7,.5,false));
});

test("decorative gaze is bounded and suppressed behind structural partitions",async({request})=>{
  const response=await request.post("/api/sessions",{data:{room_layout:"apartment",seed:7}});
  expect(response.status()).toBe(201);
  const payload=await response.json() as {session_id:string;snapshot:SimulationSnapshot};
  const world=payload.snapshot.world;
  try{
    const viewer={x:2.35,z:.79,heading:0};
    const near={x:3.3,z:2.1,heading:0};
    expect(attentionYaw(world,viewer,near,false)).toBeGreaterThan(.1);
    expect(attentionYaw(world,viewer,near,true)).toBe(0);
    expect(attentionYaw(world,viewer,{x:2.35,z:0,heading:0},false)).toBe(0);
    const across={x:4.7,z:3.4,heading:0};
    const from={x:3.3,z:3.4,heading:.8};
    expect(attentionYaw(world,from,across,false)).toBe(0);
    const open={...world,obstacles:world.obstacles.filter(o=>!o.id.startsWith("wall-partition"))};
    expect(attentionYaw(open,from,across,false)).toBeGreaterThan(0);
    for(let i=0;i<360;i++){
      const angle=i*Math.PI/180;
      const target={x:viewer.x+Math.sin(angle)*1.5,z:viewer.z+Math.cos(angle)*1.5,heading:0};
      expect(Math.abs(attentionYaw(world,viewer,target,false))).toBeLessThanOrEqual(.38);
    }
  }finally{
    expect((await request.delete("/api/sessions/"+payload.session_id)).status()).toBe(204);
  }
});

test("static scene equality ignores snapshot identity but invalidates changed geometry and active TV",async({request})=>{
  const response=await request.post("/api/sessions",{data:{room_layout:"apartment",seed:7}});
  expect(response.status()).toBe(201);
  const payload=await response.json() as {session_id:string;snapshot:SimulationSnapshot};
  const w=payload.snapshot.world;
  try{
    const clone=JSON.parse(JSON.stringify(w)) as typeof w;
    expect(sameArchitecture(w,clone)).toBe(true);
    expect(sameAtmosphere(w,clone)).toBe(true);
    const tv=w.obstacles.find(o=>o.id==="tv-console")!;
    const sofa=w.obstacles.find(o=>o.id==="living-sofa")!;
    const table=w.obstacles.find(o=>o.id==="coffee-table")!;
    expect(sameFurniture({obstacle:sofa,tvTime:1},{obstacle:{...sofa},tvTime:2,tvActive:true})).toBe(true);
    expect(sameFurniture({obstacle:tv,tvTime:1},{obstacle:tv,tvTime:2})).toBe(true);
    expect(sameFurniture({obstacle:tv,tvTime:1,tvActive:true},{obstacle:tv,tvTime:2,tvActive:true})).toBe(false);
    expect(sameFurniture({obstacle:table},{obstacle:table,tvActive:true})).toBe(false);
    expect(sameFurniture({obstacle:sofa},{obstacle:{...sofa,x:sofa.x+.1}})).toBe(false);
    expect(sameFurniture({obstacle:sofa},{obstacle:{...sofa,id:"moving-cart"}})).toBe(false);
    const changed={...clone,obstacles:clone.obstacles.map(o=>o.id===sofa.id?{...o,width:o.width+.1}:o)};
    expect(sameArchitecture(w,changed)).toBe(true);
    expect(sameAtmosphere(w,changed)).toBe(false);
    expect(sameArchitecture(w,{...clone,width_m:w.width_m+.1})).toBe(false);
    expect(sameArchitecture(w,{...clone,floor_outline:[[0,0],[1,0],[1,1]]})).toBe(false);
    expect(sameArchitecture(w,{...clone,zones:clone.zones?.map(z=>({...z,width:z.width+.1}))})).toBe(false);
  }finally{
    expect((await request.delete("/api/sessions/"+payload.session_id)).status()).toBe(204);
  }
});

test("architecture memo follows actual doorway finishes, not unrelated furnishings or moving carts",async({request})=>{
  const response=await request.post("/api/sessions",{data:{room_layout:"iranian-apartment",seed:7}});
  expect(response.status()).toBe(201);
  const {snapshot,session_id}=await response.json() as {snapshot:SimulationSnapshot;session_id:string};
  try{
    const world=snapshot.world;
    const thresholds=doorThresholds(world);
    expect(thresholds).toHaveLength(6);
    const first=thresholds[0];
    const blocker={id:"test-blocker",label:"Test blocker",x:first.x,y:first.z+.2,width:first.width,height:.2};
    const withObstacle=(obstacle:typeof world.obstacles[number])=>({...world,obstacles:[...world.obstacles,obstacle]});
    const blocked=withObstacle(blocker);
    expect(doorThresholds(blocked)).toHaveLength(5);
    expect(sameArchitecture(world,blocked)).toBe(false);
    const cart=withObstacle({...blocker,id:"moving-cart"});
    expect(doorThresholds(cart)).toEqual(thresholds);
    expect(sameArchitecture(world,cart)).toBe(true);
    expect(sameAtmosphere(world,cart)).toBe(false);
    const movedPartition={...world,obstacles:world.obstacles.map(o=>o.id==="wall-partition-west-1"?{...o,height:o.height-.1}:o)};
    expect(doorThresholds(movedPartition)).not.toEqual(thresholds);
    expect(sameArchitecture(world,movedPartition)).toBe(false);
    const widenedSofa={...world,obstacles:world.obstacles.map(o=>o.id==="living-sofa"?{...o,width:o.width+.01}:o)};
    expect(doorThresholds(widenedSofa)).toEqual(thresholds);
    expect(sameArchitecture(world,widenedSofa)).toBe(true);
    expect(sameAtmosphere(world,widenedSofa)).toBe(false);
  }finally{await request.delete("/api/sessions/"+session_id);}
});
