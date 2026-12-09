import { useMemo, useRef } from "react";
import { CatmullRomCurve3, Vector3, type Mesh } from "three";
import { Line, RoundedBox } from "@react-three/drei";
import { robotFinish as f } from "./robotDesign";

type Point=[number,number,number];
export type PortName="power"|"left"|"right"|"lidar"|"blower"|"brush";
const names:PortName[]=["power","left","right","lidar","blower","brush"];
// Local coordinates on the right edge of the controller PCB.
export const portZ:Record<PortName,number>={power:-.325,left:-.195,right:-.065,lidar:.065,blower:.195,brush:.325};
const colors:Record<PortName,string>={power:"#dc6958",left:"#72bc98",right:"#70b5dc",lidar:"#e4bf70",blower:"#bb9cdd",brush:"#db9c65"};
export const portLabels:Record<PortName,string>={power:"تغذیه",left:"موتور چپ",right:"موتور راست",lidar:"LiDAR",blower:"فن مکش",brush:"برس کناری"};
export const boardWorld=(p:number):Point=>[-.41,.31+.63*p,-.20];
export function portPosition(name:PortName):Point{return [.643,.103,portZ[name]];}
export function targetPosition(name:PortName,p:number):Point{
  const battery=.13-.18*p,drive=-.08-.91*p,bin=.13-.40*p;
  switch(name){
    case "power":return [.72+.48*p,battery+.145,-.62];
    case "left":return [-.82,drive+.055,.16];
    case "right":return [.82,drive+.055,.16];
    case "lidar":return [0,.88+2.25*p-.10,0];
    case "blower":return [.69,bin+.12,.72+.65*p+.13];
    case "brush":return [-.91,-.35-1.50*p+.045,.78];
  }
}

function Port({name}:{name:PortName}){
  const pos=portPosition(name);
  const marker=useRef<Mesh>(null);
  return <group position={[.57,.078,portZ[name]]}>
    <RoundedBox args={[.13,.09,.102]} radius={.012} smoothness={2}><meshStandardMaterial color="#e1ddd1" roughness={.73}/></RoundedBox>
    <mesh ref={marker} position={[pos[0]-.57,pos[1]-.078,0]} onAfterRender={r=>{
      if(marker.current)r.domElement.dataset["robotPort"+name[0].toUpperCase()+name.slice(1)]=marker.current.getWorldPosition(new Vector3()).toArray().join(",");
      r.domElement.dataset.robotBoardDetailRendered="true";
    }}>
      <boxGeometry args={[.014,.042,.062]}/><meshStandardMaterial color={colors[name]} roughness={.67}/>
    </mesh>
    {[-1,1].map(side=><mesh key={side} position={[-.078,-.027,side*.025]}><boxGeometry args={[.045,.012,.014]}/><meshStandardMaterial color="#d5b875" metalness={.65} roughness={.38}/></mesh>)}
  </group>;
}

/** Functional groups are illustrative component packages, not a routed PCB
 * or a validated electrical circuit. The outline fits the existing board. */
