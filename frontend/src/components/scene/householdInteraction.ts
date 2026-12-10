/** Deterministic decorative interaction poses. All activity time is derived
 * from the Python snapshot, never from a separate animation timer. */
export type Point3=[number,number,number];
export type SeatedActivity="tv"|"laptop"|"reading";
const smooth=(x:number)=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u);};
const pulse=(t:number,start:number,end:number)=>smooth((t-start)/.45)*smooth((end-t)/.45);
export function seatedInteraction(activity:SeatedActivity,time:number,side:number){
  const cycle=((time%16)+16)%16;
  const active=activity==="tv"?pulse(cycle,3,5.4):activity==="reading"?pulse(cycle,7,9):1-pulse(cycle,10,14);
  const target:Point3=activity==="tv"
    ?[side*.105,.19+.11*active,.22+.10*active]
    :activity==="laptop"
      ?[side*.09,.235+(.014*Math.sin(time*9+side*2)+.014)*active,.23+.025*Math.sin(time*5+side)*active]
      :[side*.09,.225+.09*active*(side>0?1:0),.24];
  return {target,active,pageAngle:activity==="reading"?active*Math.PI*.85:0};
}
export function televisionScene(time:number){
  const cycle=((time%16)+16)%16;
  return {channel:cycle>=4.2&&cycle<12?1:0,brightness:.65+.12*Math.sin(time*.8)};
}
export type ArmPose={shoulder:Point3;elbow:Point3;hand:Point3};
const add=(a:Point3,b:Point3):Point3=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
const sub=(a:Point3,b:Point3):Point3=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]];
const scale=(a:Point3,s:number):Point3=>[a[0]*s,a[1]*s,a[2]*s];
const norm=(a:Point3)=>Math.hypot(...a);
const dot=(a:Point3,b:Point3)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const armLengths={upper:.27,lower:.25};
/** Two-link geometric reach, with elbow bent outward/down. Clamp only
 * unreachable requests; this is not physical hand contact or dynamics. */
export function solveArm(shoulder:Point3,target:Point3,side:number):ArmPose{
  const {upper,lower}=armLengths;
  const delta=sub(target,shoulder),raw=norm(delta);
  const axis=raw>1e-8?scale(delta,1/raw):[0,-1,0] as Point3;
  const d=Math.max(Math.abs(upper-lower)+.001,Math.min(upper+lower-.001,raw));
  const hand=add(shoulder,scale(axis,d));
  const along=(upper*upper-lower*lower+d*d)/(2*d);
  const bend:Point3=[side*.5,-1,-.15];
  let perpendicular=sub(bend,scale(axis,dot(bend,axis)));
  if(norm(perpendicular)<1e-8)perpendicular=sub([0,0,1],scale(axis,axis[2]));
  const elbow=add(add(shoulder,scale(axis,along)),scale(perpendicular,Math.sqrt(Math.max(0,upper*upper-along*along))/norm(perpendicular)));
  return {shoulder,elbow,hand};
}
export function kitchenHandTarget(weight:number,stride:number,time:number,side:number):Point3{
  const rest:Point3=[side*.19,.77,.10-side*stride*.12];
  const prep:Point3=[side*.065,.955+(side>0?.025*(1+Math.sin(time*5)):0),.39];
  return add(scale(rest,1-weight),scale(prep,weight));
}
