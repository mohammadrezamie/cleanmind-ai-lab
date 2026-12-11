import {gaitGeometry as g} from "./groundedGait";
import type {Point3} from "./householdInteraction";
export type TurnProgress={angle:number;progress:number};

/** Alternating angular anchors around a stationary authored root. A support
 * shoe's position and heading are fixed in the world during each interval.
 * This is geometric posing, not physical balance or friction. */
export function turnFoot(turn:TurnProgress,side:number){
  const progress=Math.max(0,Math.min(1,turn.progress)),angle=turn.angle;
  const count=2*Math.max(1,Math.ceil(Math.abs(angle)/(Math.PI/3)));
  const q=progress*count,index=Math.min(count-1,Math.floor(q)),u=q-index;
  const anchor=(i:number)=>i<=0?0:i>=count-1?1:(i+.5)/count;
  const swing=progress>0&&progress<1&&side===(index%2===0?1:-1);
  const blend=u*u*(3-2*u);
  const planted=progress===0||progress===1?progress:swing?anchor(index-1)+(anchor(index+1)-anchor(index-1))*blend:anchor(index);
  // Canonical neutral yaw for either signed turn direction (avoid -0).
  const yaw=planted===progress?0:angle*(planted-progress);
  const lift=swing?.035*Math.sin(Math.PI*u)**2:0;
  const lateral=side*.096;
  const ankle:Point3=[lateral*Math.cos(yaw),g.ankleHeight+lift,-lateral*Math.sin(yaw)];
  const shoe:Point3=[ankle[0]+.045*Math.sin(yaw),ankle[1]-g.shoeOffset,ankle[2]+.045*Math.cos(yaw)];
  return {ankle,shoe,yaw,lift,support:!swing};
}
export function turningLeg(turn:TurnProgress,side:number){
  const foot=turnFoot(turn,side);
  const hip:Point3=[side*.096,g.hipHeight,0],ankle=foot.ankle;
  const delta=ankle.map((v,i)=>v-hip[i]),distance=Math.hypot(...delta);
  const axis=delta.map(v=>v/distance);
  // Project local forward onto the plane perpendicular to the hip-ankle axis.
  const forward=[-axis[0]*axis[2],-axis[1]*axis[2],1-axis[2]*axis[2]];
  const length=Math.hypot(...forward);
  const bend=Math.sqrt(Math.max(0,g.thigh*g.thigh-distance*distance/4));
  const knee=hip.map((v,i)=>v+delta[i]/2+forward[i]/length*bend) as Point3;
  return {hip,knee,...foot};
}
