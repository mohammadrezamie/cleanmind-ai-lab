import type { SimulationSnapshot } from "../../types";
import type { KitchenActivity } from "./kitchenActivity";

type Point=[number,number];
type Leg={from:Point;to:Point;heading:number;endHeading:number;duration:number;phase:"turn"|"walk"|"rest"|"prepare";weightFrom:number;weightTo:number};
const smooth=(t:number)=>{const u=Math.max(0,Math.min(1,t));return u*u*(3-2*u);};
const angleDelta=(a:number,b:number)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const distance=(a:Point,b:Point)=>Math.hypot(b[0]-a[0],b[1]-a[1]);

/** Authored ambient itinerary through actual apartment openings, not AI
 * navigation. Reject the entire itinerary when its geometry is invalid. */
export function roomToRoomRoute(snapshot:SimulationSnapshot,start:Point):{legs:Leg[];duration:number}|null{
  if(snapshot.room_layout!=="apartment"&&snapshot.room_layout!=="iranian-apartment")return null;
  const w=snapshot.world,kitchen=w.zones?.find(z=>z.room_id==="kitchen"),hall=w.zones?.find(z=>z.room_id==="hallway"),living=w.zones?.find(z=>z.room_id==="living");
  const wall=(id:string)=>w.obstacles.find(o=>o.id===id);
  const a=wall("wall-partition-west-1"),b=wall("wall-partition-west-2"),c=wall("wall-partition-west-3");
  if(!kitchen||!hall||!living||!a||!b||!c)return null;
  const kDoor=(b.y+b.height+c.y)/2,lDoor=b.y-.32;
  if(lDoor<a.y+a.height+.30)return null;
  const corridor=hall.x+hall.width/2,kEdge=kitchen.x+kitchen.width-.65,lEdge=living.x+living.width-.35;
  const outward:Point[]=[start,[kEdge,start[1]],[kEdge,kDoor],[corridor,kDoor],[corridor,lDoor],[lEdge,lDoor],[lEdge,Math.min(living.y+living.height-.50,lDoor+.82)]];
  const margin=.30;
  const clear=(p:Point,q:Point)=>{
    if(Math.abs(p[0]-q[0])>1e-8&&Math.abs(p[1]-q[1])>1e-8)return false;
    const minX=Math.min(p[0],q[0]),maxX=Math.max(p[0],q[0]),minZ=Math.min(p[1],q[1]),maxZ=Math.max(p[1],q[1]);
    if(minX<margin||maxX>w.width_m-margin||minZ<margin||maxZ>w.height_m-margin)return false;
    const gap=(x:number,z:number,width:number,depth:number)=>Math.hypot(Math.max(x-maxX,0,minX-x-width),Math.max(z-maxZ,0,minZ-z-depth));
    return !w.obstacles.some(o=>gap(o.x,o.y,o.width,o.height)<margin-1e-8)&&gap(w.dock.x,w.dock.y,0,0)>=.60;
  };
  if(outward.slice(1).some((p,i)=>!clear(outward[i],p)))return null;
  const legs:Leg[]=[];
  let position=start,heading=-Math.PI/2;
  const add=(to:Point,endHeading:number,duration:number,phase:Leg["phase"],weightFrom=0,weightTo=0)=>{
    legs.push({from:position,to,heading,endHeading,duration,phase,weightFrom,weightTo});
    position=to;heading=endHeading;
  };
  const turn=(target:number)=>{
    const delta=angleDelta(heading,target);
    if(Math.abs(delta)>1e-8)add(position,heading+delta,Math.max(.7,Math.abs(delta)/Math.PI*1.5),"turn");
  };
  const walk=(to:Point)=>{
    const d=distance(position,to);
    if(d<1e-8)return;
    turn(Math.atan2(to[0]-position[0],to[1]-position[1]));
    add(to,heading,Math.max(.8,d*2.7),"walk");
  };
  add(position,heading,2.4,"prepare",1,1);
  add(position,heading,.6,"prepare",1,0);
  outward.slice(1).forEach(walk);
  add(position,heading,3,"rest");
  outward.slice(0,-1).reverse().forEach(walk);
  turn(-Math.PI/2);
  add(position,heading,.6,"prepare",0,1);
  return {legs,duration:legs.reduce((sum,l)=>sum+l.duration,0)};
}
export function roomToRoomPose(route:NonNullable<ReturnType<typeof roomToRoomRoute>>,elapsed:number,time:number):KitchenActivity{
  let local=Math.max(0,Math.min(route.duration,elapsed));
  for(let i=0;i<route.legs.length;i++){
    const leg=route.legs[i];
    if(local>leg.duration&&i<route.legs.length-1){local-=leg.duration;continue;}
    const u=Math.min(1,local/leg.duration),v=smooth(u);
    const d=distance(leg.from,leg.to);
    return {x:leg.from[0]+(leg.to[0]-leg.from[0])*v,z:leg.from[1]+(leg.to[1]-leg.from[1])*v,
      heading:leg.heading+(leg.endHeading-leg.heading)*v,
      stride:leg.phase==="walk"?Math.sin(v*d*2*Math.PI/.55)*Math.sin(Math.PI*u):0,
      walk:leg.phase==="walk"?{distance:v*d,length:d}:undefined,
      turn:leg.phase==="turn"?{angle:leg.endHeading-leg.heading,progress:v}:undefined,
      turnAccent:leg.phase==="turn"?Math.sign(leg.endHeading-leg.heading)*Math.sin(Math.PI*u):undefined,
      preparationWeight:leg.weightFrom+(leg.weightTo-leg.weightFrom)*v,phase:leg.phase,time};
  }
  throw new Error("Empty decorative itinerary");
}
