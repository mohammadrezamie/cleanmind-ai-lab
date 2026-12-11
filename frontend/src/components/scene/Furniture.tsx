import { televisionScene } from "./householdInteraction";
import { memo, useRef } from "react";
import {sameFurniture} from "./sceneGeometryEquality";
import type { Mesh } from "three";
import { RoundedBox } from "@react-three/drei";
import { KitchenCounter } from "./KitchenCounter";
import { isSanitaryFixture, SanitaryFixture } from "./SanitaryFixture";
import type { SimulationSnapshot } from "../../types";
import {supportHeight,diningLayout,cabinetFace,cabinetShell} from "./surfaceLayout";

type Obstacle = SimulationSnapshot["world"]["obstacles"][number];

/** Seat forward is local +Z; rotate the local footprint with the chair so
 * the visible model stays within the authoritative rectangular obstacle. */
function DiningChair({id,width,depth}:{id:string;width:number;depth:number}){
  const seat=useRef<Mesh>(null);
  const suffix=id.slice("dining-chair-".length);
  const sideways=suffix==="left"||suffix==="right";
  const angle=suffix==="left"?Math.PI/2:suffix==="right"?-Math.PI/2:suffix==="lower"?Math.PI:0;
  const w=sideways?depth:width,d=sideways?width:depth;
  return <group rotation={[0,angle,0]}>
    {[-1,1].flatMap(x=>[-1,1].map(z=><mesh key={x+":"+z} position={[x*w*.37,.21,z*d*.37]} castShadow><boxGeometry args={[.045,.42,.045]}/><meshStandardMaterial color="#674a34"/></mesh>))}
    <RoundedBox args={[w*.91,.10,d*.90]} radius={.025} smoothness={3} position={[0,.46,0]} castShadow ref={seat} onAfterRender={renderer=>{
      const matrix=seat.current?.matrixWorld.elements;
      if(!matrix)return;
      const data=renderer.domElement.dataset;
      data["homeDiningChair"+suffix[0].toUpperCase()+suffix.slice(1)+"Facing"]=[matrix[8],matrix[10]].join(",");
    }}><meshStandardMaterial color="#c0ac90" roughness={.95}/></RoundedBox>
    <RoundedBox args={[w*.90,.40,.07]} radius={.02} smoothness={3} position={[0,.70,-d*.41]} castShadow><meshStandardMaterial color="#8f6949" roughness={.8}/></RoundedBox>
  </group>;
}

