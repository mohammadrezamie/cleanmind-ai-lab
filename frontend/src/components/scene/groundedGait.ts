/** Decorative sagittal-plane leg pose. This is not a physics/contact solver. */
export const gaitGeometry={hipHeight:.82,thigh:.40,shin:.40,ankleHeight:.08,shoeHeight:.085,shoeOffset:.0375} as const;
export type LegPose={hip:number;knee:number;ankle:number;lift:number;forward:number};
export type WalkProgress={distance:number;length:number};

function solveLeg(forward:number,lift:number):LegPose{
  const {hipHeight,thigh,shin,ankleHeight}=gaitGeometry;
  const down=hipHeight-ankleHeight-lift;
  const d=Math.hypot(down,forward);
  const acos=(v:number)=>Math.acos(Math.max(-1,Math.min(1,v)));
  const hip=-Math.atan2(forward,down)-acos((thigh*thigh+d*d-shin*shin)/(2*thigh*d));
  const knee=Math.PI-acos((thigh*thigh+shin*shin-d*d)/(2*thigh*shin));
  return {hip,knee,ankle:-hip-knee,lift,forward};
}

/** Retain the original bounded pose for non-itinerary uses. */
export function groundedLeg(stride:number,side:number):LegPose{
  const s=Math.max(-1,Math.min(1,stride))*side;
  return solveLeg(s*.13,Math.max(0,s)*.055);
}

/** Alternating planted anchors on a straight segment. Each support ankle
 * remains at its world-space forward coordinate as the root advances.
 * Both feet meet the neutral pose at the segment endpoints. Turns remain
 * decorative in-place poses; no physical balance/contact solver is implied. */
export function walkFootTarget(walk:WalkProgress,side:number):{forward:number;lift:number;support:boolean}{
  const length=walk.length;
  if(!Number.isFinite(length)||length<=1e-8||!Number.isFinite(walk.distance))
    return {forward:0,lift:0,support:true};
  const distance=Math.max(0,Math.min(length,walk.distance));
  if(distance===0||distance===length)return {forward:0,lift:0,support:true};
  const count=Math.max(2,Math.ceil(length/.17)),step=length/count;
  const index=Math.min(count-1,Math.floor(distance/step)),u=(distance-index*step)/step;
  const anchor=(i:number)=>i<=0?0:i>=count-1?length:(i+.5)*step;
  const swing=side===(index%2===0?1:-1);
  if(!swing)return {forward:anchor(index)-distance,lift:0,support:true};
  const blend=u*u*(3-2*u);
  const from=anchor(index-1),to=anchor(index+1);
  return {forward:from+(to-from)*blend-distance,lift:.055*Math.sin(Math.PI*u)**2,support:false};
}

export function activityLeg(stride:number,side:number,walk?:WalkProgress):LegPose{
  if(!walk)return groundedLeg(stride,side);
  const {forward,lift}=walkFootTarget(walk,side);
  return solveLeg(forward,lift);
}
