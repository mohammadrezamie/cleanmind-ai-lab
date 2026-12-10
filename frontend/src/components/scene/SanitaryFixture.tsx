import { RoundedBox } from "@react-three/drei";
import {supportHeight} from "./surfaceLayout";

export const isSanitaryFixture=(id:string)=>id==="bath-shower"||id.endsWith("-basin")||id==="wc-toilet";
const porcelain="#e8ece8", chrome="#a4b2bb", dark="#52666c";

/** Presentation-only bathroom geometry within the Python obstacle rectangle.
 * The bowl/drain surfaces are illustrative, not fluid or contact simulation. */
export function SanitaryFixture({id,width:w,depth:d}:{id:string;width:number;depth:number}){
  if(id==="bath-shower") return <group>
    <RoundedBox args={[w,.12,d]} radius={.025} smoothness={3} position={[0,.07,0]} castShadow receiveShadow>
      <meshStandardMaterial color={porcelain} roughness={.42}/>
    </RoundedBox>
    <RoundedBox args={[w*.84,.012,d*.82]} radius={.005} smoothness={2} position={[0,.137,0]}>
      <meshStandardMaterial color="#b4c7c7" roughness={.67}/>
    </RoundedBox>
    <mesh position={[0,.145,d*.18]} rotation={[-Math.PI/2,0,0]} onAfterRender={r=>{r.domElement.dataset.homeShowerDetailRendered="true";}}>
      <circleGeometry args={[Math.min(w,d)*.07,24]}/><meshStandardMaterial color={chrome} metalness={.7} roughness={.33}/>
    </mesh>
    {[-1,0,1].map(i=><mesh key={i} position={[i*w*.025,.147,d*.18]}><boxGeometry args={[w*.009,.002,d*.075]}/><meshStandardMaterial color={dark}/></mesh>)}
    <mesh position={[0,.46,-d*.47]}><boxGeometry args={[w*.96,.78,d*.025]}/><meshStandardMaterial color="#a6d9e8" transparent opacity={.26} roughness={.25} depthWrite={false}/></mesh>
    {[-1,1].map(side=><mesh key={side} position={[side*w*.465,.46,-d*.47]}><boxGeometry args={[w*.028,.78,d*.035]}/><meshStandardMaterial color={chrome} metalness={.65} roughness={.3}/></mesh>)}
    <mesh position={[0,.85,-d*.47]}><boxGeometry args={[w*.96,.025,d*.035]}/><meshStandardMaterial color={chrome} metalness={.65}/></mesh>
    <mesh position={[0,.60,-d*.425]}><cylinderGeometry args={[.012,.012,.43,12]}/><meshStandardMaterial color={chrome} metalness={.8} roughness={.24}/></mesh>
    <mesh position={[0,.815,-d*.36]}><boxGeometry args={[.09,.035,.15]}/><meshStandardMaterial color={chrome} metalness={.8} roughness={.25}/></mesh>
  </group>;
  if(id.endsWith("-basin")) return <group>
    <RoundedBox args={[w,.67,d]} radius={.035} smoothness={3} position={[0,.34,0]} castShadow><meshStandardMaterial color="#819a96" roughness={.7}/></RoundedBox>
    <RoundedBox args={[w,.12,d]} radius={.04} smoothness={3} position={[0,supportHeight.basin-.06,0]} castShadow><meshStandardMaterial color={porcelain} roughness={.32}/></RoundedBox>
    <mesh position={[0,.792,d*.08]} rotation={[-Math.PI/2,0,0]} scale={[w*.36,d*.29,1]}>
      <circleGeometry args={[1,40]}/><meshStandardMaterial color="#a8b8ba" roughness={.34}/>
    </mesh>
    <mesh position={[0,.794,d*.08]} rotation={[-Math.PI/2,0,0]} scale={[w*.39,d*.32,1]} onAfterRender={r=>{r.domElement.dataset.homeBasinDetailRendered="true";}}>
      <ringGeometry args={[.83,1,40]}/><meshStandardMaterial color="#f4f4ed" roughness={.27}/>
    </mesh>
    <mesh position={[0,.797,d*.08]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.022,20]}/><meshStandardMaterial color={dark} metalness={.5}/></mesh>
    <mesh position={[0,.86,-d*.26]}><cylinderGeometry args={[.015,.018,.13,16]}/><meshStandardMaterial color={chrome} metalness={.8} roughness={.24}/></mesh>
    <RoundedBox position={[0,.925,-d*.15]} args={[.035,.035,d*.24]} radius={.01} smoothness={2}><meshStandardMaterial color={chrome} metalness={.8} roughness={.24}/></RoundedBox>
  </group>;
  return <group>
    <RoundedBox args={[w*.58,.22,d*.47]} radius={.065} smoothness={3} position={[0,.13,d*.08]} castShadow><meshStandardMaterial color={porcelain} roughness={.4}/></RoundedBox>
    <RoundedBox args={[w*.85,.24,d*.69]} radius={.075} smoothness={4} position={[0,.29,d*.12]} castShadow><meshStandardMaterial color={porcelain} roughness={.36}/></RoundedBox>
    <RoundedBox args={[w*.90,.36,d*.25]} radius={.04} smoothness={3} position={[0,.39,-d*.35]} castShadow><meshStandardMaterial color="#f0f3ed" roughness={.32}/></RoundedBox>
    <mesh position={[0,.575,-d*.35]}><cylinderGeometry args={[.033,.033,.012,24]}/><meshStandardMaterial color={chrome} metalness={.7} roughness={.3}/></mesh>
    <mesh position={[0,.414,d*.13]} rotation={[-Math.PI/2,0,0]} scale={[w*.33,d*.27,1]}><circleGeometry args={[1,40]}/><meshStandardMaterial color="#a6b5b7" roughness={.3}/></mesh>
    <mesh position={[0,.417,d*.13]} rotation={[-Math.PI/2,0,0]} scale={[w*.41,d*.33,1]} onAfterRender={r=>{r.domElement.dataset.homeToiletDetailRendered="true";}}>
      <ringGeometry args={[.70,1,40]}/><meshStandardMaterial color="#f4f5ef" roughness={.28}/>
    </mesh>
  </group>;
}