// The full rectangular Python collision footprint remains visible at floor level.
// Furniture detail is decorative, confined to that exact footprint.
function FurnitureModel({obstacle:o,tvActive=false,tvTime=0}:{obstacle:Obstacle;tvActive?:boolean;tvTime?:number}) {
  const w=o.width,d=o.height;
  const cart=o.id==="moving-cart", sofa=o.id.toLowerCase().includes("sofa"),
    table=o.id.toLowerCase().includes("table"), chair=o.id.toLowerCase().includes("chair");
  const dining=o.id==="dining-table", tv=o.id==="tv-console";
  const pillows=o.id==="bed-main"?2:1;
  const program=televisionScene(tvTime);
  const place=diningLayout(w,d);
  const wardrobeShell=cabinetShell(d,cabinetFace.wardrobeInset),consoleShell=cabinetShell(d,cabinetFace.consoleInset);
  return <group position={[o.x+w/2,0,o.y+d/2]}>
    <mesh position={[0,.005,0]}><boxGeometry args={[w,.035,d]}/><meshBasicMaterial color={cart?"#e2a36a":"#607880"}/></mesh>
    {isSanitaryFixture(o.id)?<SanitaryFixture id={o.id} width={w} depth={d}/>:o.id.startsWith("bed-")?<group>
      <RoundedBox args={[w,.23,d]} radius={.045} smoothness={3} position={[0,.135,0]} castShadow receiveShadow><meshStandardMaterial color="#655447" roughness={.75}/></RoundedBox>
      <RoundedBox args={[w*.96,.20,d*.91]} radius={.055} smoothness={3} position={[0,.34,d*.025]} castShadow receiveShadow><meshStandardMaterial color="#ded9cc" roughness={.98}/></RoundedBox>
      <RoundedBox args={[w,.65,.10]} radius={.035} smoothness={3} position={[0,.36,-d*.5+.05]} castShadow><meshStandardMaterial color="#94785f" roughness={.86}/></RoundedBox>
      {Array.from({length:pillows},(_,i)=><RoundedBox key={i} args={[w*.86/pillows,.115,d*.22]} radius={.045} smoothness={4} position={[(i-(pillows-1)/2)*w*.45,.49,-d*.26]} castShadow><meshStandardMaterial color="#ece5d7" roughness={.96}/></RoundedBox>)}
      <RoundedBox args={[w*.95,.095,d*.60]} radius={.035} smoothness={3} position={[0,.48,d*.155]} castShadow><meshStandardMaterial color={o.id==="bed-main"?"#637e83":"#b58d72"} roughness={.98}/></RoundedBox>
      <RoundedBox args={[w*.95,.035,d*.11]} radius={.012} smoothness={2} position={[0,.542,-d*.085]}><meshStandardMaterial color="#d4c6ad" roughness={.95}/></RoundedBox>
      {[-1,0,1].map(i=><mesh key={i} position={[w*.26*i,.53,d*.19]}><boxGeometry args={[.012,.006,d*.43]}/><meshStandardMaterial color="#f0e2c9" transparent opacity={.35}/></mesh>)}
    </group>:o.id==="kitchen-counter"?<KitchenCounter width={w} depth={d}/>:o.id.startsWith("wardrobe-")?<group>
      <RoundedBox args={[w,1.4,wardrobeShell.depth]} radius={.02} smoothness={3} position={[0,.71,wardrobeShell.center]} castShadow><meshStandardMaterial color="#9d8166" roughness={.78}/></RoundedBox>
      {[-1,1].map(side=><group key={side} position={[side*w*.25,.71,-d/2+cabinetFace.wardrobeInset]}>
        <mesh><boxGeometry args={[w*.47,1.30,cabinetFace.doorThickness]}/><meshStandardMaterial color="#b59a7d" roughness={.84}/></mesh>
        <mesh position={[-side*w*.10,0,-cabinetFace.handleOffset]}><boxGeometry args={[.023,.20,cabinetFace.handleDepth]}/><meshStandardMaterial color="#d3c4a8" metalness={.5}/></mesh>
      </group>)}
    </group>:o.id.startsWith("wall-partition")?<group>
      <mesh position={[0,.055,0]} castShadow receiveShadow><boxGeometry args={[w,.11,d]}/><meshStandardMaterial color="#938777" roughness={.9}/></mesh>
      <mesh position={[0,.435,0]} castShadow receiveShadow><boxGeometry args={[w,.65,d]}/><meshStandardMaterial color="#c7bfb0" roughness={.94}/></mesh>
      <mesh position={[0,.83,0]} castShadow receiveShadow onAfterRender={r=>{r.domElement.dataset.homePartitionTrimRendered="true";}}><boxGeometry args={[w,.14,d]}/><meshStandardMaterial color="#e5ddce" roughness={.87}/></mesh>
    </group>:tv?<group>
      <RoundedBox args={[w,.43,consoleShell.depth]} radius={.025} smoothness={3} position={[0,.25,consoleShell.center]} castShadow receiveShadow><meshStandardMaterial color="#76533a" roughness={.63}/></RoundedBox>
      {[-1,0,1].map(i=><mesh key={i} position={[i*w*.31,.26,-d/2+cabinetFace.consoleInset]}><boxGeometry args={[w*.29,.31,cabinetFace.doorThickness]}/><meshStandardMaterial color={i===0?"#3a302a":"#a27b50"}/></mesh>)}
      <mesh position={[0,.49,0]}><boxGeometry args={[w*.28,.04,d*.62]}/><meshStandardMaterial color="#252a31" metalness={.45}/></mesh>
      <mesh position={[0,.87,0]} castShadow onAfterRender={renderer=>{renderer.domElement.dataset.homeTvRendered="true";}}><boxGeometry args={[w*.88,.72,.07]}/><meshStandardMaterial color="#20252f" roughness={.23} metalness={.35}/></mesh>
      <mesh position={[0,.87,-.039]} onAfterRender={r=>{r.domElement.dataset.homeTvState=tvActive?"ambient-on":"standby";}}><boxGeometry args={[w*.84,.66,.008]}/><meshStandardMaterial color={tvActive?"#627f93":"#34445a"} emissive={tvActive?"#426b83":"#000000"} emissiveIntensity={tvActive?program.brightness:0} roughness={.25} metalness={.2}/></mesh>
      {tvActive&&<group position={[0,.87,-.045]}>
        <mesh onAfterRender={r=>{r.domElement.dataset.ambientTvChannel=String(program.channel);}}><planeGeometry args={[w*.80,.60]}/><meshBasicMaterial color={program.channel===0?"#41677d":"#334c58"} side={2}/></mesh>
        <mesh position={[0,-.17,-.001]}><planeGeometry args={[w*.80,.26]}/><meshBasicMaterial color={program.channel===0?"#577d73":"#748085"} side={2}/></mesh>
        <mesh position={[-w*.23,.13,-.002]}><circleGeometry args={[.067,20]}/><meshBasicMaterial color="#ecd6aa" side={2}/></mesh>
        {[-1,0,1].map(i=><mesh key={i} position={[i*w*.22,-.045,-.002]}><planeGeometry args={[w*.18,.12+(.025*(i+1))]}/><meshBasicMaterial color={program.channel===0?"#314f58":"#8ca9ba"} side={2}/></mesh>)}
      </group>}
    </group>:o.id.startsWith("dining-chair-")?<DiningChair id={o.id} width={w} depth={d}/>:sofa||chair?<group>
      <RoundedBox args={[w,.27,d]} radius={Math.min(.065,w/8,d/8)} smoothness={3} position={[0,.155,0]} castShadow receiveShadow><meshStandardMaterial color="#9d8c79" roughness={.94}/></RoundedBox>
      <RoundedBox args={[w,.43,d*.23]} radius={.04} smoothness={3} position={[0,.40,-d*.385]} castShadow><meshStandardMaterial color="#6c645d" roughness={.91}/></RoundedBox>
      {[-1,1].map(side=><RoundedBox key={side} args={[w*.12,.31,d*.88]} radius={.04} smoothness={3} position={[side*w*.44,.34,0]} castShadow><meshStandardMaterial color="#817368" roughness={.95}/></RoundedBox>)}
      {Array.from({length:sofa?3:1},(_,i)=><group key={i} position={[(i-((sofa?3:1)-1)/2)*w*.76/(sofa?3:1),0,0]}>
        <RoundedBox args={[w*.75/(sofa?3:1),.115,d*.66]} radius={.035} smoothness={3} position={[0,.345,d*.055]} castShadow><meshStandardMaterial color="#c5b5a2" roughness={.98}/></RoundedBox>
        <RoundedBox args={[w*.73/(sofa?3:1),.33,d*.17]} radius={.035} smoothness={3} position={[0,.52,-d*.25]} rotation={[-.11,0,0]} castShadow><meshStandardMaterial color="#b0a18d" roughness={.99}/></RoundedBox>
      </group>)}
      {sofa&&[-1,1].map(side=><RoundedBox key={side} args={[w*.17,.25,d*.14]} radius={.04} smoothness={4} position={[side*w*.28,.50,-d*.06]} rotation={[-.18,0,side*.12]} castShadow><meshStandardMaterial color={side===1?"#ac775b":"#607b83"} roughness={.99}/></RoundedBox>)}
    </group>:table?<group>
      {[-1,1].flatMap(x=>[-1,1].map(z=><mesh key={x+":"+z} position={[x*w*.40,dining?.36:.26,z*d*.40]} castShadow><boxGeometry args={[w*.08,dining?.72:.52,d*.08]}/><meshStandardMaterial color="#384a4b" roughness={.7}/></mesh>))}
      <RoundedBox args={[w,.075,d]} radius={.025} smoothness={3} position={[0,(dining?supportHeight.dining:supportHeight.coffee)-.0375,0]} castShadow receiveShadow><meshStandardMaterial color="#9d754e" roughness={.77}/></RoundedBox>
      {dining&&[-1,1].map(side=><group key={side} position={[side*place.plateOffset,supportHeight.dining+.002,0]}>
        <mesh rotation={[-Math.PI/2,0,0]} onAfterRender={renderer=>{renderer.domElement.dataset.homeDiningSettingRendered="true";}}>
          <circleGeometry args={[place.plateRadius,24]}/><meshStandardMaterial color="#eee5d6" roughness={.56}/>
        </mesh>
        <mesh position={[0,.004,0]} rotation={[-Math.PI/2,0,0]}>
          <ringGeometry args={[Math.min(w,d)*.105,Math.min(w,d)*.12,24]}/><meshStandardMaterial color="#648787" roughness={.62}/>
        </mesh>
        <mesh position={[0,.05,place.glassOffset]}><cylinderGeometry args={[place.glassRadius,Math.min(w,d)*.035,.10,16]}/><meshStandardMaterial color="#7b9b9e" roughness={.43}/></mesh>
      </group>)}
      {o.id==="coffee-table"&&!tvActive&&<RoundedBox args={[w*.15,.022,d*.095]} radius={.009} smoothness={2} position={[w*.22,supportHeight.coffee+.011,d*.22]} onAfterRender={renderer=>{renderer.domElement.dataset.homeRemoteRendered="true";}}>
        <meshStandardMaterial color="#27313a" roughness={.65}/>
      </RoundedBox>}
    </group>:<group>
      <RoundedBox args={[w,.36,d]} radius={Math.min(.04,w/8,d/8)} smoothness={3} position={[0,.20,0]} castShadow><meshStandardMaterial color={cart?"#b96837":"#607783"} roughness={.72}/></RoundedBox>
      <mesh position={[0,.39,0]}><boxGeometry args={[w*.88,.04,d*.88]}/><meshStandardMaterial color={cart?"#ffc482":"#8299a2"} roughness={.65}/></mesh>
    </group>}
  </group>;
}

// Keep fixed furnishing meshes stable while real dynamic obstacle positions
// and animated TV frames continue to update from Python snapshots.
export const Furniture=memo(FurnitureModel,sameFurniture);
