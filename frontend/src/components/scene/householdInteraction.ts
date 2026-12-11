/** Deterministic decorative interaction poses. All activity time is derived
 * from the Python snapshot, never from a separate animation timer. */
export type Point3=[number,number,number];
export type SeatedActivity="tv"|"laptop"|"reading";
const smooth=(x:number)=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u);};
const pulse=(t:number,start:number,end:number)=>smooth((t-start)/.45)*smooth((end-t)/.45);
export const bookGeometry={position:[0,.175,.245] as Point3,tilt:-.18,pageLift:.016,leftAngle:-.12,leftCenter:-.08} as const;
export const bookGripLocal={left:[-.045,.033,-.045] as Point3,right:[.115,.034,.045] as Point3};
const rotateZ=(p:Point3,a:number):Point3=>[p[0]*Math.cos(a)-p[1]*Math.sin(a),p[0]*Math.sin(a)+p[1]*Math.cos(a),p[2]];
/** Hand-centre anchor offset from each actual book leaf. The right anchor
 * follows the moving page; this is authored geometric proximity, not contact physics. */
export function bookHandTarget(pageAngle:number,side:number):Point3{
  const g=bookGeometry;
  const p=rotateZ(side<0?bookGripLocal.left:bookGripLocal.right,side<0?g.leftAngle:pageAngle);
  if(side<0)p[0]+=g.leftCenter;else p[1]+=g.pageLift;
  return [g.position[0]+p[0],g.position[1]+p[1]*Math.cos(g.tilt)-p[2]*Math.sin(g.tilt),
    g.position[2]+p[1]*Math.sin(g.tilt)+p[2]*Math.cos(g.tilt)];
}
export const laptopGeometry={position:[0,.18,.23] as Point3,keyboardY:.017,keyDepth:.020} as const;
export function laptopHandTarget(time:number,side:number,active:number):Point3{
  const g=laptopGeometry;
  const typing:Point3=[side*.09,g.position[1]+g.keyboardY+.033+.018*(1+Math.sin(time*9+side*2))/2,g.position[2]-.015+.025*Math.sin(time*5+side)];
  const rest:Point3=[side*.20,.17,.13];
  return typing.map((v,i)=>rest[i]+(v-rest[i])*active) as Point3;
}
export function seatedInteraction(activity:SeatedActivity,time:number,side:number){
  const cycle=((time%16)+16)%16;
  const active=activity==="tv"?pulse(cycle,3,5.4):activity==="reading"?pulse(cycle,7,9):1-pulse(cycle,10,14);
  const pageAngle=activity==="reading"?active*Math.PI*.85:0;
  const target:Point3=activity==="tv"
    ?[side*.105,.19+.11*active,.22+.10*active]
    :activity==="laptop"?laptopHandTarget(time,side,active):bookHandTarget(pageAngle,side);
  return {target,active,pageAngle};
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
