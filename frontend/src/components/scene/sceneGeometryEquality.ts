import type {SimulationSnapshot} from "../../types";
import {doorThresholds} from "./doorThresholds";
type World=SimulationSnapshot["world"];
type Obstacle=World["obstacles"][number];
type FurnitureProps={obstacle:Obstacle;tvActive?:boolean;tvTime?:number};

/** JSON snapshots recreate object identities on each Python step. Compare
 * the actual fields used by these presentation components instead. */
export function sameObstacle(a:Obstacle,b:Obstacle){
  return a.id===b.id&&a.x===b.x&&a.y===b.y&&a.width===b.width&&a.height===b.height;
}
export function sameFurniture(a:FurnitureProps,b:FurnitureProps){
  if(!sameObstacle(a.obstacle,b.obstacle))return false;
  const id=a.obstacle.id;
  if(id==="tv-console"||id==="coffee-table"){
    if(Boolean(a.tvActive)!==Boolean(b.tvActive))return false;
    if(id==="tv-console"&&a.tvActive&&(a.tvTime??0)!==(b.tvTime??0))return false;
  }
  return true;
}
export function sameArchitecture(a:World,b:World){
  return a.width_m===b.width_m&&a.height_m===b.height_m
    &&JSON.stringify(a.floor_outline)===JSON.stringify(b.floor_outline)
    &&JSON.stringify(a.zones)===JSON.stringify(b.zones)
    // The architecture consumes the derived floor transitions, not every
    // furniture rectangle. A blocker that changes a threshold still invalidates it.
    &&JSON.stringify(doorThresholds(a))===JSON.stringify(doorThresholds(b));
}
export function sameAtmosphere(a:World,b:World){
  return sameArchitecture(a,b)&&a.obstacles.length===b.obstacles.length
    &&a.obstacles.every((o,i)=>sameObstacle(o,b.obstacles[i]));
}
