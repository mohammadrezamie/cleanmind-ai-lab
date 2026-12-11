import {test,expect} from "@playwright/test";
import {readerSeatRise,seatedRiseLeg,readerReservation} from "../src/components/scene/seatRise";
import {petMotion} from "../src/components/scene/petMotion";
import {gaitGeometry} from "../src/components/scene/groundedGait";
import type {SimulationSnapshot} from "../src/types";

test("reader rises and sits with fixed shoes and reachable knees on actual Iranian furniture",async({request})=>{
  test.setTimeout(90000);
  const response=await request.post("/api/sessions",{data:{room_layout:"iranian-home",seed:7}});
  expect(response.status()).toBe(201);
  const {snapshot,session_id}=await response.json() as {snapshot:SimulationSnapshot;session_id:string};
  try{
    const rest=readerSeatRise(snapshot.world,0)!;
    expect(rest).not.toBeNull();
    const phases=new Set<string>();
    for(let i=0;i<=320;i++){
      const p=readerSeatRise(snapshot.world,i/20)!;
      phases.add(p.phase);
      expect(p.hipHeight).toBeGreaterThanOrEqual(.4725);
      expect(p.hipHeight).toBeLessThanOrEqual(.82);
      for(const side of [-1,1]){
        const l=seatedRiseLeg(p,side);
        const length=(a:number[],b:number[])=>Math.hypot(...a.map((v,k)=>v-b[k]));
        expect(length(l.hip,l.knee)).toBeCloseTo(gaitGeometry.thigh,8);
        expect(length(l.knee,l.ankle)).toBeCloseTo(gaitGeometry.shin,8);
        expect(p.z+l.shoe[2]).toBeCloseTo(rest.z+seatedRiseLeg(rest,side).shoe[2],8);
        expect(l.shoe[1]).toBeCloseTo(gaitGeometry.shoeHeight/2,8);
      }
    }
    expect([...phases].sort()).toEqual(["rising","seated","sitting","standing"]);
    expect(readerSeatRise(snapshot.world,16)).toEqual(rest);
    const blocked={...snapshot.world,obstacles:[...snapshot.world.obstacles,{id:"test-block",label:"test",x:rest.x-.15,y:rest.z+.30,width:.30,height:.30}]};
    expect(readerSeatRise(blocked,12)).toBeNull();
  }finally{await request.delete("/api/sessions/"+session_id);}
});

test("Iranian reader keeps a fixed reserved activity area separate from the entire pet route",async({request})=>{
  test.setTimeout(90000);
  const response=await request.post("/api/sessions",{data:{room_layout:"iranian-home",seed:7}});
  expect(response.status()).toBe(201);
  const {snapshot,session_id}=await response.json() as {snapshot:SimulationSnapshot;session_id:string};
  try{
    const area=readerReservation(snapshot.world)!;
    expect(area).not.toBeNull();
    const positions:number[]=[];
    for(let i=0;i<=480;i++){
      const time=i/20,cat=petMotion({...snapshot,simulation_time_s:time},false)!;
      expect(cat).not.toBeNull();
      const distance=Math.hypot(Math.max(area.x-cat.x,0,cat.x-area.x-area.width),Math.max(area.z-cat.z,0,cat.z-area.z-area.depth));
      expect(distance).toBeGreaterThanOrEqual(.43-1e-8);
      for(const o of snapshot.world.obstacles){
        const clearance=Math.hypot(Math.max(o.x-cat.x,0,cat.x-o.x-o.width),Math.max(o.y-cat.z,0,cat.z-o.y-o.height));
        expect(clearance).toBeGreaterThanOrEqual(.43-1e-8);
      }
      if(positions.length)expect(Math.abs(cat.x-positions.at(-1)!)).toBeLessThan(.025);
      positions.push(cat.x);
    }
    expect(Math.max(...positions)-Math.min(...positions)).toBeGreaterThanOrEqual(.15);
    expect(petMotion(snapshot,true)).toEqual(petMotion({...snapshot,simulation_time_s:12},true));
    expect(snapshot.world.obstacles.some(o=>o.id.includes("reader-reservation"))).toBe(false);
  }finally{await request.delete("/api/sessions/"+session_id);}
});
