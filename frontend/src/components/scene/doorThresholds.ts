import type {SimulationSnapshot} from "../../types";
type World=SimulationSnapshot["world"];
export type Threshold={id:string;x:number;z:number;width:number;depth:number};
/** Derive flat transitions only between consecutive numbered partition
 * segments on the same axis. Do not infer openings from arbitrary gaps. */
export function doorThresholds(world:World):Threshold[]{
  const result:Threshold[]=[];
  for(const side of ["west","east"]){
    const walls=world.obstacles.filter(o=>new RegExp("^wall-partition-"+side+"-[0-9]+$").test(o.id)).sort((a,b)=>a.y-b.y);
    for(let i=1;i<walls.length;i++){
      const a=walls[i-1],b=walls[i],z=a.y+a.height,depth=b.y-z;
      if(Math.abs(a.x-b.x)>1e-8||Math.abs(a.width-b.width)>1e-8||depth<.6||depth>1.8)continue;
      if(world.obstacles.some(o=>o.id!=="moving-cart"&&o.x<a.x+a.width-1e-8&&o.x+o.width>a.x+1e-8&&o.y<z+depth-1e-8&&o.y+o.height>z+1e-8))continue;
      result.push({id:side+"-"+i,x:a.x,z,width:a.width,depth});
    }
  }
  return result;
}
