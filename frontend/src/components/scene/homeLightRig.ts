/** Shadow volume for the larger authored family home. The projected
 * bounds cover the whole conservative scene AABB; no change to sensing. */
export function familyLightRig(width:number,depth:number,evening:boolean){
  const offset:[number,number,number]=evening?[-5,9,5]:[-6,11,4];
  const n=Math.hypot(...offset),normal=offset.map(v=>v/n);
  const h=Math.hypot(normal[0],normal[2]);
  const right=[normal[2]/h,0,-normal[0]/h];
  const up=[normal[1]*right[2],normal[2]*right[0]-normal[0]*right[2],-normal[1]*right[0]];
  const corners=[-width/2-.14,width/2+.14].flatMap(x=>[-depth/2-.14,depth/2+.14].flatMap(z=>[-.18,1.65].map(y=>[x,y,z])));
  const project=(axis:number[])=>Math.max(...corners.map(p=>Math.abs(p.reduce((sum,v,i)=>sum+v*axis[i],0))));
  return {offset,horizontal:project(right)+.35,vertical:project(up)+.35,key:evening?1.30:1.88,fill:evening?.92:.72};
}
