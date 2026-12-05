import { Component, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { CanvasTexture, Object3D, PerspectiveCamera, RepeatWrapping, Shape, SRGBColorSpace, Vector3, type InstancedMesh } from "three";
import "./homeScene.css";
import LiveVacuum from "./LiveVacuum";
import SensorConsole from "./SensorConsole";
import "./sensorConsole.css";
import { Grid, Line, OrbitControls, RoundedBox } from "@react-three/drei";
import type { RangeReading, SimulationSnapshot } from "../types";

type RoomSceneProps = {
  snapshot: SimulationSnapshot | null;
  selectedBeam?: number;
  telemetry?: "default" | "optional";
};

function SensorRays({ snapshot }: { snapshot: SimulationSnapshot }) {
  const pose = snapshot.robot.pose;
  return (
    <>
      {snapshot.sensors.range.filter((_, i, readings) => i % Math.max(1, Math.ceil(readings.length / 30)) === 0).map((reading: RangeReading, index: number) => {
        const angle = pose.heading + reading.angle_rad;
        const endX = pose.x + Math.cos(angle) * reading.distance_m;
        const endY = pose.y + Math.sin(angle) * reading.distance_m;
        return (
          <Line
            key={index}
            points={[[pose.x, 0.12, pose.y], [endX, 0.12, endY]]}
            color={reading.hit ? "#f5a65b" : "#38bdf8"}
            lineWidth={reading.hit ? 1.15 : 0.65}
            transparent
            opacity={reading.hit ? 0.78 : 0.34}
          />
        );
      })}
    </>
  );
}

type Obstacle = SimulationSnapshot["world"]["obstacles"][number];

// The full rectangular Python collision footprint remains visible at floor level.
// Furniture detail is decorative, confined to that exact footprint.
function Furniture({obstacle:o}:{obstacle:Obstacle}) {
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


/** Original geometric carpet ornament; a visual-only flat surface below
 * the actual coverage overlay. No external texture, or rug collision model. */
function HomeRug({apartment=false}:{apartment?:boolean}={}){
  const texture=useMemo(()=>{
    const canvas=document.createElement("canvas");
    canvas.width=1024;canvas.height=768;
    const ctx=canvas.getContext("2d");
    if(!ctx)return null;
    ctx.fillStyle="#753d38";ctx.fillRect(0,0,1024,768);
    for(const [inset,color] of [[15,"#d4bb8e"],[27,"#232e3b"],[51,"#be9767"],[58,"#743e38"],[75,"#d4bb8e"],[81,"#303a43"]] as const){
      ctx.strokeStyle=color;ctx.lineWidth=7;ctx.strokeRect(inset,inset,1024-2*inset,768-2*inset);
    }
    const diamond=(x:number,y:number,r:number,color:string)=>{
      ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y-r);ctx.lineTo(x+r*.75,y);ctx.lineTo(x,y+r);ctx.lineTo(x-r*.75,y);ctx.closePath();ctx.fill();
    };
    for(let y=120;y<690;y+=95)for(let x=130;x<930;x+=95){
      diamond(x,y,29,"#b27b57");diamond(x,y,19,"#313d48");diamond(x,y,8,"#dcc29a");
    }
    for(const [size,color] of [[230,"#d9bd8f"],[210,"#293a49"],[172,"#aa7253"],[145,"#6b3b38"],[98,"#c5a374"],[66,"#263644"]] as const)diamond(512,384,size,color);
    const result=new CanvasTexture(canvas);result.colorSpace=SRGBColorSpace;result.anisotropy=4;return result;
  },[]);
  useEffect(()=>()=>{texture?.dispose();},[texture]);
  return <mesh position={apartment?[2.35,-.060,1.72]:[3.72,-.060,2.52]} rotation={[-Math.PI/2,0,0]} receiveShadow onAfterRender={renderer=>{renderer.domElement.dataset.homeRugRendered="true";}}>
    <planeGeometry args={apartment?[2.65,1.75]:[2.8,2.1]}/><meshStandardMaterial map={texture??undefined} color={texture?"#ffffff":"#753d38"} roughness={1}/>
  </mesh>;
}

function CoverageInstances({snapshot}:{snapshot:SimulationSnapshot}) {
  const mesh=useRef<InstancedMesh>(null);
  const invalidate=useThree(state=>state.invalidate);
  const cells=snapshot.coverage.cleaned_cells,r=snapshot.coverage.resolution_m;
  const capacity=Math.max(1,snapshot.occupancy.columns*snapshot.occupancy.rows,cells.length);
  useLayoutEffect(()=>{
    if(!mesh.current)return;
    const dummy=new Object3D();
    dummy.rotation.x=-Math.PI/2;
    cells.forEach(([col,row],i)=>{
      dummy.position.set((col+.5)*r,-.048,(row+.5)*r);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i,dummy.matrix);
    });
    mesh.current.count=cells.length;
    mesh.current.instanceMatrix.needsUpdate=true;
    mesh.current.computeBoundingSphere();
    invalidate();
  },[cells,r,capacity,invalidate]);
  return <instancedMesh key={capacity} ref={mesh} args={[undefined,undefined,capacity]} frustumCulled={false}>
    <planeGeometry args={[r*.96,r*.96]}/>
    <meshBasicMaterial color="#39c6aa" transparent opacity={.30} depthWrite={false}/>
  </instancedMesh>;
}


