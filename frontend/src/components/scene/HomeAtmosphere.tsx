import { useMemo } from "react";
import { RoundedBox } from "@react-three/drei";
import type { SimulationSnapshot } from "../../types";
type World=SimulationSnapshot["world"];
type Obstacle=World["obstacles"][number];
type Panel={x:number;z:number;angle:number;width:number;id:number};

/** Inlaid, decorative glazing on the inside face of the existing cutaway
 * exterior wall. Never cut openings or modify authoritative obstacles. */
function wallPanels(world:World):Panel[]{
  const outline=world.floor_outline??[[0,0],[world.width_m,0],[world.width_m,world.height_m],[0,world.height_m]];
  const area=outline.reduce((sum,[x,z],i)=>{
    const [nx,nz]=outline[(i+1)%outline.length];return sum+x*nz-nx*z;
  },0);
  // Match the clockwise outline used by HomeArchitecture. Skip unusual
  // winding rather than adding an inset to the exterior of a wall.
  if(area<=0)return [];
  return outline.flatMap(([x,z],i)=>{
    const [nx,nz]=outline[(i+1)%outline.length],dx=nx-x,dz=nz-z,len=Math.hypot(dx,dz);
    if(len<2.8)return [];
    return [{id:i,x:(x+nx)/2,z:(z+nz)/2,angle:-Math.atan2(dz,dx),width:Math.min(1.35,len*.31)}];
  });
}
function WindowInlay({p,evening}:{p:Panel;evening:boolean}){
  return <group position={[p.x,.47,p.z]} rotation={[0,p.angle,0]}>
    <mesh position={[0,0,.001]} onAfterRender={r=>{r.domElement.dataset.homeWindowInlayRendered="true";}}>
      <boxGeometry args={[p.width,.39,.010]}/><meshStandardMaterial color="#806f5d" roughness={.75}/>
    </mesh>
    <mesh position={[0,0,.008]}>
      <planeGeometry args={[p.width-.045,.345]}/><meshStandardMaterial color={evening?"#597891":"#b9dbe1"} emissive={evening?"#314761":"#799fa8"} emissiveIntensity={evening?.12:.20} roughness={.37}/>
    </mesh>
    {[-1,0,1].map(i=><mesh key={i} position={[i*(p.width-.035)/3,0,.012]}>
      <boxGeometry args={[.018,.345,.008]}/><meshStandardMaterial color="#e2d9c8" roughness={.85}/>
    </mesh>)}
    <mesh position={[0,-.183,.010]}><boxGeometry args={[p.width,.026,.018]}/><meshStandardMaterial color="#e1d5bf" roughness={.8}/></mesh>
  </group>;
}
function PottedPlant({radius,height}:{radius:number;height:number}){
  return <group>
    <mesh position={[0,radius*.7,0]} castShadow><cylinderGeometry args={[radius,radius*.72,radius*1.4,16]}/><meshStandardMaterial color="#bd8c68" roughness={.76}/></mesh>
    <mesh position={[0,radius*1.41,0]}><cylinderGeometry args={[radius*.85,radius*.85,.005,16]}/><meshStandardMaterial color="#534538" roughness={1}/></mesh>
    {Array.from({length:5},(_,i)=>{
      const angle=i*Math.PI*2/5;
      return <group key={i} rotation={[0,angle,0]} position={[0,radius*1.4,0]}>
        <mesh position={[0,height*.22,0]}><cylinderGeometry args={[.006,.008,height*.44,8]}/><meshStandardMaterial color="#55714d" roughness={.86}/></mesh>
        <mesh position={[0,height*.47,radius*.49]} rotation={[.65,0,0]} scale={[radius*.52,height*.48,radius*.22]}>
          <sphereGeometry args={[1,10,8]}/><meshStandardMaterial color={i%2?"#66875f":"#3f735f"} roughness={.9}/>
        </mesh>
      </group>;
    })}
  </group>;
}
function SurfaceDecor({o,evening}:{o:Obstacle;evening:boolean}){
  const w=o.width,d=o.height;
  if(o.id==="coffee-table")return <group position={[o.x+w*.27,.5775,o.y+d*.30]}>
    <RoundedBox args={[w*.26,.025,d*.31]} radius={.006} smoothness={2} onAfterRender={r=>{r.domElement.dataset.homeCoffeeBooksRendered="true";}}>
      <meshStandardMaterial color="#477e7c" roughness={.9}/>
    </RoundedBox>
    <RoundedBox args={[w*.22,.022,d*.27]} radius={.005} smoothness={2} position={[0,.024,0]} rotation={[0,.16,0]}><meshStandardMaterial color="#d5aa78" roughness={.9}/></RoundedBox>
    <group position={[w*.25,0,d*.08]}>
      <mesh position={[0,.043,0]}><cylinderGeometry args={[.042,.035,.086,16]}/><meshStandardMaterial color="#eee0ca" roughness={.51}/></mesh>
      <mesh position={[0,.087,0]}><cylinderGeometry args={[.034,.034,.003,16]}/><meshStandardMaterial color="#584033" roughness={.58}/></mesh>
      <mesh position={[.041,.046,0]}><torusGeometry args={[.022,.006,6,16]}/><meshStandardMaterial color="#eee0ca" roughness={.51}/></mesh>
    </group>
  </group>;
  if(o.id==="dining-table")return <group position={[o.x+w*.5,.7875,o.y+d*.5]}>
    <mesh position={[0,.003,0]} rotation={[-Math.PI/2,0,0]} onAfterRender={r=>{r.domElement.dataset.homeDiningCenterRendered="true";}}>
      <circleGeometry args={[Math.min(w,d)*.13,24]}/><meshStandardMaterial color="#d2bd9a" roughness={.97}/>
    </mesh>
    <PottedPlant radius={Math.min(w,d)*.065} height={.16}/>
  </group>;
  if(o.id==="tv-console")return <group position={[o.x+w*.91,.465,o.y+d*.75]}>
    <mesh position={[0,.012,0]} onAfterRender={r=>{r.domElement.dataset.homeConsoleLampRendered="true";}}>
      <cylinderGeometry args={[.053,.06,.024,16]}/><meshStandardMaterial color="#876e57" metalness={.3} roughness={.65}/>
    </mesh>
    <mesh position={[0,.115,0]}><cylinderGeometry args={[.009,.013,.21,12]}/><meshStandardMaterial color="#8f775b" metalness={.45} roughness={.54}/></mesh>
    <mesh position={[0,.235,0]}><cylinderGeometry args={[.047,.083,.15,20,1,true]}/><meshStandardMaterial color="#f0ddba" emissive="#ffc378" emissiveIntensity={evening?.65:0} side={2} roughness={.92}/></mesh>
    {/* One bounded non-shadow local accent; no additional shadow maps. */}
    {evening&&<pointLight name="home-console-lamp" position={[0,.25,0]} color="#ffcc91" intensity={2.2} distance={2.8} decay={2}/>}
  </group>;
  if(o.id==="bed-main")return <group position={[o.x+w*.22,.5275,o.y+d*.78]}>
    <RoundedBox args={[w*.28,.045,d*.18]} radius={.012} smoothness={2} onAfterRender={r=>{r.domElement.dataset.homeBedThrowRendered="true";}}>
      <meshStandardMaterial color="#b98163" roughness={.98}/>
    </RoundedBox>
    {[-1,1].map(i=><mesh key={i} position={[0,.024,i*d*.06]}><boxGeometry args={[w*.27,.006,.014]}/><meshStandardMaterial color="#d8bf9a" roughness={.95}/></mesh>)}
  </group>;
  return null;
}
export function HomeAtmosphere({world,evening}:{world:World;evening:boolean}){
  const shapeKey=JSON.stringify(world.floor_outline??[world.width_m,world.height_m]);
  const panels=useMemo(()=>wallPanels(world),[shapeKey]);
  return <group>
    {panels.map(p=><WindowInlay key={p.id} p={p} evening={evening}/>)}
    {world.obstacles.filter(o=>["coffee-table","dining-table","tv-console","bed-main"].includes(o.id)).map(o=><SurfaceDecor key={o.id} o={o} evening={evening}/>)}
  </group>;
}
