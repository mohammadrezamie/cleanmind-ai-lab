import type { SimulationSnapshot } from "../../types";
import { roomToRoomRoute, roomToRoomPose } from "./roomToRoomActivity";
import type { WalkProgress } from "./groundedGait";
import type {TurnProgress} from "./turningGait";

export type KitchenActivity = {
  x:number; z:number; heading:number; stride:number; preparationWeight:number;
  phase:"prepare"|"turn"|"walk"|"rest"; time:number; walk?:WalkProgress; turnAccent?:number; turn?:TurnProgress;
};
const smooth=(t:number)=>t*t*(3-2*t);
const clamp=(t:number)=>Math.max(0,Math.min(1,t));

/** A short, fixed ambient route alongside the real kitchen counter.
 * This is not a robot planner or an autonomous person simulation. */
export function kitchenActivity(snapshot:SimulationSnapshot,reduced:boolean):KitchenActivity|null{
  const w=snapshot.world,counter=w.obstacles.find(o=>o.id==="kitchen-counter");
  if(!counter)return null;
  const start=counter.x+counter.width+.33,z=counter.y+counter.height-.15;
  const end=start+1.55,clearance=.30;
  if(start<clearance||end>w.width_m-clearance||z<clearance||z>w.height_m-clearance)return null;
  // Exact minimum distance from the entire horizontal segment to each
  // rectangle, including exterior voids and partition walls.
  const gap=(x:number,y:number,width:number,height:number)=>
    Math.hypot(Math.max(x-end,0,start-x-width),Math.max(y-z,0,z-y-height));
  if(w.obstacles.some(o=>gap(o.x,o.y,o.width,o.height)<clearance-1e-8))return null;
  if(gap(w.dock.x,w.dock.y,0,0)<.60)return null;
  const t=reduced?0:snapshot.simulation_time_s;
  const itinerary=roomToRoomRoute(snapshot,[start,z]);
  const duration=20+(itinerary?.duration??0);
  const cycle=((t%duration)+duration)%duration;
  if(itinerary&&cycle>20)return roomToRoomPose(itinerary,cycle-20,t);
  const preparationWeight=cycle<5?1-smooth(clamp((cycle-4.4)/.6)):cycle>=17?smooth(clamp((cycle-17)/.6)):0;
  const base={x:start,z,heading:-Math.PI/2,stride:0,preparationWeight,phase:"prepare" as const,time:t};
  if(cycle<5||reduced)return base;
  if(cycle<6)return {...base,phase:"turn",turn:{angle:Math.PI,progress:smooth(clamp(cycle-5))},turnAccent:Math.sin(Math.PI*(cycle-5)),heading:-Math.PI/2+Math.PI*smooth(clamp(cycle-5))};
  if(cycle<10){
    const u=(cycle-6)/4;
    return {...base,phase:"walk",heading:Math.PI/2,x:start+(end-start)*smooth(u),walk:{distance:(end-start)*smooth(u),length:end-start},stride:Math.sin(u*6*Math.PI)*Math.sin(Math.PI*u)};
  }
  if(cycle<12)return {...base,phase:"rest",heading:Math.PI/2,x:end};
  if(cycle<13)return {...base,phase:"turn",turn:{angle:Math.PI,progress:smooth(cycle-12)},turnAccent:Math.sin(Math.PI*(cycle-12)),heading:Math.PI/2+Math.PI*smooth(cycle-12),x:end};
  if(cycle<17){
    const u=(cycle-13)/4;
    return {...base,phase:"walk",x:end-(end-start)*smooth(u),walk:{distance:(end-start)*smooth(u),length:end-start},stride:Math.sin(u*6*Math.PI)*Math.sin(Math.PI*u)};
  }
  return base;
}
