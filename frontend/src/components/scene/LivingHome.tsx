import { useMemo, useRef } from "react";
import { Vector3, Quaternion, type Group, type Mesh } from "three";
import { RoundedBox } from "@react-three/drei";
import type { SimulationSnapshot } from "../../types";
import { kitchenActivity, type KitchenActivity } from "./kitchenActivity";

import { petMotion, type PetMotion } from "./petMotion";
import {petLeg,petTail,pawOrder,petGeometry} from "./petGait";
import { activityLeg, gaitGeometry as gait, type WalkProgress } from "./groundedGait";
import {residentPosture} from "./actorPosture";
import {turningLeg,type TurnProgress} from "./turningGait";
import {readerSeatRise,seatedRiseLeg,type SeatRise} from "./seatRise";
import {attentionYaw} from "./householdAttention";
import { seatedInteraction, solveArm, kitchenHandTarget, bookGeometry,bookGripLocal,laptopGeometry,type ArmPose, type Point3 } from "./householdInteraction";
type Activity="tv"|"laptop"|"reading"|"kitchen";
type Resident={id:string;activity:Activity;x:number;z:number;seat:number;heading:number;shirt:string;skin:string;hair:string;attention:number;rise?:SeatRise};
type Household={kitchen:KitchenActivity|null;residents:Resident[];pet:PetMotion|null;time:number};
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
    residents.push({id:"resident-"+(i+1),activity,x,z,seat,heading,shirt:palette[i],skin:skin[i],hair:hair[i],attention:0});
  };
  if(sofa){
    add("tv",sofa.x+sofa.width*.25,sofa.y+sofa.height*.72,.4025);
    if(kitchen)add("kitchen",kitchen.x,kitchen.z,0,kitchen.heading);
    else {
      add("reading",sofa.x+sofa.width*.75,sofa.y+sofa.height*.72,.4025);
      const rise=readerSeatRise(w,t);
      if(rise){const p=residents[residents.length-1];p.rise=rise;p.x=rise.x;p.z=rise.z;}
    }
  }
  if(bed){
    add("laptop",bed.x+bed.width-.10,bed.y+bed.height*.72,.5275,Math.PI/2);
  }else if(chair){
    add("laptop",chair.x+chair.width*.5,chair.y+chair.height*.72,.4025);
  }
  const viewer=residents.find(p=>p.activity==="tv");
  const walker=residents.find(p=>p.activity==="kitchen");
  if(viewer&&walker&&kitchen&&kitchen.preparationWeight<.01){
    viewer.attention=attentionYaw(w,viewer,walker,reduced);
    walker.attention=attentionYaw(w,walker,viewer,reduced);
  }
  const pet=petMotion(snapshot,reduced);
  return {residents,pet,time:t,kitchen};
}

/** Shared original stylized head. All detail is attached to one animated
 * head transform, with no external assets or independent wall-clock timer. */
