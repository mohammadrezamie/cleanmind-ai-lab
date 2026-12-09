import { useMemo, useRef } from "react";
import { Vector3, type Group } from "three";
import { RoundedBox } from "@react-three/drei";
import type { SimulationSnapshot } from "../../types";
import { kitchenActivity, type KitchenActivity } from "./kitchenActivity";

type Point=[number,number];
type Activity="tv"|"laptop"|"reading"|"kitchen";
type Resident={id:string;activity:Activity;x:number;z:number;seat:number;heading:number;shirt:string;skin:string;hair:string};
type Household={kitchen:KitchenActivity|null;residents:Resident[];pet:{x:number;z:number;heading:number;stride:number}|null;time:number};
const palette=["#5b8394","#b9775a","#758663"];
const skin=["#c99a78","#e1b695","#a97d5c"];
const hair=["#323039","#403333","#343e3b"];

/** Decorative presentation actors only. These anchors are derived from the
 * actual furniture and never enter Python collision, sensing or autonomy. */
export function householdState(snapshot:SimulationSnapshot,reduced:boolean):Household{
  const w=snapshot.world,t=reduced?0:snapshot.simulation_time_s;
  const residents:Resident[]=[];
  const kitchen=kitchenActivity(snapshot,reduced);
  const sofa=w.obstacles.find(o=>o.id==="living-sofa");
  const bed=w.obstacles.find(o=>o.id==="bed-main");
  const chair=w.obstacles.find(o=>o.id==="accent-chair");
  const add=(activity:Activity,x:number,z:number,seat:number,heading=0)=>{
    const i=residents.length;
    residents.push({id:"resident-"+(i+1),activity,x,z,seat,heading,shirt:palette[i],skin:skin[i],hair:hair[i]});
  };
  if(sofa){
    add("tv",sofa.x+sofa.width*.25,sofa.y+sofa.height*.72,.4025);
    if(kitchen)add("kitchen",kitchen.x,kitchen.z,0,kitchen.heading);
    else add("reading",sofa.x+sofa.width*.75,sofa.y+sofa.height*.72,.4025);
  }
  if(bed){
    add("laptop",bed.x+bed.width-.10,bed.y+bed.height*.72,.5275,Math.PI/2);
  }else if(chair){
    add("laptop",chair.x+chair.width*.5,chair.y+chair.height*.72,.4025);
  }
  // Choose a short continuous walk in front of the actual sofa, checking
  // a conservative disk against all static/moving rectangles and the dock.
  // This is an ambient animation; the robot does not perceive these actors.
  const clearance=.28;
  const free=([x,z]:Point)=>x>=clearance&&z>=clearance&&x<=w.width_m-clearance&&z<=w.height_m-clearance&&
    Math.hypot(x-w.dock.x,z-w.dock.y)>.55&&
    w.obstacles.every(o=>Math.hypot(Math.max(o.x-x,0,x-o.x-o.width),Math.max(o.y-z,0,z-o.y-o.height))>=clearance);
  let pet:Household["pet"]=null;
  if(sofa){
    const center=sofa.x+sofa.width*.5;
    const z=sofa.y+sofa.height+.62;
    const span=Math.min(.48,sofa.width*.24);
    const valid=Array.from({length:25},(_,i)=>[center-span+2*span*i/24,z] as Point).every(free);
    if(valid){
      // A smooth out-and-back walk with two short rests per 12-second cycle.
      const cycle=((t+snapshot.seed%3)%12+12)%12;
      const walking=cycle>=1&&cycle<5||cycle>=7&&cycle<11;
      const progress=cycle<1?0:cycle<5?(cycle-1)/4:cycle<7?1:cycle<11?1-(cycle-7)/4:0;
      const smooth=progress*progress*(3-2*progress);
      pet={x:center-span+2*span*smooth,z,heading:cycle<7?Math.PI/2:-Math.PI/2,stride:walking&&!reduced?Math.sin(t*9):0};
    }
  }
  return {residents,pet,time:t,kitchen};
}

