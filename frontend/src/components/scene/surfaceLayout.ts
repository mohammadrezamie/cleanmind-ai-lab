/** Local presentation geometry in metres; never adds Python obstacles. */
export const supportHeight={coffee:.5775,dining:.7875,console:.465,counter:.8875,basin:.79,wardrobe:1.41,duvet:.5275} as const;
export type SurfaceItem={x:number;z:number;halfX:number;halfZ:number};
export function diningLayout(w:number,d:number){
  const s=Math.min(w,d);
  return {plateOffset:w*.30,plateRadius:s*.15,glassOffset:d*.25,glassRadius:s*.043,
    centerRadius:s*.13,plantRadius:s*.065};
}
export function lampLayout(w:number,d:number){
  const radius=Math.max(0,Math.min(.083,.25*d-.035-.012,.09*w-.012));
  return {x:.91*w,z:.75*d,radius,scale:radius/.083};
}
export function kitchenDecorLayout(w:number,d:number){
  return {jar:{x:w*.28,z:d*.495,halfX:.048,halfZ:.048},
    bowl:{x:w*.64,z:d*.495,halfX:.061,halfZ:.061},
    // Same bounds as the authored sink and cooktop plates.
    sink:{x:w*.5,z:d*.27,halfX:w*.34,halfZ:d*.145},
    cooktop:{x:w*.5,z:d*.72,halfX:w*.35,halfZ:d*.145}};
}
export function basinSoapLayout(w:number,d:number):SurfaceItem{
  return {x:w*.84,z:d*.125,halfX:w*.085,halfZ:d*.095};
}
export function insideSurface(item:SurfaceItem,w:number,d:number,margin=0){
  return item.x-item.halfX>=margin-1e-9&&item.x+item.halfX<=w-margin+1e-9&&
    item.z-item.halfZ>=margin-1e-9&&item.z+item.halfZ<=d-margin+1e-9;
}
export function separateSurface(a:SurfaceItem,b:SurfaceItem,margin=0){
  return Math.abs(a.x-b.x)>=a.halfX+b.halfX+margin-1e-9||
    Math.abs(a.z-b.z)>=a.halfZ+b.halfZ+margin-1e-9;
}
export const cabinetFace={wardrobeInset:.026,doorThickness:.012,handleOffset:.013,handleDepth:.014,consoleInset:.006} as const;
/** Reserve real face depth so inset door fronts stay visible rather than
 * being swallowed by the cabinet shell. Positive local Z points inward. */
export function cabinetShell(depth:number,inset:number){
  const front=inset+cabinetFace.doorThickness/2;
  return {depth:depth-front,center:front/2,front};
}
