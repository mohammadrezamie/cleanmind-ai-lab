import type { SimulationSnapshot } from "../../types";
import {petExpression} from "./actorPosture";
import type {WalkProgress} from "./groundedGait";
import {readerReservation} from "./seatRise";

export type PetMotion={
  x:number; z:number; heading:number; stride:number; crouch:number; tail:number;
  phase:"rest"|"walk"|"turn"; expression:ReturnType<typeof petExpression>;
  walk?:WalkProgress;
};
const smooth=(u:number)=>{const t=Math.max(0,Math.min(1,u));return t*t*(3-2*t);};

/** Local decorative route. Entire segment clearance is checked against the
 * actual Python rectangles. No robot collision/sensing is implied. */
export function petMotion(snapshot:SimulationSnapshot,reduced:boolean):PetMotion|null{
  const w=snapshot.world,sofa=w.obstacles.find(o=>o.id==="living-sofa");
  if(!sofa)return null;
  const center=sofa.x+sofa.width*.5,z=sofa.y+sofa.height+.62;
  const span=Math.min(.48,sofa.width*.24);
  let left=center-span,right=center+span;
  const margin=.43;
  // Reserve the entire reader activity area, not its instantaneous pose.
  // This keeps pet route endpoints independent of animation time and avoids
  // a teleport or change of stride when the reader starts standing up.
  const reservation=snapshot.room_layout==="iranian-home"?readerReservation(w):null;
  if(reservation){
    const dz=Math.max(reservation.z-z,0,z-reservation.z-reservation.depth);
    if(dz<margin){
      const padding=Math.sqrt(margin*margin-dz*dz);
      const west=Math.min(right,reservation.x-padding);
      const east=Math.max(left,reservation.x+reservation.width+padding);
      if(west-left>=right-east)right=west;else left=east;
      if(right-left<.15)return null;
    }
  }
  const length=right-left;
  if(left<margin||right>w.width_m-margin||z<margin||z>w.height_m-margin)return null;
  const gap=(x:number,y:number,width:number,height:number)=>
    Math.hypot(Math.max(x-right,0,left-x-width),Math.max(y-z,0,z-y-height));
  if(w.obstacles.some(o=>gap(o.x,o.y,o.width,o.height)<margin-1e-8)||gap(w.dock.x,w.dock.y,0,0)<.62)return null;
  const t=reduced?0:snapshot.simulation_time_s;
  const cycle=reduced?0:((t+snapshot.seed%3)%12+12)%12;
  let x=left,heading=Math.PI/2,stride=0,crouch=0,phase:PetMotion["phase"]="rest";
  let walk:WalkProgress|undefined;
  if(cycle<1){
    crouch=1-smooth(cycle);
  }else if(cycle<5){
    const u=(cycle-1)/4;
    x=left+length*smooth(u);
    walk={distance:x-left,length};
    stride=Math.sin(u*8*Math.PI)*Math.sin(Math.PI*u);
    phase="walk";
  }else if(cycle<6){
    x=right;heading=Math.PI/2+Math.PI*smooth(cycle-5);phase="turn";
    crouch=smooth(cycle-5);
  }else if(cycle<7){
    x=right;heading=3*Math.PI/2;crouch=1-smooth(cycle-6);
  }else if(cycle<11){
    const u=(cycle-7)/4;
    x=right-length*smooth(u);heading=3*Math.PI/2;
    walk={distance:right-x,length};
    stride=Math.sin(u*8*Math.PI)*Math.sin(Math.PI*u);phase="walk";
  }else{
    heading=3*Math.PI/2+Math.PI*smooth(cycle-11);
    crouch=smooth(cycle-11);phase="turn";
  }
  return {x,z,heading,stride,crouch,phase,walk,expression:petExpression(t,snapshot.seed,crouch,reduced),tail:reduced?0:Math.sin(t*2.7)*(.10+.14*(1-crouch))};
}
