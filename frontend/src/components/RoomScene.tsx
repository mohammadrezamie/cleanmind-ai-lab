import { Component, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { MOUSE, Object3D, Vector3, type InstancedMesh } from "three";
import "./homeScene.css";
import PythonVisualState from "./PythonVisualState";
import LiveVacuum from "./LiveVacuum";
import {robotReadout,liveTrim} from "./robotReadout";
import SensorConsole from "./SensorConsole";
import DecisionConsole from "./DecisionConsole";
import {decisionInspectionKey} from "./decisionEvidence";
import "./sensorConsole.css";
import { Grid, Line, OrbitControls } from "@react-three/drei";
import type { RangeReading, SimulationSnapshot } from "../types";
import { Furniture } from "./scene/Furniture";
import { ChargingDock } from "./scene/ChargingDock";
import { HomeRug, homeRugBounds, rugPalette } from "./scene/HomeRug";
import { FitRoomCamera } from "./scene/FitRoomCamera";
import { HomeLighting } from "./scene/HomeLighting";
import { HomeAtmosphere } from "./scene/HomeAtmosphere";
import { LivingHome, LivingHomePlan } from "./scene/LivingHome";
import { HomeArchitecture, finishColors, zoneNames } from "./scene/HomeArchitecture";
import {doorThresholds} from "./scene/doorThresholds";

export type ComparisonView="orbit"|"top"|"plan";
type ReplayVisual={view:ComparisonView;color:string;samples:readonly [number,number][];onFallback:()=>void};

type RoomSceneProps = {
  snapshot: SimulationSnapshot | null;
  selectedBeam?: number;
  telemetry?: "default" | "optional";
  fitOverview?: boolean;
  comparison?:ReplayVisual;
  showFirstFrameStatus?:boolean;
  pendingVisual?:ReactNode;
  onFirstFrameReady?:()=>void;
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

function CoverageInstances({snapshot,color="#39c6aa"}:{snapshot:SimulationSnapshot;color?:string}) {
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
    <meshBasicMaterial color={color} transparent opacity={.30} depthWrite={false}/>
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

/** User-owned overview camera; live Python frames must not reset its orbit. */
function RoomOrbit({width,height,onManualChange,locked=false}:{width:number;height:number;onManualChange:()=>void;locked?:boolean}){
  const gesture=useRef(false);
  const target=useMemo<[number,number,number]>(()=>[width/2,0,height/2],[width,height]);
  useFrame(({camera,gl})=>{
    gl.domElement.dataset.roomOrbitCamera=camera.position.toArray().map(n=>n.toFixed(5)).join(",");
  });
  return <OrbitControls makeDefault target={target} minDistance={2} maxDistance={Math.max(24,Math.hypot(width,height)*3)}
    maxPolarAngle={locked?Math.PI/2:Math.PI/2.08} enabled={!locked} enableRotate={!locked} enableZoom={!locked} enablePan={false} enableDamping={false}
    onStart={()=>{gesture.current=true;onManualChange();}} onEnd={()=>{gesture.current=false;}}
    onChange={()=>{if(gesture.current)onManualChange();}}
    mouseButtons={{LEFT:MOUSE.ROTATE,MIDDLE:MOUSE.DOLLY,RIGHT:MOUSE.ROTATE}}/>;
}

function RoomContent({ snapshot, selectedBeam, robotView=false, fitView, ambient=false, reduced=false, evening=false, fitReset=0, inspected=null, comparison }: { snapshot: SimulationSnapshot; selectedBeam?: number; robotView?:boolean; fitView?:"orbit"|"top"; ambient?:boolean; reduced?:boolean; evening?:boolean; fitReset?:number; inspected?:number|null; comparison?:ReplayVisual }) {
  const world = snapshot.world;
  const manualOrbit=useRef(false);
  const resolution = snapshot.coverage.resolution_m;
  const reading = selectedBeam === undefined ? undefined : snapshot.sensors.range[selectedBeam];
  const pose = snapshot.robot.pose;
  return (
    <>
      <color attach="background" args={["#0b1220"]} />
      {snapshot.room_layout && snapshot.room_layout!=="baseline" ? <HomeLighting width={world.width_m} depth={world.height_m} evening={evening&&!robotView} family={snapshot.room_layout==="iranian-apartment"}/> : <>
      <hemisphereLight args={["#e5f1f1","#203039",1.45]} />
      <directionalLight position={[4,9,5]} color="#fff1d9" intensity={2.0} castShadow shadow-mapSize={[1024,1024]} shadow-camera-left={-7} shadow-camera-right={7} shadow-camera-top={7} shadow-camera-bottom={-7} shadow-normalBias={.025}/>
      <directionalLight position={[-5,3,-4]} color="#a9c5ff" intensity={.65}/>
      </>}
      {snapshot.room_layout&&snapshot.room_layout!=="baseline"?<><HomeArchitecture world={world}/><HomeRug apartment={snapshot.room_layout==="apartment"} iranianApartment={snapshot.room_layout==="iranian-apartment"}/></>:<>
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
      {world.obstacles.filter(o=>!o.id.startsWith("outside-floor")).map(obstacle=><Furniture key={obstacle.id} obstacle={obstacle} tvActive={ambient&&!robotView} tvTime={ambient&&!reduced?snapshot.simulation_time_s:0}/>)}

      <ChargingDock snapshot={snapshot}/>
      {ambient&&!robotView&&<><HomeAtmosphere world={world} evening={evening}/><LivingHome snapshot={snapshot} reduced={reduced}/></>}


      {!robotView&&<><CoverageInstances snapshot={snapshot} color={comparison?.color}/>
      {comparison?.samples.map(([x,z],i)=><mesh key={i} position={[x,.025,z]} rotation={[-Math.PI/2,0,0]} onAfterRender={r=>{if(i===comparison.samples.length-1){r.domElement.dataset.replaySampleCount=String(comparison.samples.length);r.domElement.dataset.replayLastSample=[x,z].join(",");}}}>
        <ringGeometry args={[.035,.068,16]}/><meshBasicMaterial color={comparison.color} depthWrite={false}/>
      </mesh>)}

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
          color={i===inspected?"#e9b5ff":i === snapshot.local_planner.decision?.selected ? "#6ee7a1" : candidate.score === null ? "#f87171" : "#60a5fa"}
          lineWidth={i===inspected?5:i === snapshot.local_planner.decision?.selected ? 3 : 1}
          transparent opacity={i===inspected?1:inspected!==null ? .13 : i === snapshot.local_planner.decision?.selected ? 1 : 0.35} />
      ))}
      {inspected!==null&&snapshot.local_planner.decision?.candidates[inspected]?.points.slice(-1).map(([x,y])=><mesh key="inspected-rollout-endpoint" position={[x,.075,y]} rotation={[-Math.PI/2,0,0]}>
        <ringGeometry args={[.045,.075,24]}/><meshBasicMaterial color="#e9b5ff"/>
      </mesh>)}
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
      <LiveVacuum snapshot={snapshot} accent={comparison?.color}/>
      <RoomOrbit width={world.width_m} height={world.height_m} locked={!!comparison} onManualChange={()=>{manualOrbit.current=true;}}/></>}
      {fitView&&!robotView&&<FitRoomCamera world={world} top={fitView==="top"} layout={snapshot.room_layout} manualOrbit={manualOrbit} reset={fitReset} reduced={reduced}/>}
      {robotView&&<RobotViewCamera snapshot={snapshot}/>}
    </>
  );
}

function PlanRug({apartment,iranianApartment=false}:{apartment:boolean;iranianApartment?:boolean}){
  const b=homeRugBounds(apartment,iranianApartment);
  const x=b.x,y=b.y,w=b.width,d=b.depth,cx=x+w/2,cy=y+d/2;
  const diamond=(rx:number,ry:number)=>`${cx},${cy-ry} ${cx+rx},${cy} ${cx},${cy+ry} ${cx-rx},${cy}`;
  return <g data-room-rug="true" aria-hidden="true">
    <rect data-apartment-rug={apartment?"true":undefined} x={x} y={y} width={w} height={d} fill={rugPalette.field} stroke={rugPalette.ink} strokeWidth={.045}/>
    <rect x={x+w*.06} y={y+d*.06} width={w*.88} height={d*.88} fill="none" stroke={rugPalette.border} strokeWidth={.045}/>
    <polygon points={diamond(w*.25,d*.32)} fill={rugPalette.cream}/>
    <polygon points={diamond(w*.22,d*.28)} fill={rugPalette.ink}/>
    <polygon points={diamond(w*.15,d*.19)} fill={rugPalette.accent}/>
    <polygon points={diamond(w*.065,d*.085)} fill={rugPalette.cream}/>
  </g>;
}

function RoomFallback({snapshot,selectedBeam,manual=false,ambient=false,reduced=false,inspected=null,comparison,onReady}: {snapshot:SimulationSnapshot;selectedBeam?:number;manual?:boolean;ambient?:boolean;reduced?:boolean;inspected?:number|null;comparison?:ReplayVisual;onReady?:()=>void}) {
  useLayoutEffect(()=>{onReady?.();},[onReady]);
  const w=snapshot.world,pose=snapshot.robot.pose,r=snapshot.coverage.resolution_m;
  const readout=robotReadout(snapshot),radius=snapshot.robot.radius_m;
  // Canvas fallback children may mount even while WebGL works. Keep this view passive.
  const reading=selectedBeam===undefined?undefined:snapshot.sensors.range[selectedBeam];
  return <div className="room-fallback" aria-label="2D simulation fallback">
    <svg viewBox={`0 0 ${w.width_m} ${w.height_m}`} role="img" aria-label="Actual Python room state in two dimensions">
      <polygon data-room-floor-outline="true" points={(w.floor_outline??[[0,0],[w.width_m,0],[w.width_m,w.height_m],[0,w.height_m]]).map(([x,y])=>x+","+y).join(" ")} fill="#655d51" stroke="#c2b9a9" strokeWidth={.05}/>
      {w.zones?.map(z=><rect key={z.room_id} data-room-zone={z.room_id} x={z.x} y={z.y} width={z.width} height={z.height} fill={finishColors[z.finish]}/>)}
      {doorThresholds(w).map(t=><rect key={t.id} data-door-threshold={t.id} x={t.x} y={t.z} width={t.width} height={t.depth} fill="#a28d71"/>)}
      {snapshot.room_layout&&snapshot.room_layout!=="baseline"&&<PlanRug apartment={snapshot.room_layout==="apartment"} iranianApartment={snapshot.room_layout==="iranian-apartment"}/>}
      {snapshot.coverage.cleaned_cells.map(([x,y])=><rect key={x+":"+y} data-room-coverage="true" x={x*r} y={y*r} width={r} height={r} fill={comparison?.color??"#3ba68e"} opacity={.45}/>)} 
      {w.obstacles.filter(o=>!o.id.startsWith("outside-floor")).map(o=><rect key={o.id} data-physical-obstacle={o.id} x={o.x} y={o.y} width={o.width} height={o.height} rx={.025} fill={o.id==="moving-cart"?"#d79459":"#819697"}/>)}
      {w.zones?.map(z=><text key={z.room_id} x={z.label_x} y={z.label_y} fontSize={z.room_id==="wc" ? .19 : .23} textAnchor="middle" fill="#243044" stroke="#f4eee5" strokeWidth={.025} paintOrder="stroke" direction="rtl" data-room-label={z.room_id}>{zoneNames[z.room_id]??z.room_id}</text>)}
      <g transform={`translate(${w.dock.x} ${w.dock.y}) rotate(${w.dock.heading*180/Math.PI})`} data-dock-phase={snapshot.battery_mission.phase==="charging"?"charging":"standby"}>
        <circle r={.34} fill="#263b46" stroke="#799aa4" strokeWidth={.024}/>
        <rect x={-.30} y={-.19} width={.095} height={.38} rx={.025} fill="#d5dfe6"/>
        {[-1,1].map(side=><rect key={side} x={-.143} y={side*.084-.045} width={.045} height={.09} fill="#d8bb77"/>)}
        <circle r={.055} fill={snapshot.battery_mission.phase==="charging"?"#87e6b5":"#7b9da7"}/>
      </g>
      {snapshot.navigation.path.length>1&&<polyline points={snapshot.navigation.path.map(([x,y])=>((x+.5)*snapshot.occupancy.resolution_m)+","+((y+.5)*snapshot.occupancy.resolution_m)).join(" ")} stroke="#fff4b0" strokeWidth={.035} fill="none"/>}
      {snapshot.sensors.range.filter((_,i)=>i%Math.max(1,Math.ceil(snapshot.sensors.range.length/30))===0).map((beam,i)=><line key={i} x1={pose.x} y1={pose.y} x2={pose.x+Math.cos(pose.heading+beam.angle_rad)*beam.distance_m} y2={pose.y+Math.sin(pose.heading+beam.angle_rad)*beam.distance_m} stroke={beam.hit?"#f5a65b":"#38bdf8"} strokeWidth={.015} opacity={.55}/>)}
      {reading&&<line x1={pose.x} y1={pose.y} x2={pose.x+Math.cos(pose.heading+reading.angle_rad)*reading.distance_m} y2={pose.y+Math.sin(pose.heading+reading.angle_rad)*reading.distance_m} stroke="#fff4b0" strokeWidth={.04}/>}
      {snapshot.local_planner.decision?.candidates.map((c,i)=><polyline key={i} data-rollout-index={i} data-inspected-candidate={i===inspected?"true":undefined} points={c.points.map(([x,y])=>x+","+y).join(" ")} fill="none" stroke={i===inspected?"#e9b5ff":i===snapshot.local_planner.decision?.selected?"#6ee7a1":c.score===null?"#f87171":"#60a5fa"} strokeWidth={i===inspected ? .065 : .025} opacity={inspected!==null&&i!==inspected ? .15 : 1}/>)}
      {inspected!==null&&snapshot.local_planner.decision?.candidates[inspected]?.points.slice(-1).map(([x,y])=><circle key="inspected-endpoint" cx={x} cy={y} r={.065} fill="none" stroke="#e9b5ff" strokeWidth={.03}/>)}
      {comparison?.samples.map(([x,y],i)=><circle key={i} data-replay-sample={i} cx={x} cy={y} r={.065} fill="none" stroke={comparison.color} strokeWidth={.035}/>)}
      {ambient&&<LivingHomePlan snapshot={snapshot} reduced={reduced}/>}
      <circle cx={pose.x} cy={pose.y} r={radius} fill="#eef0e9" data-robot-footprint="true"/>
      <g transform={`translate(${pose.x} ${pose.y}) rotate(${pose.heading*180/Math.PI}) scale(${radius})`} data-live-robot-mode={readout.mode} data-live-robot-battery={readout.battery}>
        <circle r={.965} fill="none" stroke={comparison?.color??"#253043"} strokeWidth={.07}/>
        <circle r={(liveTrim.inner+liveTrim.outer)/2} fill="none" stroke="#46566a" strokeWidth={liveTrim.outer-liveTrim.inner}/>
        <circle data-live-robot-battery-arc={readout.fraction} r={(liveTrim.inner+liveTrim.outer)/2} fill="none" stroke={readout.batteryColor} strokeWidth={liveTrim.outer-liveTrim.inner} pathLength={100} strokeDasharray={`${readout.battery} 100`}/>
        <circle r={.255} fill="#253043"/>
        <path d={`M${liveTrim.headingRear} -.052 L${liveTrim.headingTip} 0 L${liveTrim.headingRear} .052 Z`} fill={comparison?.color??readout.statusColor} stroke="#253043" strokeWidth={.045}/>
      </g>
    </svg>
    <small>{manual ? "Plan view · actual Python state" : "2D fallback · actual Python state · WebGL unavailable"}</small>
  </div>;
}

class RoomBoundary extends Component<{children:ReactNode;fallback:ReactNode;onFailure?:()=>void},{failed:boolean}> {
  state={failed:false};
  static getDerivedStateFromError(){return {failed:true};}
  componentDidCatch(){this.props.onFailure?.();}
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

// Report readiness after the first actual WebGL draw, not a hidden canvas fallback.
function FirstRoomFrame({onReady}:{onReady:()=>void}) {
  const request=useRef<number|null>(null);
  useFrame(()=>{if(request.current===null)request.current=requestAnimationFrame(onReady);});
  useEffect(()=>()=>{if(request.current!==null)cancelAnimationFrame(request.current);},[]);
  return null;
}
export default function RoomScene({ snapshot, selectedBeam, telemetry, fitOverview=false,comparison,showFirstFrameStatus=false,pendingVisual,onFirstFrameReady }: RoomSceneProps) {
  const [firstFrameReady,setFirstFrameReady]=useState(false);
  const markFirstFrame=useCallback(()=>{setFirstFrameReady(true);onFirstFrameReady?.();},[onFirstFrameReady]);
  const onReady=showFirstFrameStatus&&!firstFrameReady?markFirstFrame:undefined;
  useLayoutEffect(()=>{if(!snapshot&&firstFrameReady)setFirstFrameReady(false);},[snapshot,firstFrameReady]);
  const [localView,setView]=useState<"orbit"|"top"|"plan"|"robot">("orbit");
  const view=comparison?.view??localView;
  const [consoleOpen,setConsoleOpen]=useState(telemetry==="default");
  const [decisionOpen,setDecisionOpen]=useState(false);
  const [inspection,setInspection]=useState<{key:string;index:number}|null>(null);
  const inspectionKey=decisionOpen?decisionInspectionKey(snapshot):null;
  useEffect(()=>{
    setInspection(previous=>previous&&previous.key!==inspectionKey?null:previous);
  },[inspectionKey]);
  const [lost,setLost]=useState(false);
  const [fitReset,setFitReset]=useState(0);
  // A paired failure switches the parent view, not a local flag that can
  // survive a deliberate shared 3D retry.
  const [ambientRequested,setAmbientRequested]=useState(false);
  const [eveningRequested,setEveningRequested]=useState(false);
  const [reduced,setReduced]=useState(()=>window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(()=>{
    const query=window.matchMedia("(prefers-reduced-motion: reduce)");
    const change=()=>setReduced(query.matches);
    query.addEventListener("change",change);
    change();
    return ()=>query.removeEventListener("change",change);
  },[]);
  const canAmbient=snapshot?.scenario!=="moving-room"&&telemetry==="default"&&(snapshot?.room_layout==="apartment"||snapshot?.room_layout==="iranian-home"||snapshot?.room_layout==="iranian-apartment");
  const ambient=canAmbient&&ambientRequested;
  const evening=ambient&&eveningRequested&&view!=="robot"&&view!=="plan"&&!lost;
  const width=snapshot?.world.width_m??8,height=snapshot?.world.height_m??6,layout=snapshot?.room_layout;
  const camera=useMemo(()=>{
    const position:[number,number,number]=view==="top"
      ?[width/2,Math.max(width,height)*1.6,height/2+.001]
      :layout==="iranian-apartment"?[17,18,-11]:layout==="apartment"?[14,15,-9]:layout==="iranian-home"?[10.1,10.2,-5.6]:[9.6,10.4,11.3];
    return {position,fov:view==="robot"?72:42,near:view==="robot"?.025:.1,far:80};
  },[view,width,height,layout]);
  if (!snapshot) {
    return pendingVisual??<div className="scene-loading">Preparing the Python simulation…</div>;
  }

  const inspected=consoleOpen&&inspectionKey!==null&&inspection?.key===inspectionKey&&snapshot.local_planner.decision?.candidates[inspection.index]?inspection.index:null;
  const inspect=(index:number|null)=>setInspection(index===null||inspectionKey===null||!Number.isInteger(index)||!snapshot.local_planner.decision?.candidates[index]?null:{key:inspectionKey,index});
  const fallback=<RoomFallback snapshot={snapshot} selectedBeam={selectedBeam} ambient={ambient} reduced={reduced} inspected={inspected} comparison={comparison}/>;
  const visibleFallback=<RoomFallback snapshot={snapshot} selectedBeam={selectedBeam} ambient={ambient} reduced={reduced} inspected={inspected} comparison={comparison} onReady={onReady}/>;
  const handleContextLoss=()=>{if(comparison)comparison.onFallback();else setLost(true);};

  const docked=telemetry==="default"&&consoleOpen;
  const fitted=telemetry==="default"||fitOverview||!!comparison;
  return <div className={"room-surface"+(docked?" room-docked-console":"")} dir="ltr">
    <div className="room-viewport" data-comparison-view={comparison?.view} data-home-atmosphere={evening?"evening":ambient?"day":"scientific"}>
    {!comparison&&<div className="room-view-controls" role="group" aria-label="Room view">
      {(["orbit","top","plan","robot"] as const).filter(mode=>mode!=="robot"||telemetry).map(mode=><button type="button" key={mode}
        aria-pressed={mode===view && !lost || mode==="plan" && lost}
        title={fitted&&(mode==="orbit"||mode==="top")?(mode==="orbit"?"نمای سه‌بعدی؛ انتخاب مجدد برای بازگشت دوربین":"نمای بالا؛ انتخاب مجدد برای بازگشت دوربین"):undefined}
        onClick={()=>{if(mode===view&&fitted&&!lost&&(mode==="orbit"||mode==="top"))setFitReset(n=>n+1);setLost(false);setView(mode);}} aria-label={mode==="robot"?"Virtual robot view":undefined}>{mode==="orbit"?"3D":mode==="top"?"Top":mode==="plan"?"2D":"Robot POV"}</button>)}
      {canAmbient&&<button type="button" aria-label="Toggle decorative living home" aria-pressed={ambient} onClick={()=>setAmbientRequested(v=>!v)} lang="fa">خانه زنده</button>}
      {ambient&&view!=="plan"&&view!=="robot"&&!lost&&<button type="button" aria-label="Toggle evening lighting" aria-pressed={evening} onClick={()=>setEveningRequested(v=>!v)} lang="fa">{evening?"نور روز":"نور عصر"}</button>}
      {telemetry&&<button aria-label="Toggle sensor console" aria-pressed={consoleOpen} onClick={()=>setConsoleOpen(value=>!value)}>LiDAR</button>}
    </div>}
    {view==="plan" || lost ? <RoomFallback snapshot={snapshot} selectedBeam={selectedBeam} manual={!lost} ambient={ambient} reduced={reduced} inspected={inspected} comparison={comparison} onReady={onReady}/> :
    <RoomBoundary key={view} fallback={visibleFallback} onFailure={comparison?.onFallback}><Canvas fallback={fallback} resize={{offsetSize:true}}
      shadows
      frameloop="demand"
      dpr={[1, 1.5]}
      camera={camera}
      gl={{ antialias: true, powerPreference: "high-performance" }}
    >
      <ContextGuard onLost={handleContextLoss}/>
      {onReady&&<FirstRoomFrame onReady={onReady}/>}
      <RoomContent snapshot={snapshot} selectedBeam={selectedBeam} ambient={ambient} reduced={reduced} evening={evening} robotView={view==="robot"} fitView={fitted&&(view==="orbit"||view==="top")?view:undefined} fitReset={fitReset} inspected={inspected} comparison={comparison}/>
    </Canvas></RoomBoundary>}
    {onReady&&<div className="python-render-overlay"><PythonVisualState subject="نمای شبیه‌سازی" failed={false} rendering/></div>}
    {!comparison&&view==="orbit"&&!lost&&<span className="room-orbit-hint" lang="fa" dir="rtl">کشیدن موس: چرخش · اسکرول: زوم{fitted?" · انتخاب مجدد 3D: بازگشت دوربین":""}</span>}
    {ambient&&<div className="ambient-home-note" lang="fa" dir="rtl" aria-label="Decorative actors notice">{view==="robot"?"شخصیت‌های نمایشی در نمای ربات پنهان‌اند":"خانه زنده · صرفاً نمایشی، خارج از سنجش و کنترل ربات"}</div>}
    {view==="robot"&&!lost&&<div className="robot-pov-note" aria-label="Virtual camera notice">نمای مجازی ربات · بدون حسگر تصویر</div>}
    {!docked&&telemetry&&consoleOpen&&<SensorConsole snapshot={snapshot} selectedBeam={selectedBeam}/>}
    </div>
    {docked&&<div className="room-telemetry-dock">{decisionOpen?<DecisionConsole snapshot={snapshot} inspected={inspected} onInspect={inspect} onSensors={()=>{setInspection(null);setDecisionOpen(false);}}/>:<SensorConsole snapshot={snapshot} selectedBeam={selectedBeam} onDecisions={()=>setDecisionOpen(true)}/>}</div>}
  </div>;
}
