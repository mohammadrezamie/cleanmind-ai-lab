import { RoundedBox } from "@react-three/drei";
import type { SimulationSnapshot } from "../../types";

type Obstacle = SimulationSnapshot["world"]["obstacles"][number];

// The full rectangular Python collision footprint remains visible at floor level.
// Furniture detail is decorative, confined to that exact footprint.
export function Furniture({obstacle:o}:{obstacle:Obstacle}) {
  const w=o.width,d=o.height;
  const cart=o.id==="moving-cart", sofa=o.id.toLowerCase().includes("sofa"),
    table=o.id.toLowerCase().includes("table"), chair=o.id.toLowerCase().includes("chair");
  const dining=o.id==="dining-table", tv=o.id==="tv-console";
  const pillows=o.id==="bed-main"?2:1;
  return <group position={[o.x+w/2,0,o.y+d/2]}>
    <mesh position={[0,.005,0]}><boxGeometry args={[w,.035,d]}/><meshBasicMaterial color={cart?"#e2a36a":"#607880"}/></mesh>
    {o.id==="bath-shower"?<group>
      <RoundedBox args={[w,.12,d]} radius={.025} smoothness={3} position={[0,.07,0]} castShadow receiveShadow><meshStandardMaterial color="#dce8e7" roughness={.42}/></RoundedBox>
      <mesh position={[0,.46,-d*.48]}><boxGeometry args={[w,.78,.025]}/><meshStandardMaterial color="#a6d9e8" transparent opacity={.32} roughness={.25}/></mesh>
      <mesh position={[0,.78,-d*.43]}><boxGeometry args={[.09,.035,.15]}/><meshStandardMaterial color="#a0a9af" metalness={.8} roughness={.25}/></mesh>
    </group>:o.id.endsWith("-basin")?<group>
      <RoundedBox args={[w,.67,d]} radius={.035} smoothness={3} position={[0,.34,0]} castShadow><meshStandardMaterial color="#9bafa9" roughness={.7}/></RoundedBox>
      <RoundedBox args={[w,.12,d]} radius={.04} smoothness={3} position={[0,.73,0]} castShadow><meshStandardMaterial color="#eef0e9" roughness={.32}/></RoundedBox>
      <mesh position={[0,.80,-d*.19]}><boxGeometry args={[.035,.13,.035]}/><meshStandardMaterial color="#8798a0" metalness={.8} roughness={.24}/></mesh>
    </group>:o.id==="wc-toilet"?<group>
      <RoundedBox args={[w*.85,.31,d*.75]} radius={.09} smoothness={4} position={[0,.17,d*.08]} castShadow><meshStandardMaterial color="#e9ede8" roughness={.4}/></RoundedBox>
      <RoundedBox args={[w,.35,d*.27]} radius={.04} smoothness={3} position={[0,.38,-d*.35]} castShadow><meshStandardMaterial color="#f0f3ed" roughness={.32}/></RoundedBox>
      <mesh position={[0,.34,d*.10]} rotation={[-Math.PI/2,0,0]} scale={[w*.34,d*.27,1]}><ringGeometry args={[.62,1,40]}/><meshStandardMaterial color="#9eaaa9" roughness={.4}/></mesh>
    </group>:o.id.startsWith("bed-")?<group>
      <RoundedBox args={[w,.23,d]} radius={.045} smoothness={3} position={[0,.135,0]} castShadow receiveShadow><meshStandardMaterial color="#655447" roughness={.75}/></RoundedBox>
      <RoundedBox args={[w*.96,.20,d*.91]} radius={.055} smoothness={3} position={[0,.34,d*.025]} castShadow receiveShadow><meshStandardMaterial color="#ded9cc" roughness={.98}/></RoundedBox>
      <RoundedBox args={[w,.65,.10]} radius={.035} smoothness={3} position={[0,.36,-d*.5+.05]} castShadow><meshStandardMaterial color="#94785f" roughness={.86}/></RoundedBox>
      {Array.from({length:pillows},(_,i)=><RoundedBox key={i} args={[w*.86/pillows,.115,d*.22]} radius={.045} smoothness={4} position={[(i-(pillows-1)/2)*w*.45,.49,-d*.26]} castShadow><meshStandardMaterial color="#ece5d7" roughness={.96}/></RoundedBox>)}
      <RoundedBox args={[w*.95,.095,d*.60]} radius={.035} smoothness={3} position={[0,.48,d*.155]} castShadow><meshStandardMaterial color={o.id==="bed-main"?"#637e83":"#b58d72"} roughness={.98}/></RoundedBox>
      <RoundedBox args={[w*.95,.035,d*.11]} radius={.012} smoothness={2} position={[0,.542,-d*.085]}><meshStandardMaterial color="#d4c6ad" roughness={.95}/></RoundedBox>
      {[-1,0,1].map(i=><mesh key={i} position={[w*.26*i,.53,d*.19]}><boxGeometry args={[.012,.006,d*.43]}/><meshStandardMaterial color="#f0e2c9" transparent opacity={.35}/></mesh>)}
    </group>:o.id==="kitchen-counter"?<group>
      <RoundedBox args={[w,.82,d]} radius={.025} smoothness={3} position={[0,.42,0]} castShadow><meshStandardMaterial color="#a98e6f" roughness={.82}/></RoundedBox>
      <RoundedBox args={[w,.055,d]} radius={.015} smoothness={2} position={[0,.86,0]} castShadow><meshStandardMaterial color="#e0ded4" roughness={.49}/></RoundedBox>
      {[-1,0,1].map(i=><group key={i} position={[w*.495,.42,i*d*.32]}>
        <mesh><boxGeometry args={[.008,.70,d*.30]}/><meshStandardMaterial color="#b49d80" roughness={.84}/></mesh>
        <mesh position={[.012,.28,0]}><boxGeometry args={[.014,.018,d*.12]}/><meshStandardMaterial color="#625b52" metalness={.55} roughness={.3}/></mesh>
      </group>)}
      <RoundedBox args={[w*.68,.022,d*.29]} radius={.015} smoothness={2} position={[0,.902,-d*.23]}><meshStandardMaterial color="#a6b0b3" metalness={.65} roughness={.28}/></RoundedBox>
      <RoundedBox args={[w*.49,.009,d*.21]} radius={.008} smoothness={2} position={[0,.917,-d*.23]}><meshStandardMaterial color="#455661" metalness={.48} roughness={.3}/></RoundedBox>
      <mesh position={[-w*.28,.98,-d*.23]}><cylinderGeometry args={[.015,.018,.17,12]}/><meshStandardMaterial color="#a7b3bd" metalness={.8} roughness={.24}/></mesh>
      <mesh position={[-w*.18,1.065,-d*.23]}><boxGeometry args={[w*.23,.025,.025]}/><meshStandardMaterial color="#a7b3bd" metalness={.8} roughness={.24}/></mesh>
      <RoundedBox args={[w*.70,.02,d*.29]} radius={.008} smoothness={2} position={[0,.90,d*.22]}><meshStandardMaterial color="#25303b" roughness={.30}/></RoundedBox>
      {[-1,1].flatMap(x=>[-1,1].map(z=><mesh key={x+":"+z} position={[x*w*.16,.914,d*.22+z*d*.075]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[w*.10,w*.115,24]}/><meshStandardMaterial color="#a3aeb1" roughness={.5}/></mesh>))}
    </group>:o.id.startsWith("wardrobe-")?<group>
      <RoundedBox args={[w,1.4,d]} radius={.02} smoothness={3} position={[0,.71,0]} castShadow><meshStandardMaterial color="#9d8166" roughness={.78}/></RoundedBox>
      {[-1,1].map(side=><group key={side} position={[side*w*.25,.71,-d*.492]}>
        <mesh><boxGeometry args={[w*.47,1.30,.012]}/><meshStandardMaterial color="#b59a7d" roughness={.84}/></mesh>
        <mesh position={[-side*w*.10,0,-.013]}><boxGeometry args={[.023,.20,.014]}/><meshStandardMaterial color="#d3c4a8" metalness={.5}/></mesh>
      </group>)}
    </group>:o.id.startsWith("wall-partition")?<mesh position={[0,.45,0]} castShadow receiveShadow><boxGeometry args={[w,.9,d]}/><meshStandardMaterial color="#c2b9a9" roughness={.96}/></mesh>:tv?<group>
      <RoundedBox args={[w,.43,d]} radius={.025} smoothness={3} position={[0,.25,0]} castShadow receiveShadow><meshStandardMaterial color="#76533a" roughness={.63}/></RoundedBox>
      {[-1,0,1].map(i=><mesh key={i} position={[i*w*.31,.26,-d*.505]}><boxGeometry args={[w*.29,.31,.012]}/><meshStandardMaterial color={i===0?"#3a302a":"#a27b50"}/></mesh>)}
      <mesh position={[0,.49,0]}><boxGeometry args={[w*.28,.04,d*.62]}/><meshStandardMaterial color="#252a31" metalness={.45}/></mesh>
      <mesh position={[0,.87,0]} castShadow onAfterRender={renderer=>{renderer.domElement.dataset.homeTvRendered="true";}}><boxGeometry args={[w*.88,.72,.07]}/><meshStandardMaterial color="#20252f" roughness={.23} metalness={.35}/></mesh>
      <mesh position={[0,.87,-.039]}><boxGeometry args={[w*.84,.66,.008]}/><meshStandardMaterial color="#34445a" roughness={.25} metalness={.2}/></mesh>
    </group>:o.id.startsWith("dining-chair")?<group>
      {[-1,1].flatMap(x=>[-1,1].map(z=><mesh key={x+":"+z} position={[x*w*.37,.21,z*d*.37]} castShadow><boxGeometry args={[.045,.42,.045]}/><meshStandardMaterial color="#674a34"/></mesh>))}
      <RoundedBox args={[w*.91,.10,d*.90]} radius={.025} smoothness={3} position={[0,.46,0]} castShadow><meshStandardMaterial color="#c0ac90" roughness={.95}/></RoundedBox>
      <RoundedBox args={[w*.90,.40,.07]} radius={.02} smoothness={3} position={[0,.70,-d*.41]} castShadow><meshStandardMaterial color="#8f6949" roughness={.8}/></RoundedBox>
    </group>:sofa||chair?<group>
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
      <RoundedBox args={[w,.075,d]} radius={.025} smoothness={3} position={[0,dining?.75:.54,0]} castShadow receiveShadow><meshStandardMaterial color="#9d754e" roughness={.77}/></RoundedBox>
    </group>:<group>
      <RoundedBox args={[w,.36,d]} radius={Math.min(.04,w/8,d/8)} smoothness={3} position={[0,.20,0]} castShadow><meshStandardMaterial color={cart?"#b96837":"#607783"} roughness={.72}/></RoundedBox>
      <mesh position={[0,.39,0]}><boxGeometry args={[w*.88,.04,d*.88]}/><meshStandardMaterial color={cart?"#ffc482":"#8299a2"} roughness={.65}/></mesh>
    </group>}
  </group>;
}
