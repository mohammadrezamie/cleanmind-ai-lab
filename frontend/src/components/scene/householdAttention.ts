import type {SimulationSnapshot} from "../../types";
type World=SimulationSnapshot["world"];
type Anchor={x:number;z:number;heading:number};
const smooth=(v:number)=>{const u=Math.max(0,Math.min(1,v));return u*u*(3-2*u);};

/** A 2D segment test against structural rectangles only. This is a staged
 * presentation gaze rule, not person perception, visibility physics or AI. */
function blocked(world:World,from:Anchor,to:Anchor){
  const dx=to.x-from.x,dz=to.z-from.z;
  return world.obstacles.some(o=>{
    if(!o.id.startsWith("wall-partition")&&!o.id.startsWith("outside-floor"))return false;
    let lo=0,hi=1;
    for(const [p,v,min,max] of [[from.x,dx,o.x,o.x+o.width],[from.z,dz,o.y,o.y+o.height]]){
      if(Math.abs(v)<1e-9){if(p<min||p>max)return false;continue;}
      const a=(min-p)/v,b=(max-p)/v;
      lo=Math.max(lo,Math.min(a,b));hi=Math.min(hi,Math.max(a,b));
      if(lo>hi)return false;
    }
    return true;
  });
}

/** Nearby, forward-facing actors briefly turn toward each other. Range and
 * angular weights taper to zero, and partition walls suppress the cue. */
export function attentionYaw(world:World,from:Anchor,to:Anchor|null,reduced:boolean){
  if(reduced||!to)return 0;
  const dx=to.x-from.x,dz=to.z-from.z,distance=Math.hypot(dx,dz);
  if(distance<.25||distance>=3.2||blocked(world,from,to))return 0;
  const error=Math.atan2(Math.sin(Math.atan2(dx,dz)-from.heading),Math.cos(Math.atan2(dx,dz)-from.heading));
  const weight=smooth((3.2-distance)/1.4)*smooth((1.65-Math.abs(error))/.65)*smooth((distance-.25)/.35);
  return Math.max(-.38,Math.min(.38,error))*weight;
}
