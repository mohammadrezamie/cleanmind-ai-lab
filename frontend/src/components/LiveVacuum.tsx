import { useMemo, useRef } from "react";
import { MeshStandardMaterial, RingGeometry, Vector2, Vector3, type Group, type Mesh } from "three";
import {robotReadout,liveTrim} from "./robotReadout";
import { RoundedBox } from "@react-three/drei";
import { robotFinish as finish, robotSurface } from "./robotDesign";
import { RobotLidTrim, RobotLidar } from "./RobotExterior";
import type { SimulationSnapshot } from "../types";

/** Detailed conceptual body with normalized geometry, scaled to the physical
 * radius from Python. The mesh contains no position/heading integration.
 * The brushes and wheel housings are decorative; no independent brush physics. */
export default function LiveVacuum({snapshot,accent}:{snapshot:SimulationSnapshot;accent?:string}){
  const {pose,radius_m:radius}=snapshot.robot;
  const body=useRef<Group>(null);
  const headingTrim=useRef<Mesh>(null);
  const headingTip=useMemo(()=>new Vector3(),[]);
  const profile=useMemo(()=>[
    [0,.16],[.83,.16],[.95,.19],[.99,.23],[1,.30],[1,.58],
    [.985,.65],[.96,.69],[.93,.71],[0,.71]
  ].map(([x,y])=>new Vector2(x,y)),[]);
  const low=snapshot.robot.battery_percent<=snapshot.battery_mission.low_threshold;
  const charging=snapshot.battery_mission.phase==="charging";
  const indicator=charging?"#85e0b3":low?"#efbd7c":finish.button;
  const readout=robotReadout(snapshot);
  return <group ref={body} position={[pose.x,0,pose.y]} rotation={[0,-pose.heading,0]} scale={radius}>
    {/* Physical forward direction is +X. All exterior details are bounded by r. */}
    <mesh castShadow receiveShadow onAfterRender={(renderer,_s,_c,_g,m)=>{
      renderer.domElement.dataset.liveVacuumRendered="true";
      if(m instanceof MeshStandardMaterial)renderer.domElement.dataset.liveVacuumShellSurface=[m.metalness,m.roughness].join(",");
      if(body.current){
        const {position,rotation,scale}=body.current;
        renderer.domElement.dataset.liveVacuumTransform=[position.x,position.z,-rotation.y,scale.x].join(",");
      }
    }}>
      <latheGeometry args={[profile,64]}/><meshStandardMaterial color={finish.shell} {...robotSurface.shell}/>
    </mesh>
    <mesh position={[0,.32,0]} castShadow>
      <cylinderGeometry args={[1,1,.20,64]}/><meshStandardMaterial color={finish.bumper} {...robotSurface.bumper}/>
    </mesh>
    <mesh position={[0,.44,0]}>
      <cylinderGeometry args={[.992,.992,.027,64]}/><meshStandardMaterial color={finish.seam} metalness={.45} roughness={.48}/>
    </mesh>
    <group position={[0,.71,0]} rotation={[0,Math.PI/2,0]}><RobotLidTrim prefix="liveVacuum" indicator={indicator}/></group>
    {/* Small, in-footprint status trim. This is a readout, not physical sensing. */}
    <mesh position={[0,.725,0]} rotation={[-Math.PI/2,0,0]} onAfterRender={r=>{
      r.domElement.dataset.liveVacuumMode=readout.mode;
      r.domElement.dataset.liveVacuumBattery=String(readout.battery);
    }}>
      <ringGeometry args={[liveTrim.inner,liveTrim.outer,48]}/><meshBasicMaterial color="#46566a"/>
    </mesh>
    {readout.fraction>0&&<mesh position={[0,.728,0]} rotation={[-Math.PI/2,0,0]} onAfterRender={(r,_s,_c,geometry)=>{
      if(geometry instanceof RingGeometry)r.domElement.dataset.liveVacuumBatteryArc=(geometry.parameters.thetaLength/(Math.PI*2)).toFixed(6);
    }}>
      <ringGeometry args={[liveTrim.inner,liveTrim.outer,48,1,0,readout.fraction*Math.PI*2]}/><meshBasicMaterial color={readout.batteryColor}/>
    </mesh>}
    {readout.fraction===0&&<mesh position={[0,.728,0]} rotation={[-Math.PI/2,0,0]} onAfterRender={r=>{r.domElement.dataset.liveVacuumBatteryArc="0.000000";}}>
      <ringGeometry args={[liveTrim.inner,liveTrim.outer,48]}/><meshBasicMaterial color="#46566a"/>
    </mesh>}
    <mesh ref={headingTrim} position={[(liveTrim.headingRear*2+liveTrim.headingTip)/3,.735,0]} rotation={[-Math.PI/2,0,0]} onAfterRender={(r,_s,_c,geometry)=>{
      r.domElement.dataset.liveVacuumHeadingTrim="rendered";
      const vertices=geometry.getAttribute("position");
      if(headingTrim.current&&vertices.count>1){
        headingTip.fromBufferAttribute(vertices,1);
        headingTrim.current.localToWorld(headingTip);
        r.domElement.dataset.liveVacuumHeadingTip=[headingTip.x,headingTip.z].join(",");
      }
    }}>
      <circleGeometry args={[(liveTrim.headingTip-liveTrim.headingRear)*2/3,3]}/><meshBasicMaterial color={accent??readout.statusColor}/>
    </mesh>
    {accent&&<mesh position={[0,.721,0]} rotation={[-Math.PI/2,0,0]}>
      <ringGeometry args={[.925,.946,48]}/><meshBasicMaterial color={accent}/>
    </mesh>}
    <mesh position={[0,.735,0]}>
      <cylinderGeometry args={[.265,.29,.035,40]}/><meshStandardMaterial color={finish.seam} metalness={.35} roughness={.42}/>
    </mesh>
    <group position={[0,.80,0]} rotation={[0,Math.PI/2,0]}><RobotLidar prefix="liveVacuum"/></group>
    <RoundedBox position={[.89,.5,0]} args={[.15,.22,.35]} radius={.05} smoothness={3} castShadow>
      <meshStandardMaterial color={finish.sensor} roughness={.24}/>
    </RoundedBox>
    {[-1,1].map(side=><mesh key={side} position={[.950,.50,side*.075]}>
      <sphereGeometry args={[.032,16,10]}/><meshStandardMaterial color={finish.lens} metalness={.25} roughness={.16}/>
    </mesh>)}
    {[-1,1].map(side=><group key={side} position={[-.05,.13,side*.65]} rotation={[Math.PI/2,0,0]}>
      <mesh castShadow><cylinderGeometry args={[.22,.22,.19,24]}/><meshStandardMaterial color={finish.wheel} {...robotSurface.rubber}/></mesh>
      <mesh position={[0,.10,0]}><cylinderGeometry args={[.13,.13,.025,20]}/><meshStandardMaterial color={finish.metal} metalness={.4} roughness={.55}/></mesh>
    </group>)}
    {/* Compact underside details mirror the teaching model without duplicating
        the full exploded geometry or adding simulated contact physics. */}
    <group position={[.26,.105,0]}>
      <mesh rotation={[Math.PI/2,0,0]} onAfterRender={r=>{r.domElement.dataset.liveVacuumRollerRendered="true";}}>
        <cylinderGeometry args={[.105,.105,.82,24]}/><meshStandardMaterial color="#ac7645" roughness={.75}/>
      </mesh>
      {[-1,0,1].map(k=><mesh key={k} position={[.079,-.04,k*.25]}><boxGeometry args={[.055,.065,.18]}/><meshStandardMaterial color="#354553" roughness={.85}/></mesh>)}
    </group>
    <group position={[.69,.105,0]}>
      <mesh><cylinderGeometry args={[.105,.105,.05,20]}/><meshStandardMaterial color={finish.metal}/></mesh>
      <mesh position={[0,-.045,0]} rotation={[Math.PI/2,0,0]} onAfterRender={r=>{r.domElement.dataset.liveVacuumCasterRendered="true";}}>
        <cylinderGeometry args={[.09,.09,.11,20]}/><meshStandardMaterial color={finish.wheel} roughness={.85}/>
      </mesh>
    </group>
    {[-1,1].map(side=><mesh key={side} position={[-.73,.14,side*.26]} onAfterRender={r=>{r.domElement.dataset[side<0?"liveVacuumLeftContactRendered":"liveVacuumRightContactRendered"]="true";}}>
      <boxGeometry args={[.09,.025,.10]}/><meshStandardMaterial color="#c6a567" metalness={.65} roughness={.42}/>
    </mesh>)}
    <group position={[.52,.045,-.49]}>
      <mesh><cylinderGeometry args={[.09,.09,.04,20]}/><meshStandardMaterial color={finish.metal}/></mesh>
      {[0,1,2].map(i=><group key={i} rotation={[0,i*Math.PI*2/3,0]}>
        <mesh position={[.12,0,0]}><boxGeometry args={[.23,.025,.045]}/><meshStandardMaterial color="#566476" roughness={.9}/></mesh>
      </group>)}
    </group>
  </group>;
}
