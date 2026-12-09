import { useRef } from "react";
import { Vector3, type Group } from "three";
import { RoundedBox } from "@react-three/drei";
import type { SimulationSnapshot } from "../../types";

/** Decorative station geometry anchored to the Python docking goal.
 * Python charges on position tolerance, not electrical contact or heading.
 * The dock does not add a collision obstacle or a new charging decision. */
export function ChargingDock({snapshot}:{snapshot:SimulationSnapshot}){
  const dock=snapshot.world.dock;
  const phase=snapshot.battery_mission.phase;
  const active=phase==="charging";
  const root=useRef<Group>(null);
  const indicator=active?"#87e6b5":"#7b9da7";
  return <group ref={root} position={[dock.x,-.055,dock.y]} rotation={[0,-dock.heading,0]}>
    <mesh receiveShadow onAfterRender={r=>{
      if(!root.current)return;
      const p=root.current.getWorldPosition(new Vector3());
      r.domElement.dataset.dockGoalPosition=[p.x,p.z].join(",");
      r.domElement.dataset.dockHeading=String(-root.current.rotation.y);
    }}>
      <cylinderGeometry args={[.34,.34,.07,48]}/><meshStandardMaterial color="#263b46" metalness={.3} roughness={.54}/>
    </mesh>
    <mesh position={[0,.036,0]} rotation={[-Math.PI/2,0,0]}>
      <ringGeometry args={[.292,.31,48]}/><meshStandardMaterial color={indicator} emissive={indicator} emissiveIntensity={active?.45:.06} roughness={.5}/>
    </mesh>
    <RoundedBox args={[.095,.36,.38]} radius={.035} smoothness={3} position={[-.253,.18,0]} castShadow receiveShadow>
      <meshStandardMaterial color="#d5dfe6" metalness={.18} roughness={.42}/>
    </RoundedBox>
    <RoundedBox args={[.018,.21,.30]} radius={.008} smoothness={2} position={[-.198,.14,0]}>
      <meshStandardMaterial color="#293b49" roughness={.57}/>
    </RoundedBox>
    {[-1,1].map(side=><RoundedBox key={side} args={[.045,.012,.09]} radius={.005} smoothness={2} position={[-.12,.041,side*.084]} onAfterRender={r=>{r.domElement.dataset[side<0?"dockLeftContactRendered":"dockRightContactRendered"]="true";}}>
      <meshStandardMaterial color="#d8bb77" metalness={.7} roughness={.35}/>
    </RoundedBox>)}
    <RoundedBox args={[.017,.04,.13]} radius={.008} smoothness={2} position={[-.197,.285,0]} onAfterRender={r=>{
      r.domElement.dataset.dockIndicatorState=active?"charging":"standby";
    }}>
      <meshStandardMaterial color={indicator} emissive={indicator} emissiveIntensity={active?.9:.1} roughness={.35}/>
    </RoundedBox>
    {Array.from({length:4},(_,i)=><mesh key={i} position={[-.301,.21,(i-1.5)*.045]}>
      <boxGeometry args={[.005,.09,.015]}/><meshStandardMaterial color="#627482" roughness={.7}/>
    </mesh>)}
  </group>;
}