/** Floor and exterior walls share the exact backend perimeter.
 * The current orthogonal L-shaped plan has one rectangular exterior cutout. */

const zoneNames:Record<string,string>={living:"نشیمن",kitchen:"آشپزخانه","main-bedroom":"اتاق خواب","guest-bedroom":"اتاق دوم",bathroom:"حمام",wc:"سرویس بهداشتی",hallway:"راهرو"};
const finishColors={wood:"#b29a7c",stone:"#c1bdb1",tile:"#b8d5d5"} as const;
function ZoneSurface({zone}:{zone:NonNullable<SimulationSnapshot["world"]["zones"]>[number]}){
  const texture=useMemo(()=>{
    const canvas=document.createElement("canvas");
    canvas.width=256;canvas.height=256;
    const c=canvas.getContext("2d");
    if(!c)return null;
    c.fillStyle=finishColors[zone.finish];c.fillRect(0,0,256,256);
    // Two-metre material swatch, repeated in world metres. Deterministic
    // local pattern, no network resource or random per-frame changes.
    const spacing=zone.finish==="wood"?32:64;
    const wood=["#bca68a","#a99071","#b49b7c","#c1ac92","#b7a085"];
    const tile=zone.finish==="tile"?["#bfdddd","#c9e2e0","#b1d0d0"]:["#c4c0b5","#d0cbbf","#b9b6ad"];
    if(zone.finish==="wood"){
      for(let y=0;y<256;y+=spacing){
        c.fillStyle=wood[(y/spacing)%wood.length];c.fillRect(0,y,256,spacing);
        for(let j=0;j<7;j++){
          c.strokeStyle=j%2?"#ede0cc45":"#80684d35";c.lineWidth=.6;
          c.beginPath();c.moveTo(0,y+3+j*4);c.bezierCurveTo(85,y+4+j*4,170,y+2+j*4,256,y+3+j*4);c.stroke();
        }
        c.strokeStyle="#806b536b";c.lineWidth=1.3;
        c.beginPath();c.moveTo(0,y);c.lineTo(256,y);c.stroke();
        const joint=(y*3+71)%128;
        for(const x of [joint,joint+128]){c.beginPath();c.moveTo(x,y);c.lineTo(x,y+spacing);c.stroke();}
      }
    }else{
      for(let y=0;y<256;y+=64)for(let x=0;x<256;x+=64){
        c.fillStyle=tile[(x/64+2*y/64)%tile.length];c.fillRect(x,y,64,64);
        c.strokeStyle="#82908d55";c.lineWidth=1.5;c.strokeRect(x,y,64,64);
        c.strokeStyle="#f1f0e844";c.beginPath();c.moveTo(x+2,y+61);c.lineTo(x+61,y+2);c.stroke();
      }
    }
    const t=new CanvasTexture(canvas);t.colorSpace=SRGBColorSpace;t.wrapS=t.wrapT=RepeatWrapping;t.repeat.set(zone.width/2,zone.height/2);t.anisotropy=4;return t;
  },[zone.finish,zone.width,zone.height]);
  useEffect(()=>()=>texture?.dispose(),[texture]);
  return <mesh position={[zone.x+zone.width/2,-.064,zone.y+zone.height/2]} rotation={[-Math.PI/2,0,0]} receiveShadow onAfterRender={renderer=>{renderer.domElement.dataset.roomFinishesRendered="true";}}>
    <planeGeometry args={[zone.width,zone.height]}/><meshStandardMaterial color={texture?"#ffffff":finishColors[zone.finish]} map={texture??undefined} roughness={.93}/>
  </mesh>;
}

