import { useMemo } from "react";
import { Object3D } from "three";

/** Local presentation lighting, independent of the Python sensor/physics model.
 * Center the key and its orthographic shadow volume on the whole room. */
export function HomeLighting({width,depth,evening=false}:{width:number;depth:number;evening?:boolean}){
  const centerX=width/2,centerZ=depth/2;
  const target=useMemo(()=>{
    const object=new Object3D();
    object.position.set(centerX,0,centerZ);
    return object;
  },[centerX,centerZ]);
  // The full floor diagonal plus margin for furniture and oblique projection.
  const extent=Math.hypot(width,depth)/2+2;
  return <>
    <primitive object={target}/>
    <hemisphereLight name="home-ambient-fill" args={evening?["#cbdcf9","#bb9977",1.08]:["#e8eff9","#8c7c69",.95]}/>
    <directionalLight name="home-daylight-key" target={target}
      position={[centerX-5,10,centerZ+4]} color={evening?"#ffc995":"#fff1df"} intensity={evening?1.35:1.95}
      castShadow shadow-mapSize={[1024,1024]}
      shadow-camera-left={-extent} shadow-camera-right={extent}
      shadow-camera-top={extent} shadow-camera-bottom={-extent}
      shadow-camera-near={.5} shadow-camera-far={40}
      shadow-normalBias={.025} shadow-bias={-.0001}/>
    <directionalLight name="home-cool-fill" target={target} position={[centerX+5,4,centerZ-4]}
      color={evening?"#a8c9fa":"#d4e4f9"} intensity={evening?.85:.65}/>
  </>;
}
