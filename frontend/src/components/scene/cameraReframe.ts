import {Spherical,Vector3} from "three";

/** Interpolate around the room center rather than through it. This is purely
 * presentation camera motion; no Python or wall-clock simulation data. */
export function cameraReframe(from:Vector3,to:Vector3,center:Vector3,progress:number){
  const u=Math.max(0,Math.min(1,progress)),t=u*u*(3-2*u);
  if(u===0)return from.clone();
  if(u===1)return to.clone();
  const a=new Spherical().setFromVector3(from.clone().sub(center));
  const b=new Spherical().setFromVector3(to.clone().sub(center));
  const turn=Math.atan2(Math.sin(b.theta-a.theta),Math.cos(b.theta-a.theta));
  return new Vector3().setFromSpherical(new Spherical(
    a.radius+(b.radius-a.radius)*t,a.phi+(b.phi-a.phi)*t,a.theta+turn*t
  )).add(center);
}
