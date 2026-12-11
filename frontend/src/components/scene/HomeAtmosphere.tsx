import { memo, useMemo } from "react";
import {sameAtmosphere} from "./sceneGeometryEquality";
import { RoundedBox } from "@react-three/drei";
import type { SimulationSnapshot } from "../../types";
import type { BufferGeometry, WebGLRenderer } from "three";
import {supportHeight,diningLayout,lampLayout,kitchenDecorLayout,basinSoapLayout} from "./surfaceLayout";

// Record the actual primary support mesh bottom in world space, not a second authored pose.
function contact(r:WebGLRenderer,geometry:BufferGeometry,matrix:readonly number[],key:string){
  if(!geometry.boundingBox)geometry.computeBoundingBox();
  if(geometry.boundingBox)r.domElement.dataset[key]=[matrix[12],matrix[13]+geometry.boundingBox.min.y*matrix[5],matrix[14]].join(",");
}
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
  const dining=diningLayout(w,d),lamp=lampLayout(w,d),kitchen=kitchenDecorLayout(w,d),soap=basinSoapLayout(w,d);
  if(o.id==="coffee-table")return <group position={[o.x+w*.27,supportHeight.coffee,o.y+d*.30]}>
    <RoundedBox name="home-coffee-book-base" args={[w*.26,.025,d*.31]} radius={.006} smoothness={2} position={[0,.0125,0]} onAfterRender={(r,s,_c,g)=>{r.domElement.dataset.homeCoffeeBooksRendered="true";const mesh=s.getObjectByName("home-coffee-book-base");if(mesh)contact(r,g,mesh.matrixWorld.elements,"homeCoffeeContact");}}>
      <meshStandardMaterial color="#477e7c" roughness={.9}/>
    </RoundedBox>
    <RoundedBox args={[w*.22,.022,d*.27]} radius={.005} smoothness={2} position={[0,.036,0]} rotation={[0,.16,0]}><meshStandardMaterial color="#d5aa78" roughness={.9}/></RoundedBox>
    <group position={[w*.25,0,d*.08]}>
      <mesh position={[0,.043,0]}><cylinderGeometry args={[.042,.035,.086,16]}/><meshStandardMaterial color="#eee0ca" roughness={.51}/></mesh>
      <mesh position={[0,.087,0]}><cylinderGeometry args={[.034,.034,.003,16]}/><meshStandardMaterial color="#584033" roughness={.58}/></mesh>
      <mesh position={[.041,.046,0]}><torusGeometry args={[.022,.006,6,16]}/><meshStandardMaterial color="#eee0ca" roughness={.51}/></mesh>
    </group>
  </group>;
  if(o.id==="dining-table")return <group position={[o.x+w*.5,supportHeight.dining,o.y+d*.5]}>
    <mesh position={[0,.003,0]} rotation={[-Math.PI/2,0,0]} onAfterRender={r=>{r.domElement.dataset.homeDiningCenterRendered="true";}}>
      <circleGeometry args={[dining.centerRadius,24]}/><meshStandardMaterial color="#d2bd9a" roughness={.97}/>
    </mesh>
    <group position={[0,.004,0]}><PottedPlant radius={dining.plantRadius} height={.16}/></group>
  </group>;
  if(o.id==="tv-console"&&lamp.scale>0)return <group position={[o.x+lamp.x,supportHeight.console,o.y+lamp.z]} scale={lamp.scale}>
    <mesh name="home-console-lamp-base" position={[0,.012,0]} onAfterRender={(r,s,_c,g)=>{r.domElement.dataset.homeConsoleLampRendered="true";const mesh=s.getObjectByName("home-console-lamp-base");if(mesh)contact(r,g,mesh.matrixWorld.elements,"homeLampContact");}}>
      <cylinderGeometry args={[.053,.06,.024,16]}/><meshStandardMaterial color="#876e57" metalness={.3} roughness={.65}/>
    </mesh>
    <mesh position={[0,.115,0]}><cylinderGeometry args={[.009,.013,.21,12]}/><meshStandardMaterial color="#8f775b" metalness={.45} roughness={.54}/></mesh>
    <mesh position={[0,.235,0]}><cylinderGeometry args={[.047,.083,.15,20,1,true]}/><meshStandardMaterial color="#f0ddba" emissive="#ffc378" emissiveIntensity={evening?.65:0} side={2} roughness={.92}/></mesh>
    {/* One bounded non-shadow local accent; no additional shadow maps. */}
    {evening&&<pointLight name="home-console-lamp" position={[0,.25,0]} color="#ffcc91" intensity={2.2} distance={2.8} decay={2}/>}
  </group>;
  if(o.id==="kitchen-counter")return <group position={[o.x+kitchen.jar.x,supportHeight.counter,o.y+kitchen.jar.z]}>
    <mesh name="home-kitchen-jar-base" position={[0,.065,0]} onAfterRender={(r,s,_c,g)=>{r.domElement.dataset.homeKitchenJarRendered="true";const mesh=s.getObjectByName("home-kitchen-jar-base");if(mesh)contact(r,g,mesh.matrixWorld.elements,"homeJarContact");}}><cylinderGeometry args={[.044,.044,.13,12]}/><meshStandardMaterial color="#c6a37a" roughness={.63}/></mesh>
    <mesh position={[0,.137,0]}><cylinderGeometry args={[.048,.048,.014,12]}/><meshStandardMaterial color="#806b50" roughness={.83}/></mesh>
    <mesh position={[kitchen.bowl.x-kitchen.jar.x,.025,kitchen.bowl.z-kitchen.jar.z]}><cylinderGeometry args={[.061,.042,.05,16]}/><meshStandardMaterial color="#7b9996" roughness={.65}/></mesh>
    <mesh position={[kitchen.bowl.x-kitchen.jar.x,.051,kitchen.bowl.z-kitchen.jar.z]}><cylinderGeometry args={[.052,.052,.006,16]}/><meshStandardMaterial color="#e5d7bd" roughness={.85}/></mesh>
  </group>;
  if(o.id.endsWith("-basin"))return <group position={[o.x+soap.x,supportHeight.basin,o.y+soap.z]}>
    <RoundedBox args={[w*.17,.095,d*.19]} radius={.012} smoothness={2} position={[0,.0475,0]} onAfterRender={r=>{r.domElement.dataset.homeBasinSoapRendered="true";}}><meshStandardMaterial color="#82aba9" roughness={.55}/></RoundedBox>
    <mesh position={[0,.104,0]}><boxGeometry args={[w*.10,.018,d*.11]}/><meshStandardMaterial color="#e8e1d3" roughness={.6}/></mesh>
    <mesh position={[-w*.035,.12,0]}><boxGeometry args={[w*.13,.012,d*.055]}/><meshStandardMaterial color="#e8e1d3" roughness={.6}/></mesh>
  </group>;
  if(o.id==="wardrobe-main"||o.id==="wardrobe-guest")return <group position={[o.x+w*.5,supportHeight.wardrobe,o.y+d*.5]}>
    <RoundedBox args={[w*.64,.12,d*.65]} radius={.015} smoothness={2} position={[0,.06,0]} onAfterRender={r=>{r.domElement.dataset.homeWardrobeStorageRendered="true";}}><meshStandardMaterial color="#a28d72" roughness={.98}/></RoundedBox>
    <mesh position={[0,.125,0]}><boxGeometry args={[w*.68,.014,d*.69]}/><meshStandardMaterial color="#d3bda1" roughness={.9}/></mesh>
    <mesh position={[0,.06,-d*.33]}><boxGeometry args={[w*.24,.04,.008]}/><meshStandardMaterial color="#756955" roughness={.94}/></mesh>
  </group>;
  if(o.id==="bed-main")return <group position={[o.x+w*.22,supportHeight.duvet,o.y+d*.78]}>
    <RoundedBox name="home-bed-throw-base" args={[w*.28,.045,d*.18]} radius={.012} smoothness={2} position={[0,.0225,0]} onAfterRender={(r,s,_c,g)=>{r.domElement.dataset.homeBedThrowRendered="true";const mesh=s.getObjectByName("home-bed-throw-base");if(mesh)contact(r,g,mesh.matrixWorld.elements,"homeThrowContact");}}>
      <meshStandardMaterial color="#b98163" roughness={.98}/>
    </RoundedBox>
    {[-1,1].map(i=><mesh key={i} position={[0,.048,i*d*.06]}><boxGeometry args={[w*.27,.006,.014]}/><meshStandardMaterial color="#d8bf9a" roughness={.95}/></mesh>)}
  </group>;
  return null;
}
function HomeAtmosphereModel({world,evening}:{world:World;evening:boolean}){
  const shapeKey=JSON.stringify(world.floor_outline??[world.width_m,world.height_m]);
  const panels=useMemo(()=>wallPanels(world),[shapeKey]);
  return <group>
    {panels.map(p=><WindowInlay key={p.id} p={p} evening={evening}/>)}
    {world.obstacles.filter(o=>["coffee-table","dining-table","tv-console","bed-main","kitchen-counter","wardrobe-main","wardrobe-guest"].includes(o.id)||o.id.endsWith("-basin")).map(o=><SurfaceDecor key={o.id} o={o} evening={evening}/>)}
  </group>;
}

export const HomeAtmosphere=memo(HomeAtmosphereModel,(a,b)=>a.evening===b.evening&&sameAtmosphere(a.world,b.world));
