import {test,expect} from "@playwright/test";
import {OrthographicCamera,Vector3} from "three";
import {familyLightRig} from "../src/components/scene/homeLightRig";

test("family home shadow volume contains the entire authored floor and furniture bounds",()=>{
  for(const evening of [false,true]){
    const rig=familyLightRig(12,9,evening);
    const camera=new OrthographicCamera(-rig.horizontal,rig.horizontal,rig.vertical,-rig.vertical,.5,40);
    camera.position.set(6+rig.offset[0],rig.offset[1],4.5+rig.offset[2]);
    camera.lookAt(6,0,4.5);
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true);
    for(const x of [-.14,12.14])for(const z of [-.14,9.14])for(const y of [-.18,1.65]){
      const p=new Vector3(x,y,z).project(camera);
      expect(Math.abs(p.x)).toBeLessThan(1);
      expect(Math.abs(p.y)).toBeLessThan(1);
      expect(Math.abs(p.z)).toBeLessThan(1);
    }
    expect(rig.horizontal).toBeLessThan(9.5);
    expect(rig.vertical).toBeLessThan(9.5);
  }
});
