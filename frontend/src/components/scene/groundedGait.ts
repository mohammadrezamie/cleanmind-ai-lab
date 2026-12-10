/** Decorative sagittal-plane leg pose. This is not a physics/contact solver. */
export const gaitGeometry={hipHeight:.82,thigh:.40,shin:.40,ankleHeight:.08,shoeHeight:.085,shoeOffset:.0375} as const;
export type LegPose={hip:number;knee:number;ankle:number;lift:number;forward:number};

/** Solve a two-link leg to a reachable ankle target. One foot lifts during
 * each half of the existing deterministic stride, while its counterpart
 * stays at the floor plane. No wall-clock state or robot data is changed. */
export function groundedLeg(stride:number,side:number):LegPose{
  const {hipHeight,thigh,shin,ankleHeight}=gaitGeometry;
  const s=Math.max(-1,Math.min(1,stride))*side;
  const forward=s*.13,lift=Math.max(0,s)*.055;
  const down=hipHeight-ankleHeight-lift;
  const d=Math.hypot(down,forward);
  const acos=(v:number)=>Math.acos(Math.max(-1,Math.min(1,v)));
  const hip=-Math.atan2(forward,down)-acos((thigh*thigh+d*d-shin*shin)/(2*thigh*d));
  const knee=Math.PI-acos((thigh*thigh+shin*shin-d*d)/(2*thigh*shin));
  return {hip,knee,ankle:-hip-knee,lift,forward};
}
