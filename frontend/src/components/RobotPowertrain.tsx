import { useMemo, useRef } from "react";
import { CatmullRomCurve3, Vector3, type Mesh } from "three";
import { RoundedBox } from "@react-three/drei";
import { robotFinish as f } from "./robotDesign";

/** Illustrative package, not a cell specification or wiring design.
 * Four horizontal cylinders fit the previous .89 x .23 x .92 enclosure.
 * Only the selected, exploded energy step lifts its removable lid. */
export function BatteryPack({open,highlight,inspect=false}:{open:boolean;highlight:boolean;inspect?:boolean}){
  const lid=useRef<Mesh>(null);
  const color=highlight?f.highlight:f.battery;
  return <group>
    <RoundedBox args={[.89,.035,.92]} radius={.012} smoothness={2} position={[0,-.0975,0]}><meshStandardMaterial color="#48535a" roughness={.75}/></RoundedBox>
    {[-1,1].map(side=><group key={side}>
      <mesh position={[side*.432,0,0]}><boxGeometry args={[.026,.19,.92]}/><meshStandardMaterial color={color} roughness={.56}/></mesh>
      <mesh position={[0,0,side*.447]}><boxGeometry args={[.84,.19,.026]}/><meshStandardMaterial color={color} roughness={.56}/></mesh>
    </group>)}
    {Array.from({length:4},(_,i)=><group key={i} position={[(i-1.5)*.205,0,-.02]}>
      <mesh rotation={[Math.PI/2,0,0]} onAfterRender={r=>{r.domElement.dataset["robotBatteryCell"+(i+1)+"Rendered"]="true";}}>
        <cylinderGeometry args={[.092,.092,.72,32]}/><meshStandardMaterial color={i%2?"#547e84":"#639597"} roughness={.45} metalness={.18}/>
      </mesh>
      {[-1,1].map(side=><mesh key={side} position={[0,0,side*.365]} rotation={[Math.PI/2,0,0]}>
        <cylinderGeometry args={[.079,.079,.014,24]}/><meshStandardMaterial color="#b4c3c6" roughness={.39} metalness={.66}/>
      </mesh>)}
      <mesh position={[0,0,.378]} rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.04,.04,.018,20]}/><meshStandardMaterial color="#cfb47a" metalness={.6}/></mesh>
    </group>)}
    <RoundedBox ref={lid} args={[.89,.035,.92]} radius={.012} smoothness={2} position={[0,open?.43:.0975,open&&inspect?-.95:0]} onAfterRender={r=>{
      if(lid.current){r.domElement.dataset.robotBatteryLidHeight=String(lid.current.position.y);r.domElement.dataset.robotBatteryLidOffset=String(lid.current.position.z);}
    }}>
      <meshStandardMaterial color={color} roughness={.42} transparent={open} opacity={open?.35:1} depthWrite={!open}/>
    </RoundedBox>
    {[-1,1].map(side=><RoundedBox key={side} position={[side*.19,.132,-.38]} args={[.14,.026,.10]} radius={.01} smoothness={2}>
      <meshStandardMaterial color={side===1?"#bd6650":"#343c49"} roughness={.42}/>
    </RoundedBox>)}
    <RoundedBox position={[0,.148,.34]} args={[.72,.035,.15]} radius={.012} smoothness={2} onAfterRender={r=>{r.domElement.dataset.robotBatteryProtectionRendered="true";}}>
      <meshStandardMaterial color={f.board} roughness={.65}/>
    </RoundedBox>
    {[-1,0,1].map(i=><group key={i} position={[i*.19,.178,.34]}>
      <mesh><boxGeometry args={[.10,.03,.075]}/><meshStandardMaterial color="#253238" roughness={.62}/></mesh>
      {[-1,1].map(side=><mesh key={side} position={[side*.058,-.014,0]}><boxGeometry args={[.025,.01,.054]}/><meshStandardMaterial color="#c6b37c" metalness={.5}/></mesh>)}
    </group>)}
    <mesh position={[0,.177,.405]}><boxGeometry args={[.25,.022,.035]}/><meshStandardMaterial color="#d5c9ad" roughness={.55}/></mesh>
  </group>;
}

/** Conceptual drive module: motor can, end cap, shaft, reduction housing and
 * a spring above the axle. No actual gear ratio, torque or suspension physics. */
export function DriveModule({side,highlight}:{side:number;highlight:boolean}){
  const spring=useMemo(()=>new CatmullRomCurve3(Array.from({length:49},(_,i)=>{
    const t=i/48,a=t*Math.PI*8;
    return new Vector3(Math.cos(a)*.057,.04+t*.24,Math.sin(a)*.057);
  })),[]);
  return <group position={[side*.82,-.045,0]}>
    <mesh rotation={[0,0,Math.PI/2]} castShadow onAfterRender={r=>{r.domElement.dataset.robotDriveMotorRendered="true";}}>
      <cylinderGeometry args={[.14,.14,.24,32]}/><meshStandardMaterial color={highlight?f.highlight:f.metal} metalness={.65} roughness={.36}/>
    </mesh>
    <mesh position={[-side*.126,0,0]} rotation={[0,0,Math.PI/2]}>
      <cylinderGeometry args={[.127,.127,.025,32]}/><meshStandardMaterial color="#2c3b42" roughness={.62}/>
    </mesh>
    {[-1,1].map(k=><mesh key={k} position={[-side*.141,k*.055,0]}>
      <boxGeometry args={[.014,.033,.05]}/><meshStandardMaterial color="#c7ab72" metalness={.5}/>
    </mesh>)}
    <RoundedBox position={[side*.14,0,0]} args={[.18,.27,.31]} radius={.035} smoothness={2} onAfterRender={r=>{r.domElement.dataset[side<0?"robotLeftGearboxRendered":"robotRightGearboxRendered"]="true";}}>
      <meshStandardMaterial color="#354553" roughness={.65}/>
    </RoundedBox>
    {[-1,1].map(k=><mesh key={k} position={[side*.238,k*.083,.09]} rotation={[0,0,Math.PI/2]}>
      <cylinderGeometry args={[.024,.024,.016,12]}/><meshStandardMaterial color="#a8b6bd" metalness={.7}/>
    </mesh>)}
    <mesh position={[side*.22,-.115,0]} rotation={[0,0,Math.PI/2]} onAfterRender={r=>{r.domElement.dataset[side<0?"robotLeftAxleRendered":"robotRightAxleRendered"]="true";}}>
      <cylinderGeometry args={[.055,.055,.16,24]}/><meshStandardMaterial color="#b5c1c7" metalness={.7} roughness={.4}/>
    </mesh>
    <group position={[side*.17,-.02,-.075]}>
      <mesh position={[0,.16,0]}><cylinderGeometry args={[.024,.024,.28,20]}/><meshStandardMaterial color="#8f9ea5" metalness={.6}/></mesh>
      <mesh onAfterRender={r=>{r.domElement.dataset[side<0?"robotLeftSpringRendered":"robotRightSpringRendered"]="true";}}>
        <tubeGeometry args={[spring,48,.011,6,false]}/><meshStandardMaterial color="#b1bfc5" metalness={.7} roughness={.42}/>
      </mesh>
      {[.025,.29].map(y=><mesh key={y} position={[0,y,0]}><cylinderGeometry args={[.075,.075,.025,24]}/><meshStandardMaterial color="#435361" roughness={.6}/></mesh>)}
    </group>
  </group>;
}