function ResidentHead({person:p,height,time,pitch=0,yaw=0}:{person:Resident;height:number;time:number;pitch?:number;yaw?:number}){
  const head=useRef<Group>(null);
  const cycle=(time+Number(p.id.slice(-1))*.83)%4.8;
  const blink=Math.max(.12,1-.88*Math.max(0,1-Math.abs(cycle-4.45)/.15));
  return <group ref={head} position={[0,height,.01]} rotation={[pitch,yaw,0]}>
    <mesh castShadow scale={[.92,1.10,.94]} onAfterRender={r=>{r.domElement.dataset["ambientResidentFace"+p.id.slice(-1)]="rendered";if(head.current)r.domElement.dataset["ambientHeadYaw"+p.id.slice(-1)]=head.current.rotation.y.toFixed(5);}}>
      <sphereGeometry args={[.122,24,16]}/><meshStandardMaterial color={p.skin} roughness={.8}/>
    </mesh>
    <mesh position={[0,.045,-.038]} scale={[1,.68,.90]}><sphereGeometry args={[.126,24,14]}/><meshStandardMaterial color={p.hair} roughness={.94}/></mesh>
    {[-1,1].map(side=><group key={side}>
      <mesh position={[side*.107,-.013,-.009]} scale={[.026,.041,.022]}><sphereGeometry args={[1,12,10]}/><meshStandardMaterial color={p.skin} roughness={.82}/></mesh>
      <mesh position={[side*.043,.012,.102]} scale={[.025,.012*blink,.010]}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#eee5d9" roughness={.64}/></mesh>
      <mesh position={[side*.043,.012,.112]} scale={[.009,.010*blink,.005]}><sphereGeometry args={[1,10,8]}/><meshStandardMaterial color="#352e2b" roughness={.58}/></mesh>
      <mesh position={[side*.044,.035,.103]} rotation={[0,side*.12,side*.07]}><boxGeometry args={[.046,.009,.009]}/><meshStandardMaterial color={p.hair} roughness={.9}/></mesh>
    </group>)}
    <mesh position={[0,-.013,.111]} scale={[.019,.028,.022]}><sphereGeometry args={[1,12,10]}/><meshStandardMaterial color={p.skin} roughness={.83}/></mesh>
    <mesh position={[0,-.050,.102]} scale={[.027,.007,.008]}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#83594c" roughness={.86}/></mesh>
  </group>;
}
function ArmSegment({from,to,radius,color}:{from:Point3;to:Point3;radius:number;color:string}){
  const a=new Vector3(...from),b=new Vector3(...to),direction=b.clone().sub(a);
  const length=direction.length();
  const orientation=new Quaternion().setFromUnitVectors(new Vector3(0,1,0),direction.normalize());
  return <mesh position={a.add(b).multiplyScalar(.5)} quaternion={orientation}>
    <capsuleGeometry args={[radius,Math.max(.01,length-2*radius),4,10]}/><meshStandardMaterial color={color} roughness={.88}/>
  </mesh>;
}
function ReachingArm({person:p,side,pose,prop,weight=1}:{person:Resident;side:number;pose:ArmPose;prop?:"remote"|"utensil";weight?:number}){
  const hand=useRef<Mesh>(null);
  return <group>
    <ArmSegment from={pose.shoulder} to={pose.elbow} radius={.055} color={p.shirt}/>
    <ArmSegment from={pose.elbow} to={pose.hand} radius={.042} color={p.skin}/>
    <mesh ref={hand} position={pose.hand} scale={[.040,.033,.049]} onAfterRender={r=>{
      if(!hand.current)return;
      const point=hand.current.getWorldPosition(new Vector3());
      r.domElement.dataset["ambientHand"+p.id.slice(-1)+(side<0?"Left":"Right")]=point.toArray().map(v=>v.toFixed(5)).join(",");
    }}><sphereGeometry args={[1,14,10]}/><meshStandardMaterial color={p.skin} roughness={.82}/></mesh>
    {prop==="remote"&&<group position={pose.hand}>
      <RoundedBox args={[.044,.018,.105]} radius={.006} smoothness={2} position={[0,.017,.025]} onAfterRender={r=>{r.domElement.dataset.ambientRemoteRendered="true";}}><meshStandardMaterial color="#222d37" roughness={.7}/></RoundedBox>
      <mesh position={[0,.028,.055]}><sphereGeometry args={[.008,10,8]}/><meshStandardMaterial color="#d78371" roughness={.7}/></mesh>
    </group>}
    {prop==="utensil"&&weight>.95&&<group position={pose.hand}>
      <mesh position={[0,0,.045]}><boxGeometry args={[.021,.021,.075]}/><meshStandardMaterial color="#554232" roughness={.85}/></mesh>
      <mesh position={[0,-.015,.12]} onAfterRender={r=>{r.domElement.dataset.ambientUtensilRendered="true";}}><boxGeometry args={[.012,.025,.10]}/><meshStandardMaterial color="#bdc6c7" metalness={.55} roughness={.45}/></mesh>
    </group>}
  </group>;
}
/** Shared book geometry for seated fallback and rising reader. The render
 * markers are actual leaf-local anchors transformed by the submitted meshes. */
