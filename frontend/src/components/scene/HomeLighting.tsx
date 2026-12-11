import { useMemo } from "react";
import { Object3D } from "three";
import {familyLightRig} from "./homeLightRig";

/** Local presentation lighting, independent of the Python sensor/physics model.
 * Center the key and its orthographic shadow volume on the whole room. */
export function HomeLighting({width,depth,evening=false,family=false}:{width:number;depth:number;evening?:boolean;family?:boolean}){
  const centerX=width/2,centerZ=depth/2;
  const target=useMemo(()=>{
    const object=new Object3D();
    object.position.set(centerX,0,centerZ);
    return object;
  },[centerX,centerZ]);
  // The full floor diagonal plus margin for furniture and oblique projection.
  const extent=Math.hypot(width,depth)/2+2;
  const rig=family?familyLightRig(width,depth,evening):null;
  const [dx,dy,dz]=rig?.offset??[-5,10,4];
  const horizontal=rig?.horizontal??extent,vertical=rig?.vertical??extent;
  return <>
    <primitive object={target}/>
    <hemisphereLight name="home-ambient-fill" args={evening?["#cbdcf9","#bb9977",1.08]:["#e8eff9","#8c7c69",.95]}/>
    <directionalLight name="home-daylight-key" target={target}
      position={[centerX+dx,dy,centerZ+dz]} color={evening?"#ffc995":"#fff1df"} intensity={rig?.key??(evening?1.35:1.95)}
      castShadow shadow-mapSize={[1024,1024]}
      shadow-camera-left={-horizontal} shadow-camera-right={horizontal}
      shadow-camera-top={vertical} shadow-camera-bottom={-vertical}
      shadow-camera-near={.5} shadow-camera-far={40}
      shadow-normalBias={.025} shadow-bias={-.0001}/>
    <directionalLight name="home-cool-fill" target={target} position={[centerX+5,4,centerZ-4]}
      color={evening?"#a8c9fa":"#d4e4f9"} intensity={rig?.fill??(evening?.85:.65)}/>
  </>;
}
