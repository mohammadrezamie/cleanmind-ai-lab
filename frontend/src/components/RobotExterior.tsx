import { useRef } from "react";
import { Vector3, type Group, type Mesh } from "three";
import { RoundedBox } from "@react-three/drei";
import { robotFinish as f } from "./robotDesign";

/** Shared normalized exterior, local forward +Z. The live renderer rotates
 * this group to +X before applying the Python pose and physical radius. */
type DetailPrefix="robot"|"liveVacuum";

export function RobotLidTrim({prefix,indicator=f.button}:{prefix:DetailPrefix;indicator?:string}){
  const root=useRef<Group>(null);
  const control=useRef<Mesh>(null);
  const vent=useRef<Mesh>(null);
  return <group ref={root}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,.003,0]}>
      <ringGeometry args={[.899,.907,64]}/><meshStandardMaterial color={f.seam} roughness={.5}/>
    </mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,.008,0]}>
      <ringGeometry args={[.456,.466,64]}/><meshStandardMaterial color={f.seam} roughness={.5}/>
    </mesh>
    {Array.from({length:7},(_,i)=><mesh ref={i===3?vent:undefined} key={i} position={[(i-3)*.067,.006,-.557]}>
      <boxGeometry args={[.030,.009,.141]}/><meshStandardMaterial color={f.seam} roughness={.66}/>
    </mesh>)}
    <mesh ref={control} position={[0,.013,.523]} rotation={[-Math.PI/2,0,0]} onAfterRender={r=>{
      r.domElement.dataset[prefix+"ControlDetailRendered"]="true";
      if(root.current&&control.current&&vent.current){
        const c=root.current.worldToLocal(control.current.getWorldPosition(new Vector3()));
        const v=root.current.worldToLocal(vent.current.getWorldPosition(new Vector3()));
        r.domElement.dataset[prefix+"LidLayout"]=[c.z,v.z].map(n=>n.toFixed(5)).join(",");
      }
    }}>
      <ringGeometry args={[.083,.095,40]}/><meshStandardMaterial color={f.metal} metalness={.55} roughness={.32}/>
    </mesh>
    <mesh position={[0,.012,.523]}>
      <cylinderGeometry args={[.071,.071,.016,32]}/><meshStandardMaterial color={indicator} emissive={indicator} emissiveIntensity={.38} roughness={.34}/>
    </mesh>
  </group>;
}

export function RobotLidar({prefix,highlight=false}:{prefix:DetailPrefix;highlight?:boolean}){
  return <group>
    <mesh castShadow onAfterRender={r=>{
      r.domElement.dataset[prefix==="robot"?"robotRendered":"liveVacuumLidarRendered"]="true";
    }}>
      <cylinderGeometry args={[.255,.255,.148,48]}/><meshStandardMaterial color={highlight?f.highlight:f.sensor} metalness={.48} roughness={.27}/>
    </mesh>
    <mesh position={[0,.077,0]}>
      <cylinderGeometry args={[.228,.228,.017,48]}/><meshStandardMaterial color={f.metal} metalness={.64} roughness={.27}/>
    </mesh>
    <mesh position={[0,-.017,0]}>
      <cylinderGeometry args={[.258,.258,.037,48]}/><meshStandardMaterial color={f.lens} metalness={.3} roughness={.19}/>
    </mesh>
    <mesh position={[0,.088,0]} rotation={[-Math.PI/2,0,0]}>
      <ringGeometry args={[.164,.172,40]}/><meshStandardMaterial color={f.seam} roughness={.43}/>
    </mesh>
    <RoundedBox position={[0,-.017,.232]} args={[.154,.057,.054]} radius={.012} smoothness={2}>
      <meshStandardMaterial color="#63d9ca" emissive="#2bb7a5" emissiveIntensity={.55}/>
    </RoundedBox>
  </group>;
}