function ReaderBook({pageAngle}:{pageAngle:number}){
  const left=useRef<Mesh>(null),right=useRef<Group>(null),point=useMemo(()=>new Vector3(),[]);
  return <group position={bookGeometry.position} rotation={[bookGeometry.tilt,0,0]}>
    <mesh ref={left} position={[bookGeometry.leftCenter,0,0]} rotation={[0,0,bookGeometry.leftAngle]} onAfterRender={r=>{
      if(!left.current)return;
      point.set(...bookGripLocal.left);left.current.localToWorld(point);
      r.domElement.dataset.ambientBookGripLeft=point.toArray().map(n=>n.toFixed(5)).join(",");
    }}><boxGeometry args={[.16,.024,.20]}/><meshStandardMaterial color="#e1d7bc" roughness={.9}/></mesh>
    <mesh position={[.08,0,0]} rotation={[0,0,.12]}><boxGeometry args={[.16,.024,.20]}/><meshStandardMaterial color="#e1d7bc" roughness={.9}/></mesh>
    <group ref={right} position={[0,bookGeometry.pageLift,0]} rotation={[0,0,pageAngle]}>
      <mesh position={[.076,0,0]} onAfterRender={r=>{
        r.domElement.dataset.ambientBookPage=pageAngle.toFixed(5);
        if(!right.current)return;
        point.set(...bookGripLocal.right);right.current.localToWorld(point);
        r.domElement.dataset.ambientBookGripRight=point.toArray().map(n=>n.toFixed(5)).join(",");
      }}><boxGeometry args={[.15,.003,.195]}/><meshStandardMaterial color="#f0e5cf" roughness={.95}/></mesh>
    </group>
  </group>;
}
function ResidentModel({person,time}:{person:Resident;time:number}){
  const root=useRef<Group>(null);
  const p=person,activity=p.activity==="kitchen"?"reading":p.activity;
  const interaction=seatedInteraction(activity,time,1);
  return <group ref={root} position={[p.x,p.seat,p.z]} rotation={[0,p.heading,0]}>
    <RoundedBox castShadow args={[.34,.40,.22]} radius={.065} smoothness={3} position={[0,.30,-.015]} onAfterRender={r=>{
      if(!root.current)return;
      const point=root.current.getWorldPosition(new Vector3());
      r.domElement.dataset["ambientResident"+p.id.slice(-1)]=[p.activity,point.x.toFixed(5),point.y.toFixed(5),point.z.toFixed(5)].join(",");
    }}><meshStandardMaterial color={p.shirt} roughness={.88}/></RoundedBox>
    <mesh position={[0,.58,0]}><cylinderGeometry args={[.055,.065,.09,16]}/><meshStandardMaterial color={p.skin} roughness={.8}/></mesh>
    <ResidentHead person={p} height={.72} time={time} pitch={p.activity==="tv"?.03:.24} yaw={Math.sin(time*.7)*.07+p.attention}/>
    <mesh position={[0,.512,.103]} rotation={[0,0,Math.PI/4]}><boxGeometry args={[.085,.085,.014]}/><meshStandardMaterial color="#ded9ce" roughness={.95}/></mesh>
    {[-1,1].map(side=><group key={side}>
      <RoundedBox args={[.145,.145,.32]} radius={.04} smoothness={2} position={[side*.096,.067,.145]}><meshStandardMaterial color="#354553" roughness={.9}/></RoundedBox>
      <RoundedBox args={[.128,p.seat-.035,.135]} radius={.04} smoothness={2} position={[side*.096,.0725-p.seat/2,.27]}><meshStandardMaterial color="#354553" roughness={.9}/></RoundedBox>
      <RoundedBox args={[.14,.085,.23]} radius={.028} smoothness={2} position={[side*.096,-p.seat+.052,.32]}><meshStandardMaterial color="#27313a" roughness={.85}/></RoundedBox>
      <ReachingArm person={p} side={side} pose={solveArm([side*.195,.42,.015],seatedInteraction(activity,time,side).target,side)} prop={activity==="tv"&&side>0?"remote":undefined}/>
    </group>)}
    {p.activity==="laptop"&&<group position={laptopGeometry.position}>
      <RoundedBox args={[.30,.025,.23]} radius={.008} smoothness={2}><meshStandardMaterial color="#8998a1" metalness={.35} roughness={.6}/></RoundedBox>
      <mesh position={[0,.103,.106]} rotation={[-.15,0,0]}><boxGeometry args={[.30,.20,.018]}/><meshStandardMaterial color="#415f73" emissive="#234a67" emissiveIntensity={.35}/></mesh>
      <group position={[0,.014,-.015]}>
        {[-1,0,1].map(row=><mesh key={row} position={[0,0,row*.037]}><boxGeometry args={[.244,.006,laptopGeometry.keyDepth]}/><meshStandardMaterial color="#354553" roughness={.75}/></mesh>)}
      </group>
      <mesh position={[0,.021,-.088]}><boxGeometry args={[.095,.004,.046]}/><meshStandardMaterial color="#6e7c86" roughness={.75}/></mesh>
      <group position={[0,.103,.095]} rotation={[-.15,0,0]}>
        <mesh onAfterRender={r=>{r.domElement.dataset.ambientLaptopScreen="rendered";}}><planeGeometry args={[.26,.15]}/><meshBasicMaterial color="#233a51" side={2}/></mesh>
        {[-1,0,1].map(i=><mesh key={i} position={[-.035,i*.036,-.002]}><planeGeometry args={[.16+(i+1)*.025,.015]}/><meshBasicMaterial color={i===0?"#a8c9d4":"#6293ad"} side={2}/></mesh>)}
      </group>
    </group>}
    {p.activity==="reading"&&<ReaderBook pageAngle={interaction.pageAngle}/>} 
  </group>;
}
function RisingReader({person:p,time}:{person:Resident;time:number}){
  const rise=p.rise!,root=useRef<Group>(null),pelvis=useRef<Mesh>(null),point=useMemo(()=>new Vector3(),[]);
  const interaction=seatedInteraction("reading",time,1);
  // Upper body, book and arm targets share a single authored pivot.
  return <group ref={root} position={[rise.x,0,rise.z]}>
    {[-1,1].map(side=><ReaderLeg key={side} side={side} rise={rise}/>)}
    <RoundedBox ref={pelvis} args={[.31,.14,.21]} radius={.04} smoothness={3} position={[0,rise.hipHeight,0]} onAfterRender={r=>{
      if(!root.current||!pelvis.current)return;
      root.current.getWorldPosition(point);
      r.domElement.dataset.ambientResident2=["reading",point.x.toFixed(5),rise.hipHeight.toFixed(5),point.z.toFixed(5)].join(",");
      pelvis.current.getWorldPosition(point);
      r.domElement.dataset.ambientReaderHip=point.toArray().map(n=>n.toFixed(5)).join(",");
      r.domElement.dataset.ambientReaderPhase=rise.phase;
    }}><meshStandardMaterial color="#354553" roughness={.9}/></RoundedBox>
    <group position={[0,rise.hipHeight,0]} rotation={[rise.lean,0,0]}>
      <group position={[0,-.07,0]}>
        <RoundedBox castShadow args={[.34,.40,.22]} radius={.065} smoothness={3} position={[0,.30,-.015]}><meshStandardMaterial color={p.shirt} roughness={.88}/></RoundedBox>
        <mesh position={[0,.58,0]}><cylinderGeometry args={[.055,.065,.09,16]}/><meshStandardMaterial color={p.skin} roughness={.8}/></mesh>
        <ResidentHead person={p} height={.72} time={time} pitch={.24} yaw={Math.sin(time*.7)*.07}/>
        {[-1,1].map(side=><ReachingArm key={side} person={p} side={side} pose={solveArm([side*.195,.42,.015],seatedInteraction("reading",time,side).target,side)}/>)}
        <ReaderBook pageAngle={interaction.pageAngle}/>
      </group>
    </group>
  </group>;
}
function ReaderLeg({side,rise}:{side:number;rise:SeatRise}){
  const p=seatedRiseLeg(rise,side),shoe=useRef<Mesh>(null),point=useMemo(()=>new Vector3(),[]);
  return <group>
    <ArmSegment from={p.hip} to={p.knee} radius={.065} color="#354553"/>
    <ArmSegment from={p.knee} to={p.ankle} radius={.055} color="#354553"/>
    <RoundedBox ref={shoe} args={[.14,gait.shoeHeight,.20]} radius={.028} smoothness={2} position={p.shoe} onAfterRender={r=>{
      if(!shoe.current)return;
      shoe.current.getWorldPosition(point);
      r.domElement.dataset[side<0?"ambientReaderShoeLeft":"ambientReaderShoeRight"]=point.toArray().map(n=>n.toFixed(5)).join(",");
    }}><meshStandardMaterial color="#27313a" roughness={.85}/></RoundedBox>
  </group>;
}
function GroundedLeg({side,stride,walk}:{side:number;stride:number;walk?:WalkProgress}){
  const pose=activityLeg(stride,side,walk),shoe=useRef<Mesh>(null);
  return <group position={[side*.096,gait.hipHeight,0]} rotation={[pose.hip,0,0]}>
    <mesh position={[0,-gait.thigh/2,0]}><capsuleGeometry args={[.065,gait.thigh-.13,4,10]}/><meshStandardMaterial color="#354553" roughness={.9}/></mesh>
    <group position={[0,-gait.thigh,0]} rotation={[pose.knee,0,0]}>
      <mesh position={[0,-gait.shin/2,0]}><capsuleGeometry args={[.055,gait.shin-.11,4,10]}/><meshStandardMaterial color="#354553" roughness={.9}/></mesh>
      <group position={[0,-gait.shin,0]} rotation={[pose.ankle,0,0]}>
        <RoundedBox ref={shoe} args={[.14,gait.shoeHeight,.20]} radius={.028} smoothness={2} position={[0,-gait.shoeOffset,.045]} onAfterRender={r=>{
          if(!shoe.current)return;
          const center=shoe.current.getWorldPosition(new Vector3());
          r.domElement.dataset[side<0?"ambientSoleLeft":"ambientSoleRight"]=(center.y-gait.shoeHeight/2).toFixed(5);
          r.domElement.dataset[side<0?"ambientFootLeft":"ambientFootRight"]=center.toArray().map(v=>v.toFixed(5)).join(",");
        }}><meshStandardMaterial color="#27313a" roughness={.85}/></RoundedBox>
      </group>
    </group>
  </group>;
}
function TurningLeg({side,turn}:{side:number;turn:TurnProgress}){
  const pose=turningLeg(turn,side),shoe=useRef<Mesh>(null),point=useMemo(()=>new Vector3(),[]);
  return <group>
    <ArmSegment from={pose.hip} to={pose.knee} radius={.065} color="#354553"/>
    <ArmSegment from={pose.knee} to={pose.ankle} radius={.055} color="#354553"/>
    <RoundedBox ref={shoe} args={[.14,gait.shoeHeight,.20]} radius={.028} smoothness={2} position={pose.shoe} rotation={[0,pose.yaw,0]} onAfterRender={r=>{
      if(!shoe.current)return;
      shoe.current.getWorldPosition(point);
      r.domElement.dataset[side<0?"ambientSoleLeft":"ambientSoleRight"]=(point.y-gait.shoeHeight/2).toFixed(5);
      r.domElement.dataset[side<0?"ambientFootLeft":"ambientFootRight"]=point.toArray().map(v=>v.toFixed(5)).join(",");
      r.domElement.dataset[side<0?"ambientTurnSupportLeft":"ambientTurnSupportRight"]=String(pose.support);
      r.domElement.dataset[side<0?"ambientTurnYawLeft":"ambientTurnYawRight"]=String(pose.yaw);
    }}><meshStandardMaterial color="#27313a" roughness={.85}/></RoundedBox>
  </group>;
}
function KitchenResident({person:p,activity:a}:{person:Resident;activity:KitchenActivity}){
  const root=useRef<Group>(null);
  const cooking=a.preparationWeight,posture=residentPosture(a);

  return <group ref={root} position={[a.x,0,a.z]} rotation={[0,a.heading,0]}>
    <group position={[0,.85,0]} rotation={[posture.pitch,posture.yaw,posture.roll]}><group position={[0,-.85,0]}>
    <RoundedBox castShadow args={[.34,.43,.22]} radius={.065} smoothness={3} position={[0,1.10,0]} onAfterRender={r=>{
      if(!root.current)return;
      const point=root.current.getWorldPosition(new Vector3());
      r.domElement.dataset["ambientResident"+p.id.slice(-1)]=["kitchen",point.x.toFixed(5),point.y.toFixed(5),point.z.toFixed(5)].join(",");
      r.domElement.dataset.ambientKitchenPhase=a.phase;
      r.domElement.dataset.ambientKitchenStride=String(a.stride);
      r.domElement.dataset.ambientUpperBody=[posture.pitch,posture.yaw,posture.roll,posture.headYaw].map(v=>v.toFixed(5)).join(",");
    }}><meshStandardMaterial color={p.shirt} roughness={.87}/></RoundedBox>
    <mesh position={[0,1.365,0]}><cylinderGeometry args={[.055,.065,.09,16]}/><meshStandardMaterial color={p.skin} roughness={.8}/></mesh>
    <ResidentHead person={p} height={1.51} time={a.time} pitch={.22*cooking} yaw={Math.sin(a.time*.8)*.055*(1-cooking)+posture.headYaw+p.attention}/>
    <mesh position={[0,1.32,.103]} rotation={[0,0,Math.PI/4]}><boxGeometry args={[.075,.075,.014]}/><meshStandardMaterial color="#ded9ce" roughness={.95}/></mesh>
    <RoundedBox args={[.25,.34,.025]} radius={.01} smoothness={2} position={[0,1.06,.12]}><meshStandardMaterial color="#d4c7a8" roughness={.95}/></RoundedBox>
    {[-1,1].map(side=><ReachingArm key={side} person={p} side={side} pose={solveArm([side*.195,1.24,0],kitchenHandTarget(cooking,posture.armStride,a.time,side),side)} prop={side>0?"utensil":undefined} weight={cooking}/>)}
    </group></group>
    <RoundedBox args={[.31,.14,.21]} radius={.04} smoothness={3} position={[0,.85,0]}><meshStandardMaterial color="#354553" roughness={.9}/></RoundedBox>
    {[-1,1].map(side=>a.turn?<TurningLeg key={side} side={side} turn={a.turn}/>:<GroundedLeg key={side} side={side} stride={a.stride} walk={a.walk}/>)}
  </group>;
}
function KitchenProps({snapshot}:{snapshot:SimulationSnapshot}){
  const counter=snapshot.world.obstacles.find(o=>o.id==="kitchen-counter");
  if(!counter)return null;
  return <group position={[counter.x+counter.width*.85,.902,counter.y+counter.height-.15]}>
    <RoundedBox args={[.16,.018,.23]} radius={.008} smoothness={2} onAfterRender={r=>{r.domElement.dataset.ambientKitchenPropsRendered="true";}}><meshStandardMaterial color="#a47c51" roughness={.8}/></RoundedBox>
    {[-1,1].map(side=><mesh key={side} position={[0,.036,side*.065]}><sphereGeometry args={[.034,12,10]}/><meshStandardMaterial color={side<0?"#bc6545":"#81994d"} roughness={.7}/></mesh>)}

  </group>;
}
function CatPaw({pet,side,end}:{pet:PetMotion;side:number;end:number}){
  const pose=petLeg(pet.walk,pet.crouch,side,end),paw=useRef<Mesh>(null);
  const point=useMemo(()=>new Vector3(),[]);
  const marker="ambientPetPaw"+(side<0?"Left":"Right")+(end<0?"Rear":"Front");
  return <group>
    <ArmSegment from={pose.hip} to={pose.joint} radius={.027} color="#aa896e"/>
    <ArmSegment from={pose.joint} to={pose.paw} radius={.023} color="#b99b80"/>
    <mesh ref={paw} position={pose.paw} scale={[.028,petGeometry.pawHeight,.039]} castShadow onAfterRender={r=>{
      if(paw.current){
        paw.current.getWorldPosition(point);
        r.domElement.dataset[marker]=[point.x,point.y,point.z].map(n=>n.toFixed(5)).join(",");
        r.domElement.dataset[marker+"Support"]=String(pose.foot.support);
      }
    }}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#d1b49a" roughness={.95}/></mesh>
  </group>;
}
function Cat({pet}:{pet:NonNullable<Household["pet"]>}){
  const root=useRef<Group>(null),expression=pet.expression;
  const tail=petTail(pet.crouch,pet.tail),tailTip=useRef<Mesh>(null),tip=useMemo(()=>new Vector3(),[]);
  return <group ref={root} position={[pet.x,0,pet.z]} rotation={[0,pet.heading,0]}>
    <mesh castShadow position={[0,.19-.065*pet.crouch,0]} scale={[.13*expression.breath,.14*expression.breath,.24]} onAfterRender={r=>{
      if(!root.current)return;
      const p=root.current.getWorldPosition(new Vector3());
      r.domElement.dataset.ambientPetPosition=[p.x.toFixed(5),p.z.toFixed(5)].join(",");
      r.domElement.dataset.ambientPetPhase=pet.phase;
      r.domElement.dataset.ambientPetCrouch=String(pet.crouch);
      r.domElement.dataset.ambientPetHeading=String(root.current.rotation.y);
      r.domElement.dataset.ambientPetExpression=[expression.breath,expression.headYaw,expression.headPitch,expression.eye,expression.ear].map(v=>v.toFixed(5)).join(",");
    }}><sphereGeometry args={[1,20,14]}/><meshStandardMaterial color="#aa896e" roughness={.93}/></mesh>
    <group position={[0,.25-.035*pet.crouch,.19]} rotation={[expression.headPitch,expression.headYaw,0]}>
      <mesh><sphereGeometry args={[.11,18,14]}/><meshStandardMaterial color="#bca187" roughness={.91}/></mesh>
      {[-1,1].map(side=><group key={side}>
        <mesh position={[side*.065,.10,0]} rotation={[0,expression.ear,-side*.22]}><coneGeometry args={[.047,.10,4]}/><meshStandardMaterial color="#9d7b64" roughness={.94}/></mesh>
        <mesh position={[side*.045,.015,.096]} scale={[.017,.020*expression.eye,.009]}><sphereGeometry args={[1,10,8]}/><meshStandardMaterial color="#526f43" roughness={.45}/></mesh>
        <mesh position={[side*.034,-.036,.092]} scale={[.045,.032,.030]}><sphereGeometry args={[1,12,8]}/><meshStandardMaterial color="#dfc7ac" roughness={.9}/></mesh>
      </group>)}
      <mesh position={[0,-.017,.119]}><sphereGeometry args={[.015,10,8]}/><meshStandardMaterial color="#784d47" roughness={.85}/></mesh>
    </group>
    {pawOrder.map(([side,end])=><CatPaw key={side+":"+end} pet={pet} side={side} end={end}/>)}
    {tail.slice(1).map((p,i)=><group key={i}>
      <ArmSegment from={tail[i]} to={p} radius={.025-i*.004} color="#a18067"/>
      <mesh position={p} ref={i===2?tailTip:undefined} onAfterRender={r=>{
        if(i===2&&tailTip.current){
          tailTip.current.getWorldPosition(tip);
          r.domElement.dataset.ambientPetTailTip=tip.toArray().map(n=>n.toFixed(5)).join(",");
        }
      }}><sphereGeometry args={[.025-i*.004,10,8]}/><meshStandardMaterial color="#a18067" roughness={.92}/></mesh>
    </group>)}
  </group>;
}
export function LivingHome({snapshot,reduced}:{snapshot:SimulationSnapshot;reduced:boolean}){
  const state=useMemo(()=>householdState(snapshot,reduced),[snapshot,reduced]);
  return <group>{state.residents.map(person=>person.activity==="kitchen"&&state.kitchen?<KitchenResident key={person.id} person={person} activity={state.kitchen}/>:person.rise?<RisingReader key={person.id} person={person} time={state.time}/>:<ResidentModel key={person.id} person={person} time={state.time}/>)}{state.kitchen&&<KitchenProps snapshot={snapshot}/>} {state.pet&&<Cat pet={state.pet}/>}</group>;
}

export function LivingHomePlan({snapshot,reduced}:{snapshot:SimulationSnapshot;reduced:boolean}){
  const state=householdState(snapshot,reduced);
  return <g aria-label="Decorative household actors">{state.residents.map(p=><g key={p.id}><circle data-ambient-actor={p.id} data-ambient-activity={p.activity} data-ambient-reader-phase={p.rise?.phase} cx={p.x} cy={p.z} r={.19} fill={p.shirt} stroke="#f4e3bf" strokeWidth={.04}/><line x1={p.x} y1={p.z} x2={p.x+Math.sin(p.heading)*.16} y2={p.z+Math.cos(p.heading)*.16} stroke="#f4e3bf" strokeWidth={.035}/></g>)}{state.pet&&<circle data-ambient-actor="pet" data-ambient-phase={state.pet.phase} cx={state.pet.x} cy={state.pet.z} r={.14} fill="#bca187" stroke="#f4e3bf" strokeWidth={.035}/>}</g>;
}
