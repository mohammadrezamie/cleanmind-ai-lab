import { useLayoutEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { Matrix4, Object3D, Vector3, type Group, type InstancedMesh, type Mesh } from "three";
import { RoundedBox } from "@react-three/drei";
import { robotFinish as f, robotSurface } from "./robotDesign";

/** Shared normalized exterior, local forward +Z. The live renderer rotates
 * this group to +X before applying the Python pose and physical radius. */
type DetailPrefix="robot"|"liveVacuum";

export function RobotLidTrim({prefix,indicator=f.button}:{prefix:DetailPrefix;indicator?:string}){
  const root=useRef<Group>(null);
  const control=useRef<Mesh>(null);
  const vents=useRef<InstancedMesh>(null);
  const invalidate=useThree(state=>state.invalidate);
  const scratch=useMemo(()=>({matrix:new Matrix4(),center:new Vector3(),control:new Vector3()}),[]);
  useLayoutEffect(()=>{
    if(!vents.current)return;
    const dummy=new Object3D();
    for(let i=0;i<7;i++){
      dummy.position.set((i-3)*.067,.006,-.557);
      dummy.updateMatrix();
      vents.current.setMatrixAt(i,dummy.matrix);
    }
    vents.current.instanceMatrix.needsUpdate=true;
    vents.current.computeBoundingSphere();
    invalidate();
  },[invalidate]);
  return <group ref={root}>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,.003,0]}>
      <ringGeometry args={[.899,.907,64]}/><meshStandardMaterial color={f.seam} roughness={.5}/>
    </mesh>
    <mesh rotation={[-Math.PI/2,0,0]} position={[0,.008,0]}>
      <ringGeometry args={[.456,.466,64]}/><meshStandardMaterial color={f.seam} roughness={.5}/>
    </mesh>
    <instancedMesh ref={vents} args={[undefined,undefined,7]} onAfterRender={r=>{
      if(vents.current)r.domElement.dataset[prefix+"VentInstances"]=String(vents.current.count);
    }}>
      <boxGeometry args={[.030,.009,.141]}/><meshStandardMaterial color={f.seam} roughness={.66}/>
    </instancedMesh>
    <mesh ref={control} position={[0,.013,.523]} rotation={[-Math.PI/2,0,0]} onAfterRender={r=>{
      r.domElement.dataset[prefix+"ControlDetailRendered"]="true";
      if(root.current&&control.current&&vents.current){
        const c=root.current.worldToLocal(control.current.getWorldPosition(scratch.control));
        vents.current.getMatrixAt(3,scratch.matrix);
        scratch.center.setFromMatrixPosition(scratch.matrix);
        vents.current.localToWorld(scratch.center);
        const v=root.current.worldToLocal(scratch.center);
        r.domElement.dataset[prefix+"LidLayout"]=c.z.toFixed(5)+","+v.z.toFixed(5);
      }
    }}>
      <ringGeometry args={[.083,.095,40]}/><meshStandardMaterial color={f.metal} {...robotSurface.brushedMetal}/>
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
      <cylinderGeometry args={[.228,.228,.017,48]}/><meshStandardMaterial color={f.metal} {...robotSurface.brushedMetal}/>
    </mesh>
    <mesh position={[0,-.017,0]}>
      <cylinderGeometry args={[.258,.258,.037,48]}/><meshStandardMaterial color={f.lens} {...robotSurface.optical}/>
    </mesh>
    <mesh position={[0,.088,0]} rotation={[-Math.PI/2,0,0]}>
      <ringGeometry args={[.164,.172,40]}/><meshStandardMaterial color={f.seam} roughness={.43}/>
    </mesh>
    <RoundedBox position={[0,-.017,.232]} args={[.154,.057,.054]} radius={.012} smoothness={2}>
      <meshStandardMaterial color="#63d9ca" emissive="#2bb7a5" emissiveIntensity={.55}/>
    </RoundedBox>
  </group>;
}


/** Twelve tread blocks in one batch per wheel. The original transforms
 * and material are preserved; no wheel-rotation physics is introduced. */
export function WheelTread({side}:{side:number}){
  const tread=useRef<InstancedMesh>(null);
  const invalidate=useThree(state=>state.invalidate);
  useLayoutEffect(()=>{
    if(!tread.current)return;
    const dummy=new Object3D();
    for(let i=0;i<12;i++){
      const angle=i*Math.PI/6;
      dummy.rotation.set(0,angle,0);
      dummy.position.set(.316*Math.cos(angle),0,-.316*Math.sin(angle));
      dummy.updateMatrix();
      tread.current.setMatrixAt(i,dummy.matrix);
    }
    tread.current.instanceMatrix.needsUpdate=true;
    tread.current.computeBoundingSphere();
    invalidate();
  },[invalidate]);
  return <instancedMesh ref={tread} args={[undefined,undefined,12]} onAfterRender={r=>{
    if(tread.current)r.domElement.dataset[side<0?"robotLeftTreadInstances":"robotRightTreadInstances"]=String(tread.current.count);
  }}>
    <boxGeometry args={[.025,.20,.045]}/><meshStandardMaterial color="#2e3942" roughness={.92}/>
  </instancedMesh>;
}
