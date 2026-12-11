import type {WalkProgress} from "./groundedGait";
import type {Point3} from "./householdInteraction";

/** Four-beat authored foot contacts, not balance, friction or dynamics.
 * Local +Z is forward; a paw swings alone during each distance interval. */
export const petGeometry={upper:.082,lower:.082,hipHeight:.15,hipCrouch:.055,pawHeight:.022,pawLift:.026,side:.085,end:.13} as const;
export type PetFoot={forward:number;lift:number;support:boolean};
export const pawOrder=[[-1,-1],[-1,1],[1,-1],[1,1]] as const;
export function petFootTarget(walk:WalkProgress|undefined,side:number,end:number):PetFoot{
  const neutral={forward:0,lift:0,support:true};
  if(!walk||!Number.isFinite(walk.length)||walk.length<=1e-8||!Number.isFinite(walk.distance))return neutral;
  const length=walk.length,distance=Math.max(0,Math.min(length,walk.distance));
  if(distance===0||distance===length)return neutral;
  const count=4*Math.max(1,Math.ceil(length/.10)),step=length/count;
  const phase=pawOrder.findIndex(([s,e])=>s===side&&e===end);
  if(phase<0)return neutral;
  const q=distance/step;
  const start=phase+4*Math.floor((q-phase)/4);
  if(start<0)return {forward:-distance,lift:0,support:true};
  const from=start===phase?0:(start-1.5)*step;
  const to=start+4>=count?length:(start+2.5)*step;
  const u=Math.max(0,Math.min(1,q-start));
  if(q-start>=1)return {forward:to-distance,lift:0,support:true};
  const blend=u*u*(3-2*u);
  return {forward:from+(to-from)*blend-distance,lift:petGeometry.pawLift*Math.sin(Math.PI*u)**2,support:false};
}
export function petLeg(walk:WalkProgress|undefined,crouch:number,side:number,end:number){
  const foot=petFootTarget(walk,side,end),g=petGeometry;
  const hip:Point3=[side*g.side,g.hipHeight-g.hipCrouch*crouch,end*g.end];
  const paw:Point3=[hip[0],g.pawHeight+foot.lift,hip[2]+foot.forward];
  const dy=paw[1]-hip[1],dz=paw[2]-hip[2],distance=Math.hypot(dy,dz);
  const half=distance/2,bend=Math.sqrt(Math.max(0,g.upper*g.upper-half*half));
  const joint:Point3=[hip[0],hip[1]+dy/2+end*(-dz/distance)*bend,hip[2]+dz/2+end*(dy/distance)*bend];
  return {hip,joint,paw,foot};
}

/** Three connected tail segments with bounded upward/backward reach.
 * No segment independently floats or swings outside the local envelope. */
export function petTail(crouch:number,wag:number):Point3[]{
  const points:Point3[]=[[0,.19-.065*crouch,-.19]];
  for(let i=0;i<3;i++){
    const length=[.073,.066,.059][i];
    const elevation=.70+.21*i-.24*crouch;
    const yaw=wag*(.7+.35*i);
    const previous=points[i];
    points.push([previous[0]+length*Math.cos(elevation)*Math.sin(yaw),
      previous[1]+length*Math.sin(elevation),
      previous[2]-length*Math.cos(elevation)*Math.cos(yaw)]);
  }
  return points;
}