function ResidentModel({person,time}:{person:Resident;time:number}){
  const root=useRef<Group>(null);
  const p=person,gesture=Math.sin(time*1.7)*.075;
  return <group ref={root} position={[p.x,p.seat,p.z]} rotation={[0,p.heading,0]}>
    <RoundedBox args={[.34,.40,.22]} radius={.065} smoothness={3} position={[0,.30,-.015]} onAfterRender={r=>{
      if(!root.current)return;
      const point=root.current.getWorldPosition(new Vector3());
      r.domElement.dataset["ambientResident"+p.id.slice(-1)]=[p.activity,point.x.toFixed(5),point.y.toFixed(5),point.z.toFixed(5)].join(",");
    }}><meshStandardMaterial color={p.shirt} roughness={.88}/></RoundedBox>
    <mesh position={[0,.58,0]}><cylinderGeometry args={[.055,.065,.09,16]}/><meshStandardMaterial color={p.skin} roughness={.8}/></mesh>
    <mesh position={[0,.72,.01]} scale={[.92,1.1,.94]}><sphereGeometry args={[.122,24,16]}/><meshStandardMaterial color={p.skin} roughness={.8}/></mesh>
    <mesh position={[0,.765,-.028]} scale={[1,.68,.90]}><sphereGeometry args={[.126,24,14]}/><meshStandardMaterial color={p.hair} roughness={.94}/></mesh>
    {[-1,1].map(side=><group key={side}>
      <RoundedBox args={[.145,.145,.32]} radius={.04} smoothness={2} position={[side*.096,.067,.145]}><meshStandardMaterial color="#354553" roughness={.9}/></RoundedBox>
      <RoundedBox args={[.128,.30,.135]} radius={.04} smoothness={2} position={[side*.096,-.095,.27]}><meshStandardMaterial color="#354553" roughness={.9}/></RoundedBox>
      <RoundedBox args={[.14,.085,.23]} radius={.028} smoothness={2} position={[side*.096,-p.seat+.052,.32]}><meshStandardMaterial color="#27313a" roughness={.85}/></RoundedBox>
      <group position={[side*.195,.42,.015]} rotation={[.22+side*gesture,0,side*.18]}>
        <mesh position={[0,-.115,0]}><capsuleGeometry args={[.058,.16,4,10]}/><meshStandardMaterial color={p.shirt} roughness={.88}/></mesh>
        <group position={[0,-.23,0]} rotation={[-1.10,0,0]}>
          <mesh position={[0,-.09,0]}><capsuleGeometry args={[.045,.13,4,10]}/><meshStandardMaterial color={p.skin} roughness={.8}/></mesh>
          <mesh position={[0,-.18,0]}><sphereGeometry args={[.048,12,10]}/><meshStandardMaterial color={p.skin} roughness={.8}/></mesh>
        </group>
      </group>
    </group>)}
    {p.activity==="laptop"&&<group position={[0,.18,.23]}>
      <RoundedBox args={[.30,.025,.23]} radius={.008} smoothness={2}><meshStandardMaterial color="#8998a1" metalness={.35} roughness={.6}/></RoundedBox>
      <mesh position={[0,.103,.106]} rotation={[-.15,0,0]}><boxGeometry args={[.30,.20,.018]}/><meshStandardMaterial color="#415f73" emissive="#234a67" emissiveIntensity={.35}/></mesh>
    </group>}
    {p.activity==="reading"&&<group position={[0,.175,.245]} rotation={[-.18,0,0]}>
      {[-1,1].map(side=><mesh key={side} position={[side*.08,0,0]} rotation={[0,0,side*.12]}><boxGeometry args={[.16,.024,.20]}/><meshStandardMaterial color="#e1d7bc" roughness={.9}/></mesh>)}
    </group>}
  </group>;
}
function KitchenResident({person:p,activity:a}:{person:Resident;activity:KitchenActivity}){
  const root=useRef<Group>(null);
  const cooking=a.phase==="prepare";
  const gesture=cooking?Math.sin(a.time*3)*.10:0;
  return <group ref={root} position={[a.x,0,a.z]} rotation={[0,a.heading,0]}>
    <RoundedBox args={[.34,.43,.22]} radius={.065} smoothness={3} position={[0,1.10,0]} onAfterRender={r=>{
      if(!root.current)return;
      const point=root.current.getWorldPosition(new Vector3());
      r.domElement.dataset["ambientResident"+p.id.slice(-1)]=["kitchen",point.x.toFixed(5),point.y.toFixed(5),point.z.toFixed(5)].join(",");
      r.domElement.dataset.ambientKitchenPhase=a.phase;
      r.domElement.dataset.ambientKitchenStride=String(a.stride);
    }}><meshStandardMaterial color={p.shirt} roughness={.87}/></RoundedBox>
    <mesh position={[0,1.365,0]}><cylinderGeometry args={[.055,.065,.09,16]}/><meshStandardMaterial color={p.skin} roughness={.8}/></mesh>
    <mesh position={[0,1.51,.01]} scale={[.92,1.1,.94]}><sphereGeometry args={[.122,24,16]}/><meshStandardMaterial color={p.skin} roughness={.8}/></mesh>
    <mesh position={[0,1.555,-.028]} scale={[1,.68,.90]}><sphereGeometry args={[.126,24,14]}/><meshStandardMaterial color={p.hair} roughness={.94}/></mesh>
    <RoundedBox args={[.25,.34,.025]} radius={.01} smoothness={2} position={[0,1.06,.12]}><meshStandardMaterial color="#d4c7a8" roughness={.95}/></RoundedBox>
    {[-1,1].map(side=><group key={side}>
      <group position={[side*.096,.87,0]} rotation={[side*a.stride*.38,0,0]}>
        <mesh position={[0,-.205,0]}><capsuleGeometry args={[.065,.27,4,10]}/><meshStandardMaterial color="#354553" roughness={.9}/></mesh>
        <group position={[0,-.405,0]} rotation={[Math.max(0,-side*a.stride)*.35,0,0]}>
          <mesh position={[0,-.18,0]}><capsuleGeometry args={[.055,.25,4,10]}/><meshStandardMaterial color="#354553" roughness={.9}/></mesh>
          <RoundedBox args={[.14,.085,.23]} radius={.028} smoothness={2} position={[0,-.38,.05]}><meshStandardMaterial color="#27313a" roughness={.85}/></RoundedBox>
        </group>
      </group>
      <group position={[side*.195,1.24,0]} rotation={[cooking?-.40+side*gesture:-side*a.stride*.33,0,side*.12]}>
        <mesh position={[0,-.13,0]}><capsuleGeometry args={[.055,.18,4,10]}/><meshStandardMaterial color={p.shirt} roughness={.88}/></mesh>
        <group position={[0,-.26,0]} rotation={[cooking?-1.05:-.16,0,0]}>
          <mesh position={[0,-.10,0]}><capsuleGeometry args={[.044,.14,4,10]}/><meshStandardMaterial color={p.skin} roughness={.8}/></mesh>
          <mesh position={[0,-.21,0]}><sphereGeometry args={[.047,12,10]}/><meshStandardMaterial color={p.skin} roughness={.8}/></mesh>
        </group>
      </group>
    </group>)}
  </group>;
}
function KitchenProps({snapshot}:{snapshot:SimulationSnapshot}){
  const counter=snapshot.world.obstacles.find(o=>o.id==="kitchen-counter");
  if(!counter)return null;
  return <group position={[counter.x+counter.width*.62,.902,counter.y+counter.height-.15]}>
    <RoundedBox args={[.25,.018,.20]} radius={.008} smoothness={2} onAfterRender={r=>{r.domElement.dataset.ambientKitchenPropsRendered="true";}}><meshStandardMaterial color="#a47c51" roughness={.8}/></RoundedBox>
    {[-1,1].map(side=><mesh key={side} position={[side*.060,.036,0]}><sphereGeometry args={[.034,12,10]}/><meshStandardMaterial color={side<0?"#bc6545":"#81994d"} roughness={.7}/></mesh>)}
    <mesh position={[.01,.018,.068]} rotation={[0,.3,0]}><boxGeometry args={[.14,.012,.018]}/><meshStandardMaterial color="#b4bbc1" metalness={.6} roughness={.42}/></mesh>
  </group>;
}
function Cat({pet}:{pet:NonNullable<Household["pet"]>}){
  const root=useRef<Group>(null);
  return <group ref={root} position={[pet.x,0,pet.z]} rotation={[0,pet.heading,0]}>
    <mesh position={[0,.19,0]} scale={[.13,.14,.24]} onAfterRender={r=>{
      if(!root.current)return;
      const p=root.current.getWorldPosition(new Vector3());
      r.domElement.dataset.ambientPetPosition=[p.x.toFixed(5),p.z.toFixed(5)].join(",");
    }}><sphereGeometry args={[1,20,14]}/><meshStandardMaterial color="#aa896e" roughness={.93}/></mesh>
    <mesh position={[0,.25,.19]}><sphereGeometry args={[.11,18,14]}/><meshStandardMaterial color="#bca187" roughness={.91}/></mesh>
    {[-1,1].map(side=><mesh key={side} position={[side*.065,.35,.19]} rotation={[0,0,-side*.22]}><coneGeometry args={[.047,.10,4]}/><meshStandardMaterial color="#9d7b64" roughness={.94}/></mesh>)}
    {[-1,1].flatMap(side=>[-1,1].map(end=><group key={side+":"+end} position={[side*.085,.15,end*.13]} rotation={[side*end*pet.stride*.34,0,0]}>
      <mesh position={[0,-.07,0]}><capsuleGeometry args={[.032,.085,3,8]}/><meshStandardMaterial color="#b99b80" roughness={.94}/></mesh>
    </group>))}
    <mesh position={[0,.24,-.26]} rotation={[.9+pet.stride*.11,0,0]}><capsuleGeometry args={[.026,.22,4,10]}/><meshStandardMaterial color="#a18067" roughness={.92}/></mesh>
  </group>;
}
export function LivingHome({snapshot,reduced}:{snapshot:SimulationSnapshot;reduced:boolean}){
  const state=useMemo(()=>householdState(snapshot,reduced),[snapshot,reduced]);
  return <group>{state.residents.map(person=>person.activity==="kitchen"&&state.kitchen?<KitchenResident key={person.id} person={person} activity={state.kitchen}/>:<ResidentModel key={person.id} person={person} time={state.time}/>)}{state.kitchen&&<KitchenProps snapshot={snapshot}/>} {state.pet&&<Cat pet={state.pet}/>}</group>;
}

export function LivingHomePlan({snapshot,reduced}:{snapshot:SimulationSnapshot;reduced:boolean}){
  const state=householdState(snapshot,reduced);
  return <g aria-label="Decorative household actors">{state.residents.map(p=><circle key={p.id} data-ambient-actor={p.id} data-ambient-activity={p.activity} cx={p.x} cy={p.z} r={.19} fill={p.shirt} stroke="#f4e3bf" strokeWidth={.04}/>)}{state.pet&&<circle data-ambient-actor="pet" cx={state.pet.x} cy={state.pet.z} r={.14} fill="#bca187" stroke="#f4e3bf" strokeWidth={.035}/>}</g>;
}
