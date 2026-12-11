import {test,expect} from "@playwright/test";
import type {SimulationSnapshot} from "../src/types";
import {insideSurface,separateSurface,diningLayout,lampLayout,kitchenDecorLayout,basinSoapLayout,cabinetFace,cabinetShell} from "../src/components/scene/surfaceLayout";

for(const room_layout of ["iranian-home","apartment","iranian-apartment"]){
  test("interior surface envelopes respect actual "+room_layout+" furniture",async({request})=>{
    const response=await request.post("/api/sessions",{data:{room_layout,seed:7}});
    expect(response.status()).toBe(201);
    const {snapshot,session_id}=await response.json() as {snapshot:SimulationSnapshot;session_id:string};
    try{
      const obstacles=snapshot.world.obstacles;
      for(const o of obstacles){
        const w=o.width,d=o.height;
        if(o.id==="dining-table"){
          const p=diningLayout(w,d);
          const center={x:w/2,z:d/2,halfX:p.centerRadius,halfZ:p.centerRadius};
          expect(insideSurface(center,w,d,.01)).toBe(true);
          for(const side of [-1,1]){
            const plate={x:w/2+side*p.plateOffset,z:d/2,halfX:p.plateRadius,halfZ:p.plateRadius};
            const glass={x:plate.x,z:d/2+p.glassOffset,halfX:p.glassRadius,halfZ:p.glassRadius};
            for(const item of [plate,glass]){
              expect(insideSurface(item,w,d,.01)).toBe(true);
              expect(separateSurface(item,center,.01)).toBe(true);
            }
            expect(separateSurface(plate,glass,.01)).toBe(true);
          }
        }
        if(o.id==="tv-console"){
          const p=lampLayout(w,d);
          expect(p.scale).toBeGreaterThan(0);
          expect(insideSurface({x:p.x,z:p.z,halfX:p.radius,halfZ:p.radius},w,d,.01)).toBe(true);
          expect(p.z-p.radius-(d/2+.035)).toBeGreaterThanOrEqual(.012-1e-8);
          expect(cabinetFace.consoleInset-cabinetFace.doorThickness/2).toBeGreaterThanOrEqual(0);
          const shell=cabinetShell(d,cabinetFace.consoleInset);
          expect(shell.center-shell.depth/2).toBeCloseTo(-d/2+cabinetFace.consoleInset+cabinetFace.doorThickness/2,10);
          expect(shell.center+shell.depth/2).toBeCloseTo(d/2,10);
        }
        if(o.id==="kitchen-counter"){
          const p=kitchenDecorLayout(w,d);
          for(const item of [p.jar,p.bowl]){
            expect(insideSurface(item,w,d,.01)).toBe(true);
            expect(separateSurface(item,p.sink,.01)).toBe(true);
            expect(separateSurface(item,p.cooktop,.01)).toBe(true);
          }
          expect(separateSurface(p.jar,p.bowl,.01)).toBe(true);
        }
        if(o.id.endsWith("-basin")){
          const soap=basinSoapLayout(w,d);
          expect(insideSurface(soap,w,d,.005)).toBe(true);
          expect(separateSurface(soap,{x:w/2,z:d*.58,halfX:w*.39,halfZ:d*.32},.005)).toBe(true);
        }
        if(o.id.startsWith("wardrobe-")){
          expect(cabinetFace.wardrobeInset-cabinetFace.handleOffset-cabinetFace.handleDepth/2).toBeGreaterThanOrEqual(.005);
          const shell=cabinetShell(d,cabinetFace.wardrobeInset);
          expect(shell.center-shell.depth/2).toBeCloseTo(-d/2+cabinetFace.wardrobeInset+cabinetFace.doorThickness/2,10);
          expect(shell.center+shell.depth/2).toBeCloseTo(d/2,10);
        }
      }
    }finally{await request.delete("/api/sessions/"+session_id);}
  });
}
