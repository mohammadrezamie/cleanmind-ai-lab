import { RoundedBox } from "@react-three/drei";
import {supportHeight,kitchenDecorLayout} from "./surfaceLayout";

/** Decorative cabinetry inside the existing Python obstacle rectangle.
 * No appliance, fluid or contact physics is simulated by these surfaces. */
export function KitchenCounter({width:w,depth:d}:{width:number;depth:number}){
  const wood="#a88c72", metal="#aebbc3", dark="#293641";
  const burnerRadius=Math.min(w*.105,d*.052);
  const layout=kitchenDecorLayout(w,d);
  return <group>
    <RoundedBox args={[w*.96,.82,d*.98]} radius={.025} smoothness={3} position={[0,.42,0]} castShadow receiveShadow><meshStandardMaterial color={wood} roughness={.78}/></RoundedBox>
    <RoundedBox args={[w,.055,d]} radius={.015} smoothness={2} position={[0,supportHeight.counter-.0275,0]} castShadow receiveShadow><meshStandardMaterial color="#e2ded1" roughness={.42}/></RoundedBox>
    <mesh position={[w*.482,.105,0]}><boxGeometry args={[w*.018,.12,d*.94]}/><meshStandardMaterial color="#4c4945" roughness={.83}/></mesh>
    {[-1,0,1].map(i=><group key={i} position={[w*.485,.46,i*d*.32]}>
      <mesh><boxGeometry args={[w*.018,.62,d*.30]}/><meshStandardMaterial color={i===0?"#ba9f80":"#b29a7d"} roughness={.76}/></mesh>
      <mesh position={[0,.17,0]}><boxGeometry args={[w*.021,.008,d*.28]}/><meshStandardMaterial color="#80705e" roughness={.8}/></mesh>
      <RoundedBox position={[w*.009,.25,0]} args={[w*.012,.025,d*.115]} radius={.003} smoothness={2}><meshStandardMaterial color={metal} metalness={.6} roughness={.3}/></RoundedBox>
    </group>)}
    <RoundedBox args={[layout.sink.halfX*2,.022,layout.sink.halfZ*2]} radius={.015} smoothness={2} position={[0,supportHeight.counter+.011,layout.sink.z-d/2]}><meshStandardMaterial color={metal} metalness={.65} roughness={.28}/></RoundedBox>
    <RoundedBox args={[w*.49,.009,d*.21]} radius={.008} smoothness={2} position={[0,.917,-d*.23]}><meshStandardMaterial color={dark} metalness={.48} roughness={.3}/></RoundedBox>
    <mesh position={[w*.11,.924,-d*.23]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[Math.min(w,d)*.035,20]}/><meshStandardMaterial color={metal} metalness={.65} roughness={.35}/></mesh>
    <mesh position={[-w*.28,.98,-d*.23]}><cylinderGeometry args={[.015,.018,.17,12]}/><meshStandardMaterial color={metal} metalness={.8} roughness={.24}/></mesh>
    <mesh position={[-w*.18,1.065,-d*.23]}><boxGeometry args={[w*.23,.025,.025]}/><meshStandardMaterial color={metal} metalness={.8} roughness={.24}/></mesh>
    <mesh position={[-w*.065,1.035,-d*.23]}><cylinderGeometry args={[.012,.012,.05,12]}/><meshStandardMaterial color={metal} metalness={.8} roughness={.24}/></mesh>
    <RoundedBox args={[layout.cooktop.halfX*2,.02,layout.cooktop.halfZ*2]} radius={.008} smoothness={2} position={[0,supportHeight.counter+.01,layout.cooktop.z-d/2]}><meshStandardMaterial color="#242d36" roughness={.26}/></RoundedBox>
    {[-1,1].flatMap(x=>[-1,1].map(z=><mesh key={x+":"+z} position={[x*w*.16,.914,d*.22+z*d*.075]} rotation={[-Math.PI/2,0,0]} onAfterRender={r=>{r.domElement.dataset.homeCooktopDetailRendered="true";}}><ringGeometry args={[burnerRadius*.78,burnerRadius,32]}/><meshStandardMaterial color="#b4bec0" roughness={.45}/></mesh>))}
    {[-1,1].map(i=><mesh key={i} position={[i*w*.12,.917,d*.345]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[Math.min(w,d)*.018,16]}/><meshStandardMaterial color={metal} metalness={.45} roughness={.45}/></mesh>)}
  </group>;
}
