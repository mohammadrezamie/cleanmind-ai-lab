import {test,expect} from "@playwright/test";
import type {SimulationSnapshot} from "../src/types";
import {kitchenActivity} from "../src/components/scene/kitchenActivity";
import {roomToRoomRoute} from "../src/components/scene/roomToRoomActivity";
import {petMotion} from "../src/components/scene/petMotion";
import {householdState} from "../src/components/scene/LivingHome";

test("complete family apartment supports authored household routes and separated activity envelopes",async({request})=>{
  test.setTimeout(90000);
  const response=await request.post("/api/sessions",{data:{room_layout:"iranian-apartment",seed:7}});
  expect(response.status()).toBe(201);
  const {snapshot,session_id}=await response.json() as {snapshot:SimulationSnapshot;session_id:string};
  try{
    const initial=kitchenActivity(snapshot,false)!;
    expect(initial).not.toBeNull();
    const route=roomToRoomRoute(snapshot,[initial.x,initial.z])!;
    expect(route).not.toBeNull();
    const w=snapshot.world;
    const living=w.zones!.find(z=>z.room_id==="living")!;
    const hall=w.zones!.find(z=>z.room_id==="hallway")!;
    const inside=(p:{x:number;z:number},zone:typeof living)=>p.x>=zone.x&&p.x<=zone.x+zone.width&&p.z>=zone.y&&p.z<=zone.y+zone.height;
    const gap=(x:number,z:number,o:typeof w.obstacles[number])=>Math.hypot(Math.max(o.x-x,0,x-o.x-o.width),Math.max(o.y-z,0,z-o.y-o.height));
    let hallVisited=false,livingVisited=false,walking=false,minClearance=Infinity,minSeparation=Infinity;
    for(let i=0;i<=Math.ceil((20+route.duration)*10);i++){
      const s={...snapshot,simulation_time_s:i/10};
      const home=householdState(s,false),k=home.kitchen!,cat=home.pet!;
      expect(home.residents.map(p=>p.activity)).toEqual(["tv","kitchen","laptop"]);
      expect(k).not.toBeNull();expect(cat).not.toBeNull();
      hallVisited ||= inside(k,hall);livingVisited ||= inside(k,living);walking ||= k.phase==="walk";
      for(const o of w.obstacles){
        minClearance=Math.min(minClearance,gap(k.x,k.z,o));
        expect(gap(cat.x,cat.z,o)).toBeGreaterThanOrEqual(.43-1e-8);
      }
      minSeparation=Math.min(minSeparation,Math.hypot(k.x-cat.x,k.z-cat.z));
      const viewer=home.residents[0];
      expect(Math.hypot(viewer.x-cat.x,viewer.z-cat.z)).toBeGreaterThanOrEqual(.73-1e-8);
    }
    expect(hallVisited&&livingVisited&&walking).toBe(true);
    expect(minClearance).toBeGreaterThanOrEqual(.30-1e-8);
    expect(minSeparation).toBeGreaterThanOrEqual(.73-1e-8);
    expect(householdState(snapshot,true)).toEqual(householdState({...snapshot,simulation_time_s:42},true));
    expect(petMotion(snapshot,true)).not.toBeNull();
    expect(w.obstacles.every(o=>!o.id.startsWith("ambient-")&&!o.id.startsWith("resident-"))).toBe(true);
  }finally{await request.delete("/api/sessions/"+session_id);}
});