function HomeArchitecture({world}:{world:SimulationSnapshot["world"]}){
  const outline=world.floor_outline??[[0,0],[world.width_m,0],[world.width_m,world.height_m],[0,world.height_m]];
  const shapeKey=JSON.stringify(outline);
  const shape=useMemo(()=>{
    const points=JSON.parse(shapeKey) as [number,number][];
    const s=new Shape();
    points.forEach(([x,y],i)=>{if(i===0)s.moveTo(x,-y);else s.lineTo(x,-y);});
    s.closePath();return s;
  },[shapeKey]);
  return <group>
    <mesh position={[0,-.17,0]} rotation={[-Math.PI/2,0,0]} receiveShadow onAfterRender={renderer=>{renderer.domElement.dataset.homeFloorRendered="true";}}>
      <extrudeGeometry args={[shape,{depth:.10,bevelEnabled:false}]}/><meshStandardMaterial color="#a59a87" roughness={.95}/>
    </mesh>
    {world.zones?.map(zone=><ZoneSurface key={zone.room_id} zone={zone}/>)}
    {outline.map(([x,y],i)=>{
      const [nx,ny]=outline[(i+1)%outline.length];
      const dx=nx-x,dy=ny-y,len=Math.hypot(dx,dy);
      return <mesh key={i} position={[(x+nx)/2+.06*dy/len,.40,(y+ny)/2-.06*dx/len]} rotation={[0,-Math.atan2(dy,dx),0]} castShadow receiveShadow>
        <boxGeometry args={[len,.94,.12]}/><meshStandardMaterial color="#c2b9a9" roughness={.95}/>
      </mesh>;
    })}
  </group>;
}

function RobotViewCamera({snapshot}:{snapshot:SimulationSnapshot}){
  const {camera,invalidate,gl}=useThree();
  const {pose,radius_m:radius}=snapshot.robot;
  useLayoutEffect(()=>{
    const dx=Math.cos(pose.heading),dz=Math.sin(pose.heading),height=radius*.82;
    camera.position.set(pose.x+dx*radius*.8,height,pose.y+dz*radius*.8);
    camera.lookAt(pose.x+dx*2,height,pose.y+dz*2);
    camera.updateMatrixWorld();
    gl.domElement.dataset.robotViewPose=[pose.x,pose.y,pose.heading].join(",");
    const direction=camera.getWorldDirection(new Vector3());
    gl.domElement.dataset.robotViewCamera=[...camera.position.toArray(),...direction.toArray()].map(n=>n.toFixed(6)).join(",");
    invalidate();
  },[camera,invalidate,gl,pose.x,pose.y,pose.heading,radius]);
  return null;
}

