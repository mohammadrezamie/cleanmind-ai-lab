import {test,expect} from "@playwright/test";
import {turningLeg,turnFoot} from "../src/components/scene/turningGait";
import {gaitGeometry} from "../src/components/scene/groundedGait";
import {kitchenActivity} from "../src/components/scene/kitchenActivity";
import type {SimulationSnapshot} from "../src/types";

const world=(x:number,z:number,yaw:number)=>[x*Math.cos(yaw)+z*Math.sin(yaw),-x*Math.sin(yaw)+z*Math.cos(yaw)];
test("turning feet hold world position and heading during support and return to neutral",()=>{
  test.setTimeout(90000);
  for(const angle of [-Math.PI,-Math.PI/2,Math.PI/2,Math.PI]){
    const count=2*Math.max(1,Math.ceil(Math.abs(angle)/(Math.PI/3)));
    for(let i=0;i<count;i++){
      const side=i%2===0?-1:1;
      const start=(i+.001)/count;
      const anchor=turnFoot({angle,progress:start},side);
      const position=world(anchor.shoe[0],anchor.shoe[2],angle*start);
      const heading=anchor.yaw+angle*start;
      for(let j=0;j<=16;j++){
        const progress=(i+.001+.998*j/16)/count;
        const support=turnFoot({angle,progress},side);
        expect(support.support).toBe(true);
        expect(support.lift).toBe(0);
        const point=world(support.shoe[0],support.shoe[2],angle*progress);
        expect(Math.hypot(point[0]-position[0],point[1]-position[1])).toBeLessThan(1e-8);
        expect(support.yaw+angle*progress).toBeCloseTo(heading,9);
        for(const s of [-1,1]){
          const p=turningLeg({angle,progress},s);
          const length=(a:number[],b:number[])=>Math.hypot(...a.map((v,k)=>v-b[k]));
          expect(length(p.hip,p.knee)).toBeCloseTo(gaitGeometry.thigh,8);
          expect(length(p.knee,p.ankle)).toBeCloseTo(gaitGeometry.shin,8);
          expect(p.shoe[1]-gaitGeometry.shoeHeight/2).toBeCloseTo(p.lift,8);
          expect(Math.hypot(p.shoe[0],p.shoe[2])+Math.hypot(.07,.10)).toBeLessThan(.30);
        }
      }
      if(i<count-1)for(const s of [-1,1]){
        const a=turnFoot({angle,progress:(i+1)/count-1e-8},s),b=turnFoot({angle,progress:(i+1)/count+1e-8},s);
        expect(Math.hypot(...a.shoe.map((v,k)=>v-b.shoe[k]))).toBeLessThan(1e-6);
        expect(a.yaw).toBeCloseTo(b.yaw,6);
      }
    }
    for(const progress of [0,1])for(const side of [-1,1]){
      const foot=turnFoot({angle,progress},side);
      expect(foot.shoe[0]).toBeCloseTo(side*.096,10);
      expect(foot.shoe[2]).toBeCloseTo(.045,10);
      expect(foot.lift).toBe(0);
      expect(foot.yaw).toBe(0);
    }
  }
});
test("actual kitchen itinerary exposes turn angle and progress without changing root clearance",async({request})=>{
  const response=await request.post("/api/sessions",{data:{room_layout:"apartment",seed:7}});
  expect(response.status()).toBe(201);
  const {snapshot,session_id}=await response.json() as {snapshot:SimulationSnapshot;session_id:string};
  try{
    const first=kitchenActivity({...snapshot,simulation_time_s:5.5},false)!;
    expect(first.turn).toEqual({angle:Math.PI,progress:.5});
    expect(kitchenActivity({...snapshot,simulation_time_s:5.5},true)?.turn).toBeUndefined();
    let found=0;
    for(let t=20;t<80;t+=.1){
      const a=kitchenActivity({...snapshot,simulation_time_s:t},false)!;
      if(a.phase!=="turn")continue;
      expect(a.turn).toBeDefined();found++;
      for(const side of [-1,1]){
        const p=turningLeg(a.turn!,side);
        const [dx,dz]=world(p.shoe[0],p.shoe[2],a.heading);
        for(const o of snapshot.world.obstacles){
          const x=a.x+dx,z=a.z+dz;
          const clearance=Math.hypot(Math.max(o.x-x,0,x-o.x-o.width),Math.max(o.y-z,0,z-o.y-o.height));
          expect(clearance).toBeGreaterThanOrEqual(Math.hypot(.07,.10)-1e-8);
        }
      }
    }
    expect(found).toBeGreaterThan(10);
  }finally{await request.delete("/api/sessions/"+session_id);}
});
