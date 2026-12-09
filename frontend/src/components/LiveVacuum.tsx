import { useMemo, useRef } from "react";
import { Vector2, type Group } from "three";
import { RoundedBox } from "@react-three/drei";
import { robotFinish as finish } from "./robotDesign";
import type { SimulationSnapshot } from "../types";

/** Detailed conceptual body with normalized geometry, scaled to the physical
 * radius from Python. The mesh contains no position/heading integration.
 * The brushes and wheel housings are decorative; no independent brush physics. */
export default function LiveVacuum({snapshot}:{snapshot:SimulationSnapshot}){
  const {pose,radius_m:radius}=snapshot.robot;
  const body=useRef<Group>(null);
  const profile=useMemo(()=>[
    [0,.16],[.83,.16],[.95,.19],[.99,.23],[1,.30],[1,.58],
    [.985,.65],[.94,.69],[.85,.71],[0,.71]
  ].map(([x,y])=>new Vector2(x,y)),[]);
  const low=snapshot.robot.battery_percent<=snapshot.battery_mission.low_threshold;
  const charging=snapshot.battery_mission.phase==="charging";
  const indicator=charging?"#85e0b3":low?"#efbd7c":finish.button;
  return <group ref={body} position={[pose.x,0,pose.y]} rotation={[0,-pose.heading,0]} scale={radius}>
    {/* Physical forward direction is +X. All exterior details are bounded by r. */}
    <mesh castShadow receiveShadow onAfterRender={renderer=>{
      renderer.domElement.dataset.liveVacuumRendered="true";
      if(body.current){
        const {position,rotation,scale}=body.current;
        renderer.domElement.dataset.liveVacuumTransform=[position.x,position.z,-rotation.y,scale.x].join(",");
      }
    }}>
      <latheGeometry args={[profile,64]}/><meshStandardMaterial color={finish.shell} metalness={.25} roughness={.30}/>
    </mesh>
    <mesh position={[0,.32,0]} castShadow>
      <cylinderGeometry args={[1,1,.20,64]}/><meshStandardMaterial color={finish.bumper} roughness={.48}/>
    </mesh>
    <mesh position={[0,.44,0]}>
      <cylinderGeometry args={[.992,.992,.027,64]}/><meshStandardMaterial color={finish.seam} metalness={.45} roughness={.48}/>
    </mesh>
    <mesh position={[0,.715,0]} rotation={[-Math.PI/2,0,0]}>
      <ringGeometry args={[.83,.843,64]}/><meshStandardMaterial color={finish.seam} metalness={.42} roughness={.46}/>
    </mesh>
    {/* Recess-like service-panel and vent details use the same material
        language as the exploded teaching model. No extra simulated hardware. */}
    <mesh position={[0,.716,0]} rotation={[-Math.PI/2,0,0]}>
      <ringGeometry args={[.68,.691,64]}/><meshStandardMaterial color={finish.seam} roughness={.5}/>
    </mesh>
    {Array.from({length:5},(_,i)=><mesh key={i} position={[-.63,.718,(i-2)*.083]}>
      <boxGeometry args={[.13,.009,.032]}/><meshStandardMaterial color={finish.seam} roughness={.66}/>
    </mesh>)}
    <mesh position={[-.19,.731,0]}>
      <cylinderGeometry args={[.265,.29,.035,40]}/><meshStandardMaterial color={finish.seam} metalness={.35} roughness={.42}/>
    </mesh>
    <mesh position={[-.19,.79,0]} castShadow>
      <cylinderGeometry args={[.245,.26,.17,40]}/><meshStandardMaterial color={finish.sensor} metalness={.36} roughness={.24}/>
    </mesh>
    <mesh position={[-.19,.877,0]}>
      <cylinderGeometry args={[.225,.225,.02,40]}/><meshStandardMaterial color={finish.metal} metalness={.64} roughness={.27}/>
    </mesh>
    <mesh position={[-.19,.888,0]} rotation={[-Math.PI/2,0,0]}>
      <ringGeometry args={[.162,.172,40]}/><meshStandardMaterial color={finish.seam} roughness={.43}/>
    </mesh>
    <mesh position={[-.19,.79,0]}>
      <cylinderGeometry args={[.249,.249,.06,40]}/><meshStandardMaterial color={finish.lens} metalness={.32} roughness={.18}/>
    </mesh>
    <RoundedBox position={[.89,.5,0]} args={[.15,.22,.35]} radius={.05} smoothness={3} castShadow>
      <meshStandardMaterial color={finish.sensor} roughness={.24}/>
    </RoundedBox>
    {[-1,1].map(side=><mesh key={side} position={[.950,.50,side*.075]}>
      <sphereGeometry args={[.032,16,10]}/><meshStandardMaterial color={finish.lens} metalness={.25} roughness={.16}/>
    </mesh>)}
    <mesh position={[.42,.742,0]} rotation={[-Math.PI/2,0,0]} onAfterRender={renderer=>{renderer.domElement.dataset.liveVacuumControlDetailRendered="true";}}>
      <ringGeometry args={[.112,.153,32]}/><meshStandardMaterial color={finish.metal} metalness={.55} roughness={.32}/>
    </mesh>
    <mesh position={[.42,.728,0]}>
      <cylinderGeometry args={[.108,.108,.025,32]}/><meshStandardMaterial color={indicator} emissive={indicator} emissiveIntensity={.38} roughness={.34}/>
    </mesh>
    {[-1,1].map(side=><group key={side} position={[-.05,.13,side*.65]} rotation={[Math.PI/2,0,0]}>
      <mesh castShadow><cylinderGeometry args={[.22,.22,.19,24]}/><meshStandardMaterial color={finish.wheel} roughness={.94}/></mesh>
      <mesh position={[0,.10,0]}><cylinderGeometry args={[.13,.13,.025,20]}/><meshStandardMaterial color={finish.metal} metalness={.4} roughness={.55}/></mesh>
    </group>)}
    <group position={[.52,.045,-.49]}>
      <mesh><cylinderGeometry args={[.09,.09,.04,20]}/><meshStandardMaterial color={finish.metal}/></mesh>
      {[0,1,2].map(i=><group key={i} rotation={[0,i*Math.PI*2/3,0]}>
        <mesh position={[.12,0,0]}><boxGeometry args={[.23,.025,.045]}/><meshStandardMaterial color="#566476" roughness={.9}/></mesh>
      </group>)}
    </group>
  </group>;
}
