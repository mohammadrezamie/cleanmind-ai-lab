import { Component, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { Object3D, PerspectiveCamera, Vector3, type InstancedMesh } from "three";
import "./homeScene.css";
import LiveVacuum from "./LiveVacuum";
import SensorConsole from "./SensorConsole";
import "./sensorConsole.css";
import { Grid, Line, OrbitControls } from "@react-three/drei";
import type { RangeReading, SimulationSnapshot } from "../types";
import { Furniture } from "./scene/Furniture";
import { HomeRug } from "./scene/HomeRug";
import { HomeLighting } from "./scene/HomeLighting";
import { HomeArchitecture, finishColors, zoneNames } from "./scene/HomeArchitecture";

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
      {snapshot.room_layout && snapshot.room_layout!=="baseline" ? <HomeLighting width={world.width_m} depth={world.height_m}/> : <>
      <hemisphereLight args={["#e5f1f1","#203039",1.45]} />
      <directionalLight position={[4,9,5]} color="#fff1d9" intensity={2.0} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-normalBias={.025}/>
      <directionalLight position={[-5,3,-4]} color="#a9c5ff" intensity={.65}/>
      </>}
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
