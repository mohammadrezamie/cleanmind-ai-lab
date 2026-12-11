import {test,expect} from "@playwright/test";
import {readerSeatRise,seatedRiseLeg} from "../src/components/scene/seatRise";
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