/** Fit the complete room envelope in the actual logical viewport. Refit on
 * viewport or layout changes, not on each robot tick. Orbit remains interactive. */
function FitRoomCamera({world,top,layout}:{world:SimulationSnapshot["world"];top:boolean;layout:SimulationSnapshot["room_layout"]}){
  const {camera,size,invalidate}=useThree();
  const width=world.width_m,height=world.height_m;
  useLayoutEffect(()=>{
    if(!(camera instanceof PerspectiveCamera)||size.width<=0||size.height<=0)return;
    const center=new Vector3(width/2,0,height/2);
    const normal=(top?new Vector3(0,1,.001):layout==="baseline"||!layout?new Vector3(.56,.96,.75):new Vector3(.52,.9,-.73)).normalize();
    const right=new Vector3(0,1,0).cross(normal).normalize();
    const up=new Vector3().crossVectors(normal,right).normalize();
    const tanV=Math.tan(camera.fov*Math.PI/360);
    const tanH=tanV*size.width/size.height;
    let distance=4;
    for(const x of [-.14,width+.14])for(const y of [-.18,1.55])for(const z of [-.14,height+.14]){
      const corner=new Vector3(x,y,z).sub(center);
      distance=Math.max(distance,corner.dot(normal)+1.12*Math.max(Math.abs(corner.dot(right))/tanH,Math.abs(corner.dot(up))/tanV));
    }
    camera.position.copy(center).addScaledVector(normal,distance);
    camera.lookAt(center);camera.updateMatrixWorld();invalidate();
  },[camera,invalidate,size.width,size.height,width,height,top,layout]);
  return null;
}

