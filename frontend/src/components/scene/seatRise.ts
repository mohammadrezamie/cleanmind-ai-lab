import type {SimulationSnapshot} from "../../types";
import type {Point3} from "./householdInteraction";
import {gaitGeometry as g} from "./groundedGait";
const smooth=(t:number)=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u);};
export type SeatRise={x:number;z:number;hipHeight:number;ankleForward:number;lean:number;weight:number;phase:"seated"|"rising"|"standing"|"sitting"};
/** Authored reader transition on the sofa, only where the existing Python
 * furniture leaves adequate space. No new obstacles or physics. */
export function readerSeatRise(world:SimulationSnapshot["world"],time:number):SeatRise|null{
  const sofa=world.obstacles.find(o=>o.id==="living-sofa");
  if(!sofa)return null;
  const x=sofa.x+sofa.width*.75,seatZ=sofa.y+sofa.height*.72;
  const forward=Math.max(.38,sofa.height*.28+.28);
  const standingZ=seatZ+forward;
  if(forward>.58||x-.30<0||x+.30>world.width_m||standingZ+.30>world.height_m)return null;
  const gap=(px:number,pz:number,o:typeof sofa)=>Math.hypot(Math.max(o.x-px,0,px-o.x-o.width),Math.max(o.y-pz,0,pz-o.y-o.height));
  if(world.obstacles.some(o=>gap(x,standingZ,o)<.27-1e-8))return null;
  if(Math.hypot(x-world.dock.x,standingZ-world.dock.y)<.60)return null;
  for(const side of [-1,1])if(world.obstacles.some(o=>gap(x+side*.096,standingZ+.045,o)<Math.hypot(.07,.10)-1e-8))return null;
  // Check the entire root path against everything except its supporting sofa.
  if(world.obstacles.some(o=>o.id!==sofa.id&&Math.hypot(Math.max(o.x-x,0,x-o.x-o.width),Math.max(o.y-standingZ,0,seatZ-o.y-o.height))<.27-1e-8))return null;
  const t=((time%16)+16)%16;
  const weight=t<10.5?0:t<12?smooth((t-10.5)/1.5):t<14?1:t<15.5?1-smooth((t-14)/1.5):0;
  const phase=t<10.5||t>=15.5?"seated":t<12?"rising":t<14?"standing":"sitting";
  return {x,z:seatZ+forward*weight,hipHeight:.4725+(g.hipHeight-.4725)*weight,
    ankleForward:forward*(1-weight),lean:.26*Math.sin(Math.PI*weight),weight,phase};
}
export function seatedRiseLeg(p:SeatRise,side:number){
  const hip:Point3=[side*.096,p.hipHeight,0],ankle:Point3=[side*.096,g.ankleHeight,p.ankleForward];
  const dy=ankle[1]-hip[1],dz=ankle[2]-hip[2],distance=Math.hypot(dy,dz);
  const bend=Math.sqrt(Math.max(0,g.thigh*g.thigh-distance*distance/4));
  const knee:Point3=[hip[0],hip[1]+dy/2+dz/distance*bend,hip[2]+dz/2-dy/distance*bend];
  const shoe:Point3=[ankle[0],g.shoeHeight/2,ankle[2]+.045];
  return {hip,knee,ankle,shoe};
}

/** Conservative authored activity reservation across the entire rise cycle.
 * Not a measured actor obstacle, and never sent to the Python world. */
export function readerReservation(world:SimulationSnapshot["world"]){
  const seated=readerSeatRise(world,0),standing=readerSeatRise(world,12);
  if(!seated||!standing)return null;
  return {x:seated.x-.35,z:seated.z-.20,width:.70,depth:standing.z+.40-(seated.z-.20)};
}