export function ControllerDetails(){
  const traces=useMemo(()=>names.map((name,i)=>[[.48,.041,portZ[name]],[.36,.041,portZ[name]],[.25,.041,-.30+i*.11],[-.17,.041,-.30+i*.11]] as Point[]),[]);
  return <>
    {names.map(name=><Port key={name} name={name}/>)}
    {traces.map((points,i)=><Line key={i} points={points} color="#c6ad72" lineWidth={1}/>)}
    <group position={[-.11,.075,.22]}>
      <RoundedBox args={[.23,.07,.22]} radius={.015} smoothness={2} onAfterRender={r=>{r.domElement.dataset.robotMotorDriverRendered="true";}}><meshStandardMaterial color="#26363c" roughness={.56}/></RoundedBox>
      {[-1,1].flatMap(side=>Array.from({length:5},(_,i)=><mesh key={side+":"+i} position={[side*.13,-.028,(i-2)*.034]}><boxGeometry args={[.05,.012,.015]}/><meshStandardMaterial color="#c9bb8a" metalness={.55}/></mesh>))}
      <mesh position={[0,.041,0]}><boxGeometry args={[.13,.012,.12]}/><meshStandardMaterial color="#93a1ab" metalness={.65}/></mesh>
    </group>
    <group position={[.14,.078,-.23]}>
      <mesh onAfterRender={r=>{r.domElement.dataset.robotPowerStageRendered="true";}}><boxGeometry args={[.16,.08,.15]}/><meshStandardMaterial color="#354a50" roughness={.65}/></mesh>
      <mesh position={[0,.045,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.035,.059,24]}/><meshStandardMaterial color="#c4a06b" metalness={.5}/></mesh>
      {[-1,1].map(side=><mesh key={side} position={[side*.11,-.025,0]}><boxGeometry args={[.038,.018,.10]}/><meshStandardMaterial color="#c9b57e" metalness={.5}/></mesh>)}
    </group>
    {Array.from({length:6},(_,i)=><group key={i} position={[-.48+i*.16,.052,.365]}>
      <mesh><boxGeometry args={[.057,.027,.039]}/><meshStandardMaterial color={i%2?"#48545a":"#ae9a77"} roughness={.8}/></mesh>
      {[-1,1].map(side=><mesh key={side} position={[side*.033,0,0]}><boxGeometry args={[.012,.025,.039]}/><meshStandardMaterial color="#d9cbb0" metalness={.6}/></mesh>)}
    </group>)}
  </>;
}

function Lead({points,color,marker}:{points:Point[];color:string;marker?:string}){
  const curve=useMemo(()=>new CatmullRomCurve3(points.map(p=>new Vector3(...p))),[points]);
  const mesh=useRef<Mesh>(null);
  return <mesh ref={mesh} onAfterRender={r=>{
    if(!marker||!mesh.current)return;
    r.domElement.dataset.robotHarnessRendered="true";
    r.domElement.dataset[marker]=mesh.current.localToWorld(curve.getPoint(0)).toArray().join(",");
    r.domElement.dataset[marker.replace(/Start$/,"End")]=mesh.current.localToWorld(curve.getPoint(1)).toArray().join(",");
  }}>
    <tubeGeometry args={[curve,28,.014,6,false]}/><meshStandardMaterial color={color} roughness={.71}/>
  </mesh>;
}

/** The schematic bundle terminates at the same coordinate as every actual
 * color-coded connector. Exploded cables are illustrative, not cable lengths. */
export function ElectronicsHarness({progress:p,cutaway=false}:{progress:number;cutaway?:boolean}){
  const board=boardWorld(p);
  return <group>{names.filter(name=>!cutaway||name!=="lidar").map((name,i)=>{
    const local=portPosition(name);
    const start:Point=[board[0]+local[0],board[1]+local[1],board[2]+local[2]];
    const end=targetPosition(name,p);
    const mid:Point=[.46+(i%3)*.06,start[1]-.13,start[2]+.025];
    const approach:Point=[end[0]+.10,end[1]+.10,end[2]+.04];
    return <group key={name}>
      <Lead points={[start,mid,approach,end]} color={colors[name]} marker={"robotHarness"+name[0].toUpperCase()+name.slice(1)+"Start"}/>
      <Lead points={[[start[0],start[1]-.021,start[2]], [mid[0],mid[1]-.025,mid[2]-.03],[approach[0],approach[1]-.025,approach[2]-.03],[end[0],end[1]-.021,end[2]]]} color="#404b54"/>
    </group>;
  })}</group>;
}

export function Terminal({name,position}:{name:PortName;position:Point}){
  const terminal=useRef<Mesh>(null);
  return <group position={position}>
    <RoundedBox ref={terminal} args={[.085,.06,.076]} radius={.012} smoothness={2} onAfterRender={r=>{
      const marker="robotTerminal"+name[0].toUpperCase()+name.slice(1);
      r.domElement.dataset[marker+"Rendered"]="true";
      if(terminal.current)r.domElement.dataset[marker+"World"]=terminal.current.getWorldPosition(new Vector3()).toArray().join(",");
    }}>
      <meshStandardMaterial color={colors[name]} roughness={.65}/>
    </RoundedBox>
  </group>;
}