function RoomContent({ snapshot, selectedBeam, robotView=false, fitView }: { snapshot: SimulationSnapshot; selectedBeam?: number; robotView?:boolean; fitView?:"orbit"|"top" }) {
  const world = snapshot.world;
  const resolution = snapshot.coverage.resolution_m;
  const reading = selectedBeam === undefined ? undefined : snapshot.sensors.range[selectedBeam];
  const pose = snapshot.robot.pose;
  return (
    <>
      <color attach="background" args={["#0b1220"]} />
      <hemisphereLight args={["#e5f1f1","#203039",1.45]} />
      <directionalLight position={[4,9,5]} color="#fff1d9" intensity={2.0} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-normalBias={.025}/>
      <directionalLight position={[-5,3,-4]} color="#a9c5ff" intensity={.65}/>
      {snapshot.room_layout&&snapshot.room_layout!=="baseline"?<><HomeArchitecture world={world}/>{(snapshot.room_layout==="iranian-home"||snapshot.room_layout==="apartment")&&<HomeRug apartment={snapshot.room_layout==="apartment"}/>}</>:<>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[world.width_m / 2, -0.07, world.height_m / 2]} receiveShadow>
        <planeGeometry args={[world.width_m, world.height_m]} />
        <meshStandardMaterial color="#857b69" roughness={0.92} />
      </mesh>
      <Grid
        position={[world.width_m / 2, -0.055, world.height_m / 2]}
        args={[world.width_m, world.height_m]}
        cellSize={resolution}
        sectionSize={1}
        cellColor="#756e62"
        sectionColor="#a99b83"
        fadeDistance={12}
        infiniteGrid={false}
      />
      <mesh position={[world.width_m / 2, 0.17, 0]} castShadow>
        <boxGeometry args={[world.width_m, 0.48, 0.12]} />
        <meshStandardMaterial color="#596678" />
      </mesh>
      <mesh position={[world.width_m / 2, 0.17, world.height_m]} castShadow>
        <boxGeometry args={[world.width_m, 0.48, 0.12]} />
        <meshStandardMaterial color="#596678" />
      </mesh>
      <mesh position={[0, 0.17, world.height_m / 2]} castShadow>
        <boxGeometry args={[0.12, 0.48, world.height_m]} />
        <meshStandardMaterial color="#596678" />
      </mesh>
      <mesh position={[world.width_m, 0.17, world.height_m / 2]} castShadow>
        <boxGeometry args={[0.12, 0.48, world.height_m]} />
        <meshStandardMaterial color="#596678" />
      </mesh>

      </>}
      {world.obstacles.filter(o=>!o.id.startsWith("outside-floor")).map(obstacle=><Furniture key={obstacle.id} obstacle={obstacle}/>)}

      <group position={[world.dock.x, -0.055, world.dock.y]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[0.34, 0.34, 0.07, 36]} />
          <meshStandardMaterial color="#1e3946" metalness={0.3} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.18, -0.22]} castShadow>
          <boxGeometry args={[0.38, 0.36, 0.09]} />
          <meshStandardMaterial color="#263e4d" />
        </mesh>
        <mesh position={[0, 0.19, -0.17]}>
          <boxGeometry args={[0.12, 0.035, 0.012]} />
          <meshStandardMaterial color="#27c6b7" emissive="#0b615b" emissiveIntensity={0.8} />
        </mesh>
      </group>

      {!robotView&&<><CoverageInstances snapshot={snapshot}/>

      {snapshot.navigation.path.length > 1 && (
        <Line points={snapshot.navigation.path.map(([col, row]): [number, number, number] => [
          (col + 0.5) * snapshot.occupancy.resolution_m, 0.04, (row + 0.5) * snapshot.occupancy.resolution_m
        ])} color="#fff4b0" lineWidth={2.2} />
      )}
      {snapshot.navigation.goal && (
        <mesh position={[(snapshot.navigation.goal[0] + 0.5) * snapshot.occupancy.resolution_m, 0.025,
          (snapshot.navigation.goal[1] + 0.5) * snapshot.occupancy.resolution_m]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.14, 0.18, 32]} />
          <meshBasicMaterial color="#fff4b0" />
        </mesh>
      )}
      {snapshot.local_planner.decision?.candidates.map((candidate, i) => (
        <Line key={"dwa-" + i}
          points={candidate.points.map(([x, y]): [number, number, number] => [x, 0.06, y])}
          color={i === snapshot.local_planner.decision?.selected ? "#6ee7a1" : candidate.score === null ? "#f87171" : "#60a5fa"}
          lineWidth={i === snapshot.local_planner.decision?.selected ? 3 : 1}
          transparent opacity={i === snapshot.local_planner.decision?.selected ? 1 : 0.35} />
      ))}
      {snapshot.local_planner.goal && (
        <mesh position={[snapshot.local_planner.goal[0], 0.04, snapshot.local_planner.goal[1]]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.14, 0.18, 32]} />
          <meshBasicMaterial color="#6ee7a1" />
        </mesh>
      )}
      <SensorRays snapshot={snapshot} />
      {reading && <Line points={[[pose.x, 0.19, pose.y], [
        pose.x + Math.cos(pose.heading + reading.angle_rad) * reading.distance_m, 0.19,
        pose.y + Math.sin(pose.heading + reading.angle_rad) * reading.distance_m
      ]]} color="#fff4b0" lineWidth={4} />}
      <LiveVacuum snapshot={snapshot} />
      <OrbitControls
        makeDefault
        target={[world.width_m / 2, 0, world.height_m / 2]}
        minDistance={4}
        maxDistance={24}
        maxPolarAngle={Math.PI / 2.08}
      /></>}
      {fitView&&!robotView&&<FitRoomCamera world={world} top={fitView==="top"} layout={snapshot.room_layout}/>}
      {robotView&&<RobotViewCamera snapshot={snapshot}/>}
    </>
  );
}

