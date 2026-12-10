import type {KitchenActivity} from "./kitchenActivity";
import {activityLeg} from "./groundedGait";

/** Small local rotations over authored motion. Feet and root remain unchanged.
 * No independent animation clock or physical balance solver. */
export function residentPosture(a:KitchenActivity){
  const left=activityLeg(a.stride,-1,a.walk).forward;
  const right=activityLeg(a.stride,1,a.walk).forward;
  const counter=Math.max(-1,Math.min(1,(right-left)/.26));
  const turn=a.turnAccent??0;
  return {pitch:.045*Math.abs(counter),yaw:-.075*counter+.10*turn,
    roll:.035*counter,headYaw:.14*turn+.025*counter,armStride:counter};
}

/** Bounded continuous expressions for the cat; no additional route or
 * sensing behavior. Reduced-motion mode supplies a constant rest pose. */
export function petExpression(time:number,seed:number,crouch:number,reduced:boolean){
  if(reduced)return {breath:1,headYaw:0,headPitch:0,eye:1,ear:0};
  const cycle=((time+seed%3)%12+12)%12;
  const attention=Math.sin(cycle*Math.PI/6);
  const blink=Math.max(.12,1-.88*Math.max(0,1-Math.abs(cycle-6.35)/.16));
  return {breath:1+.018*Math.sin(cycle*Math.PI),
    headYaw:.16*attention*(.35+.65*crouch),
    headPitch:.065*Math.sin(cycle*Math.PI/3)*crouch,
    eye:blink,ear:.12*Math.sin(cycle*Math.PI/2)};
}
