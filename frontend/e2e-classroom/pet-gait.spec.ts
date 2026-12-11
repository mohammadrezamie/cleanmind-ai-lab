import {test,expect} from "@playwright/test";
import {petFootTarget,petLeg,petTail,pawOrder,petGeometry} from "../src/components/scene/petGait";
import {petMotion} from "../src/components/scene/petMotion";
import type {SimulationSnapshot} from "../src/types";

test("four-beat feet have bounded reach, one swing at a time and fixed straight-line support anchors",()=>{
  test.setTimeout(120000);
  for(const length of [.04,.17,.48,.864,.96,1.31]){
    let prior:ReturnType<typeof petFootTarget>[]|null=null;
    const steps=4*Math.max(1,Math.ceil(length/.10))*16;
    for(let i=0;i<=steps;i++){
      const distance=i===steps?length:length*i/steps,walk={distance,length};
      const targets=pawOrder.map(([side,end])=>petFootTarget(walk,side,end));
      expect(targets.filter(p=>!p.support).length).toBeLessThanOrEqual(1);
      for(const [j,[side,end]] of pawOrder.entries()){
        const pose=petLeg(walk,0,side,end),p=targets[j];
        expect(Math.abs(p.forward)).toBeLessThanOrEqual(.07500001);
        expect(p.lift).toBeGreaterThanOrEqual(0);
        expect(p.lift).toBeLessThanOrEqual(petGeometry.pawLift+1e-8);
        const length3=(a:number[],b:number[])=>Math.hypot(...a.map((v,k)=>v-b[k]));
        expect(length3(pose.hip,pose.joint)).toBeCloseTo(petGeometry.upper,8);
        expect(length3(pose.joint,pose.paw)).toBeCloseTo(petGeometry.lower,8);
        expect(pose.paw[1]-petGeometry.pawHeight).toBeCloseTo(p.lift,8);
        if(i>0&&i<steps&&prior&&p.support&&prior[j].support)
          expect(p.forward+distance).toBeCloseTo(prior[j].forward+length*(i-1)/steps,8);
        if(i===0||i===steps)expect(p).toEqual({forward:0,lift:0,support:true});
      }
      prior=targets;
    }
  }
});
test("tail segment lengths and resting paw heights remain bounded across the actual pet cycle",async({request})=>{
  test.setTimeout(90000);
  const response=await request.post("/api/sessions",{data:{room_layout:"apartment",seed:7}});
  expect(response.status()).toBe(201);
  const {snapshot,session_id}=await response.json() as {snapshot:SimulationSnapshot;session_id:string};
  try{
    for(let i=0;i<=240;i++){
      const p=petMotion({...snapshot,simulation_time_s:i/20},false)!;
      expect(p).not.toBeNull();
      const tail=petTail(p.crouch,p.tail);
      for(let j=1;j<tail.length;j++){
        const a=tail[j-1],b=tail[j];
        expect(Math.hypot(...b.map((v,k)=>v-a[k]))).toBeCloseTo([.073,.066,.059][j-1],8);
        expect(Math.hypot(b[0],b[2])+.025).toBeLessThan(.43);
      }
      for(const [side,end] of pawOrder){
        const leg=petLeg(p.walk,p.crouch,side,end);
        expect(leg.paw[1]-petGeometry.pawHeight).toBeGreaterThanOrEqual(-1e-8);
        expect(Math.hypot(leg.paw[0],leg.paw[2])+.039).toBeLessThan(.43);
      }
    }
    const a=petMotion(snapshot,true)!,b=petMotion({...snapshot,simulation_time_s:11.8},true)!;
    expect(a).toEqual(b);
    expect(petTail(a.crouch,a.tail)).toEqual(petTail(b.crouch,b.tail));
  }finally{await request.delete("/api/sessions/"+session_id);}
});