function RoomFallback({snapshot,selectedBeam,manual=false}: {snapshot:SimulationSnapshot;selectedBeam?:number;manual?:boolean}) {
  const w=snapshot.world,pose=snapshot.robot.pose,r=snapshot.coverage.resolution_m;
  const reading=selectedBeam===undefined?undefined:snapshot.sensors.range[selectedBeam];
  return <div className="room-fallback" aria-label="2D simulation fallback">
    <svg viewBox={`0 0 ${w.width_m} ${w.height_m}`} role="img" aria-label="Actual Python room state in two dimensions">
      <polygon points={(w.floor_outline??[[0,0],[w.width_m,0],[w.width_m,w.height_m],[0,w.height_m]]).map(([x,y])=>x+","+y).join(" ")} fill="#655d51" stroke="#c2b9a9" strokeWidth={.05}/>
      {snapshot.room_layout==="iranian-home"&&<rect x={2.32} y={1.47} width={2.8} height={2.1} fill="#753d38" stroke="#d4bb8e" strokeWidth={.04}/> }
      {snapshot.room_layout==="apartment"&&<rect x={1.025} y={.845} width={2.65} height={1.75} fill="#753d38" stroke="#d4bb8e" strokeWidth={.04} data-apartment-rug="true"/>}
      {w.zones?.map(z=><rect key={z.room_id} x={z.x} y={z.y} width={z.width} height={z.height} fill={finishColors[z.finish]}/>)}
      {snapshot.coverage.cleaned_cells.map(([x,y])=><rect key={x+":"+y} x={x*r} y={y*r} width={r} height={r} fill="#3ba68e" opacity={.45}/>)}
      {w.obstacles.filter(o=>!o.id.startsWith("outside-floor")).map(o=><rect key={o.id} x={o.x} y={o.y} width={o.width} height={o.height} rx={.025} fill={o.id==="moving-cart"?"#d79459":"#819697"}/>)}
      {w.zones?.map(z=><text key={z.room_id} x={z.label_x} y={z.label_y} fontSize={z.room_id==="wc" ? .19 : .23} textAnchor="middle" fill="#243044" stroke="#f4eee5" strokeWidth={.025} paintOrder="stroke" direction="rtl" data-room-label={z.room_id}>{zoneNames[z.room_id]??z.room_id}</text>)}
      <circle cx={w.dock.x} cy={w.dock.y} r={.17} fill="#8dd9ca" />
      {snapshot.navigation.path.length>1&&<polyline points={snapshot.navigation.path.map(([x,y])=>((x+.5)*snapshot.occupancy.resolution_m)+","+((y+.5)*snapshot.occupancy.resolution_m)).join(" ")} stroke="#fff4b0" strokeWidth={.035} fill="none"/>}
      {snapshot.sensors.range.filter((_,i)=>i%Math.max(1,Math.ceil(snapshot.sensors.range.length/30))===0).map((beam,i)=><line key={i} x1={pose.x} y1={pose.y} x2={pose.x+Math.cos(pose.heading+beam.angle_rad)*beam.distance_m} y2={pose.y+Math.sin(pose.heading+beam.angle_rad)*beam.distance_m} stroke={beam.hit?"#f5a65b":"#38bdf8"} strokeWidth={.015} opacity={.55}/>)}
      {reading&&<line x1={pose.x} y1={pose.y} x2={pose.x+Math.cos(pose.heading+reading.angle_rad)*reading.distance_m} y2={pose.y+Math.sin(pose.heading+reading.angle_rad)*reading.distance_m} stroke="#fff4b0" strokeWidth={.04}/>}
      {snapshot.local_planner.decision?.candidates.map((c,i)=><polyline key={i} points={c.points.map(([x,y])=>x+","+y).join(" ")} fill="none" stroke={i===snapshot.local_planner.decision?.selected?"#6ee7a1":c.score===null?"#f87171":"#60a5fa"} strokeWidth={.025}/>)}
      <circle cx={pose.x} cy={pose.y} r={snapshot.robot.radius_m} fill="#eef0e9"/>
      <line x1={pose.x} y1={pose.y} x2={pose.x+Math.cos(pose.heading)*snapshot.robot.radius_m} y2={pose.y+Math.sin(pose.heading)*snapshot.robot.radius_m} stroke="#102722" strokeWidth={.04}/>
    </svg>
    <small>{manual ? "Plan view · actual Python state" : "2D fallback · actual Python state · WebGL unavailable"}</small>
  </div>;
}

class RoomBoundary extends Component<{children:ReactNode;fallback:ReactNode},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  render(){return this.state.failed?this.props.fallback:this.props.children;}
}

function ContextGuard({onLost}:{onLost:()=>void}) {
  const gl=useThree(state=>state.gl);
  useEffect(()=>{
    const lost=(event:Event)=>{event.preventDefault();onLost();};
    gl.domElement.addEventListener("webglcontextlost",lost);
    return ()=>gl.domElement.removeEventListener("webglcontextlost",lost);
  },[gl,onLost]);
  return null;
}

export default function RoomScene({ snapshot, selectedBeam, telemetry }: RoomSceneProps) {
  const [view,setView]=useState<"orbit"|"top"|"plan"|"robot">("orbit");
  const [consoleOpen,setConsoleOpen]=useState(telemetry==="default");
  const [lost,setLost]=useState(false);
  if (!snapshot) {
    return <div className="scene-loading">Preparing the Python simulation…</div>;
  }

  const fallback=<RoomFallback snapshot={snapshot} selectedBeam={selectedBeam}/>;
  const w=snapshot.world;
  const cameraPosition: [number,number,number] = view==="top"
    ? [w.width_m/2,Math.max(w.width_m,w.height_m)*1.6,w.height_m/2+.001]
    : snapshot.room_layout==="apartment" ? [14,15,-9] : snapshot.room_layout==="iranian-home" ? [10.1,10.2,-5.6] : [9.6,10.4,11.3];
  const docked=telemetry==="default"&&consoleOpen;
  return <div className={"room-surface"+(docked?" room-docked-console":"")} dir="ltr">
    <div className="room-viewport">
    <div className="room-view-controls" role="group" aria-label="Room view">
      {(["orbit","top","plan","robot"] as const).filter(mode=>mode!=="robot"||telemetry).map(mode=><button type="button" key={mode}
        aria-pressed={mode===view && !lost || mode==="plan" && lost}
        onClick={()=>{setLost(false);setView(mode);}} aria-label={mode==="robot"?"Virtual robot view":undefined}>{mode==="orbit"?"3D":mode==="top"?"Top":mode==="plan"?"2D":"Robot POV"}</button>)}
      {telemetry&&<button aria-label="Toggle sensor console" aria-pressed={consoleOpen} onClick={()=>setConsoleOpen(value=>!value)}>LiDAR</button>}
    </div>
    {view==="plan" || lost ? <RoomFallback snapshot={snapshot} selectedBeam={selectedBeam} manual={!lost}/> :
    <RoomBoundary key={view} fallback={fallback}><Canvas fallback={fallback} resize={{offsetSize:true}}
      shadows
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={{ position: cameraPosition, fov: view==="robot"?72:42, near: view==="robot"?.025:.1, far: 80 }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <ContextGuard onLost={()=>setLost(true)}/>
      <RoomContent snapshot={snapshot} selectedBeam={selectedBeam} robotView={view==="robot"} fitView={telemetry==="default"&&(view==="orbit"||view==="top")?view:undefined}/>
    </Canvas></RoomBoundary>}
    {view==="robot"&&!lost&&<div className="robot-pov-note" aria-label="Virtual camera notice">نمای مجازی ربات · بدون حسگر تصویر</div>}
    {!docked&&telemetry&&consoleOpen&&<SensorConsole snapshot={snapshot} selectedBeam={selectedBeam}/>}
    </div>
    {docked&&<div className="room-telemetry-dock"><SensorConsole snapshot={snapshot} selectedBeam={selectedBeam}/></div>}
  </div>;
}
