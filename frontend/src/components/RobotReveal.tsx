import { Component, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { MeshStandardMaterial, PerspectiveCamera, Vector2 } from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, RoundedBox } from "@react-three/drei";
import { robotFinish as finish, robotSurface } from "./robotDesign";
import { CleaningPath, CutawayLathe, DemoSpin, DriveDetails, DustSystem, EngineeringCallouts, focusLabels, IntakePlate, MainRoller } from "./RobotEngineering";
import { ControllerDetails, ElectronicsHarness, Terminal, targetPosition } from "./RobotElectronics";
import { BatteryPack } from "./RobotPowertrain";
import { RobotClassroomSchematic } from "./RobotClassroomSchematic";
import { RobotLidTrim, RobotLidar, WheelTread } from "./RobotExterior";

export const parts = [
  { id: "lidar", name: "LiDAR", fa: "سنجش فاصله و هندسه محیط", color: "#78d8c8" },
  { id: "shell", name: "Shell & bumper", fa: "بدنه و محافظ تماس", color: "#e5e9e7" },
  { id: "board", name: "Controller", fa: "پردازش داده و اجرای الگوریتم", color: "#5b9e88" },
  { id: "battery", name: "Battery", fa: "تأمین انرژی حرکت و نظافت", color: "#d8a66c" },
  { id: "bin", name: "Dust bin", fa: "مخزن، فیلتر و فن مکش", color: "#8fb9cf" },
  { id: "drive", name: "Drive & brushes", fa: "چرخ‌ها، برس اصلی و ورودی مکش", color: "#9da8ad" }
] as const;

export type PartId = typeof parts[number]["id"];
type EngineeringFocus = keyof typeof focusLabels | null;
type RevealProps = { progress: number; selected: PartId | null; focus?:EngineeringFocus; demoPlaying?:boolean; cutaway?:boolean };

function Layer({ y, offset, progress, children, visible=true }: { y: number; offset: number; progress: number; children: ReactNode; visible?:boolean }) {
  return <group visible={visible} position={[0, y + offset * progress, 0]}>{children}</group>;
}

function Vacuum({ progress, selected, focus=null, demoPlaying=false, cutaway=false }: RevealProps) {
  const demoTime=useRef(0);
  const invalidate=useThree(state=>state.invalidate);
  // Start only on explicit presenter action. Pause preserves the current
  // pose; switching/closing the close-up returns all rotors to rest.
  useLayoutEffect(()=>{demoTime.current=0;invalidate();},[focus,invalidate]);
  useLayoutEffect(()=>{invalidate();},[demoPlaying,invalidate]);
  useFrame(({gl},delta)=>{
    if(focus&&demoPlaying){
      demoTime.current+=Math.min(.05,Math.max(0,delta));
      invalidate();
    }
    gl.domElement.dataset.robotDemoTime=demoTime.current.toFixed(5);
    gl.domElement.dataset.robotDemoState=focus&&demoPlaying?"playing":"paused";
  },-1);
  const accent = (id: PartId, normal: string) => selected === id ? finish.highlight : normal;
  const shellProfile = useMemo(() => [[0,-.17],[1.37,-.17],[1.44,-.15],[1.48,-.10],[1.48,.08],[1.46,.13],[1.41,.17],[0,.17]].map(([x,y])=>new Vector2(x,y)), []);
  // A hollow chassis wall joins the lower plate (top y=.035) to the
  // bumper (bottom y=.3225) when assembled. It travels with the drive
  // layer, not the lid, so the exploded internals remain exposed.
  const chassisProfile = useMemo(() => [[1.38,.10],[1.45,.10],[1.48,.15],[1.48,.397],[1.46,.404],[1.38,.404],[1.38,.10]].map(([r,y])=>new Vector2(r,y)), []);
  return (
    <group rotation={[0, -0.22, 0]}>
      <Layer y={0.88} offset={2.25} progress={progress} visible={!focus&&!cutaway}>
        <group scale={1.49}><RobotLidar prefix="robot" highlight={selected==="lidar"}/></group>
      </Layer>
      <Layer y={0.56} offset={1.30} progress={progress} visible={!focus}>
        {cutaway?<CutawayLathe profile={shellProfile} color={finish.shell} marker="robotCutawayShellSweep"/>:<>
        <mesh castShadow onAfterRender={(r,_s,_c,_g,m)=>{if(m instanceof MeshStandardMaterial)r.domElement.dataset.robotShellSurface=[m.metalness,m.roughness].join(",");}}>
          <latheGeometry args={[shellProfile, 96]} />
          <meshStandardMaterial color={accent("shell", finish.shell)} {...robotSurface.shell} />
        </mesh>
        {/* The sensor pedestal stays with the lid during separation. */}
        <mesh position={[0,.196,0]} castShadow>
          <cylinderGeometry args={[.395,.432,.052,64]}/>
          <meshStandardMaterial color={accent("shell",finish.seam)} metalness={.35} roughness={.42}/>
        </mesh>
        <mesh position={[0, -0.20, 0]}>
          <cylinderGeometry args={[1.49, 1.49, 0.075, 96]} />
          <meshStandardMaterial color={finish.bumper} {...robotSurface.bumper} />
        </mesh>
        <group position={[0,.17,0]} scale={1.49}><RobotLidTrim prefix="robot"/></group>
        {[-1,1].map(side=><RoundedBox key={side} position={[side*.48,-.09,1.365]} args={[.45,.12,.12]} radius={.045} smoothness={3}><meshStandardMaterial color={finish.sensor} metalness={.15} roughness={.25}/></RoundedBox>)}
        {[-1,1].map(side=><mesh key={side} position={[side*.21,-.055,1.42]}>
          <boxGeometry args={[.20,.065,.045]}/><meshStandardMaterial color={finish.lens} roughness={.2} metalness={.35}/>
        </mesh>)}
        </>}
      </Layer>
      <Layer y={0.31} offset={0.63} progress={progress} visible={!focus||focus==="board"}>
        <group position={[-0.41, 0, -0.20]}>
          <mesh castShadow onAfterRender={r=>{if(cutaway)r.domElement.dataset.robotCutawayBoardDrawn="true";}}>
            <boxGeometry args={[1.28, 0.075, 0.88]} />
            <meshStandardMaterial color={focus==="board"?finish.board:accent("board", finish.board)} metalness={0.25} roughness={0.49} />
          </mesh>
          {[-1,1].flatMap(x=>[-1,1].map(z=><mesh key={x+":"+z} position={[x*.57,.045,z*.37]}>
            <cylinderGeometry args={[.037,.037,.018,16]}/><meshStandardMaterial color={finish.metal} metalness={.68} roughness={.34}/>
          </mesh>))}
          <ControllerDetails/>
          {/* Representative MCU package, contact pins, power capacitors and inductors. */}
          <group position={[-.42,.09,-.22]}>
            <RoundedBox args={[.29,.10,.27]} radius={.018} smoothness={2} onAfterRender={r=>{r.domElement.dataset.robotMcuRendered="true";}}><meshStandardMaterial color="#17282a" roughness={.63}/></RoundedBox>
            {[-1,1].flatMap(side=>Array.from({length:6},(_,i)=><mesh key={side+":"+i} position={[side*.163,-.025,(i-2.5)*.041]}>
              <boxGeometry args={[.063,.014,.017]}/><meshStandardMaterial color="#d2bd85" metalness={.7} roughness={.33}/>
            </mesh>))}
          </group>
          {[-1,1].map(side=><mesh key={side} position={[.36,.10,side*.30]}><cylinderGeometry args={[.062,.062,.12,16]}/><meshStandardMaterial color="#29444f" metalness={.4} roughness={.48}/></mesh>)}
          {[1,2,3].map(i => <mesh key={i} position={[-0.43 + (i % 3) * 0.42, 0.075, -0.22 + Math.floor(i / 3) * 0.42]}>
            <boxGeometry args={[0.21, 0.07, 0.19]} />
            <meshStandardMaterial color={i === 1 ? "#b1bfbe" : "#182728"} metalness={0.38} roughness={0.4} />
          </mesh>)}
        </group>
      </Layer>
      <Layer y={0.13} offset={-0.18} progress={progress} visible={!focus||focus==="bin"||focus==="battery"}>
        <group visible={!focus||focus==="battery"} position={[0.53 + .48*progress, 0, -0.24]}>
          <BatteryPack open={selected==="battery"&&progress>.85} highlight={selected==="battery"&&focus!=="battery"} inspect={focus==="battery"}/>
        </group>
        <group visible={!focus||focus==="bin"} position={[-0.15, -.22*progress, 0.72+.65*progress]}>
          <DustSystem highlight={selected==="bin"} clock={focus==="bin"?demoTime:undefined}/>
        </group>
      </Layer>
      <Layer y={-0.08} offset={-0.91} progress={progress} visible={!focus||focus==="drive"}>
        <IntakePlate color={accent("drive", "#34454c")}/>
        {cutaway?<CutawayLathe profile={chassisProfile} color={finish.bumper} marker="robotCutawayChassisSweep"/>:<>
        <mesh castShadow onAfterRender={renderer=>{
          renderer.domElement.dataset.robotChassisRenderState=progress<.01?"assembled":progress>.99?"exploded":"transition";
        }}>
          <latheGeometry args={[chassisProfile,96]}/>
          <meshStandardMaterial color={accent("drive",finish.bumper)} {...robotSurface.bumper}/>
        </mesh>
        <mesh position={[0,.182,0]}>
          <cylinderGeometry args={[1.482,1.482,.025,96,1,true]}/>
          <meshStandardMaterial color={finish.seam} metalness={.4} roughness={.48}/>
        </mesh>
        </>}
        {[-1, 1].map(side => <group key={side} position={[side * 1.04, -0.16, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow onAfterRender={r=>{r.domElement.dataset[side===-1?"robotLeftWheelRendered":"robotRightWheelRendered"]="true";}}><cylinderGeometry args={[0.32, 0.32, 0.25, 40]} /><meshStandardMaterial color={finish.wheel} {...robotSurface.rubber} /></mesh>
          <WheelTread side={side}/>
          <mesh position={[0, side * 0.13, 0]}><cylinderGeometry args={[0.19, 0.19, 0.02, 32]} /><meshStandardMaterial color="#87989d" metalness={0.6} roughness={0.35} /></mesh>
        </group>)}
        <MainRoller highlight={selected==="drive"} clock={focus==="drive"?demoTime:undefined}/>
        <DriveDetails highlight={selected==="drive"}/>
      </Layer>
      <Layer y={-0.35} offset={-1.50} progress={progress} visible={!focus||focus==="drive"}>
        <group position={[-0.91, 0, 0.78]}>
          <mesh onAfterRender={r=>{r.domElement.dataset.robotSideBrushRendered="true";}}><cylinderGeometry args={[0.12, 0.12, 0.065, 24]} /><meshStandardMaterial color="#82969c" /></mesh>
          <DemoSpin clock={focus==="drive"?demoTime:undefined} axis="y" rate={3.2} marker="robotDemoSideBrushAngle">
            {[0, 1, 2].map(i => <group key={i} rotation={[0, i * Math.PI * 2 / 3, 0]}><mesh position={[0.23, 0, 0]}><boxGeometry args={[0.45, 0.035, 0.07]} /><meshStandardMaterial color="#afbdbe" /></mesh></group>)}
          </DemoSpin>
        </group>
      </Layer>
      {!focus&&(cutaway||progress>.85&&(selected==="board"||selected==="battery"))&&<>
        <ElectronicsHarness progress={progress} cutaway={cutaway}/>
        {(["power","left","right","lidar","blower","brush"] as const).filter(name=>!cutaway||name!=="lidar").map(name=><Terminal key={name} name={name} position={targetPosition(name,progress)}/>)}
      </>}
      {progress>.85&&(selected==="bin"||selected==="drive")&&<CleaningPath progress={progress} focus={focus==="bin"||focus==="drive"?focus:null} clock={focus?demoTime:undefined}/>}
      {focus&&<EngineeringCallouts part={focus} progress={progress}/>}
    </group>
  );
}

function FlatFallback({ progress, selected, focus, cutaway, classroomSchematic, onVisible }: RevealProps & {classroomSchematic?:boolean;onVisible:()=>void}) {
  useEffect(()=>{onVisible();},[onVisible]);
  if(classroomSchematic&&!focus) return <RobotClassroomSchematic progress={progress} selected={selected} cutaway={!!cutaway}/>;
  return <div className="reveal-fallback" role="img" aria-label="Simplified vacuum component diagram">
    {cutaway?["پوسته برش‌خورده","برد کنترل و باتری","مخزن و مسیر مکش","چرخ‌ها و برس‌ها"].map(label=><div key={label} lang="fa" dir="rtl">{label}</div>):focus?focusLabels[focus].map((label,i)=><div key={label} lang="fa" dir="rtl">{i+1} · {label}</div>):parts.map((part, i) => <div key={part.id} style={{ borderColor: part.color, transform: "translateY(" + ((i - 2.5) * progress * 5) + "px)" }}>{part.name}</div>)}
    <small>2D fallback · WebGL unavailable</small>
  </div>;
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

/** Continuously widen the guided camera during separation, without
 * altering the user's orbit position or introducing another animation loop. */
function RevealLens({guided,progress,selected,focus,cutaway}:{guided?:boolean;progress:number;selected:PartId|null;focus:EngineeringFocus;cutaway:boolean}){
  const {camera,gl,invalidate}=useThree();
  const previous=useRef<PartId|null>(null);
  const previousFocus=useRef<EngineeringFocus>(null);
  const previousCutaway=useRef(false);
  useFrame(({camera,gl})=>{gl.domElement.dataset.robotAnatomyCamera=camera.position.toArray().join(",");});
  useLayoutEffect(()=>{
    if(cutaway){
      camera.position.set(5.8,5.2,6.8);camera.lookAt(0,.15,0);camera.updateMatrixWorld();invalidate();
    }else if(focus==="board"){
      camera.position.set(1.45,3.8,2.6);camera.lookAt(-.36,1.04,-.28);camera.updateMatrixWorld();invalidate();
    }else if(focus==="battery"){
      camera.position.set(2.6,3.45,2.25);camera.lookAt(.99,.16,-.48);camera.updateMatrixWorld();invalidate();
    }else if(focus==="bin"){
      camera.position.set(3.0,2.6,5.1);camera.lookAt(-.30,-.10,1.34);camera.updateMatrixWorld();invalidate();
    }else if(focus==="drive"){
      camera.position.set(3.7,-3.4,5.4);camera.lookAt(0,-1.25,.25);camera.updateMatrixWorld();invalidate();
    }else if(guided&&selected==="drive"&&(previous.current!=="drive"||previousFocus.current)){
      camera.position.set(6.8,-3.6,8.5);camera.lookAt(0,-.75,0);camera.updateMatrixWorld();invalidate();
    }else if((guided&&previous.current==="drive"&&selected!=="drive")||previousFocus.current||previousCutaway.current){
      camera.position.set(6.8,4,8.5);camera.lookAt(0,.45,0);camera.updateMatrixWorld();invalidate();
    }
    previous.current=selected;previousFocus.current=focus;previousCutaway.current=cutaway;
    gl.domElement.dataset.robotSectionView=cutaway?"cutaway":"full";
    gl.domElement.dataset.robotAnatomyView=guided&&selected==="drive"?"underside":"overview";
    gl.domElement.dataset.robotEngineeringFocus=focus??"full";
  },[guided,selected,focus,cutaway,camera,gl,invalidate]);
  useLayoutEffect(()=>{
    if(!(camera instanceof PerspectiveCamera))return;
    const t=Math.max(0,Math.min(1,progress/.36));
    // Early widening reserves room for the expanding stack; selected anatomy
    // stays at the established wide lens. Manual inspection stays at 31°.
    // Inspection shots occupy more of the available teaching canvas. Keep
    // the complete exploded view unchanged for its established framing.
    const fov=cutaway?23:focus==="board"?30:focus==="battery"?32:focus==="bin"?24:focus==="drive"?32:guided?(selected==="drive"?30:selected?27:20+7*t):31;
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();invalidate();}
    gl.domElement.dataset.revealFov=String(fov);
  },[camera,gl,invalidate,guided,progress,selected,focus,cutaway]);
  return null;
}

export default function RobotReveal(props: RevealProps & { guided?: boolean; classroomSchematic?: boolean }) {
  const [requested,setRequested]=useState<EngineeringFocus>(null);
  const [demoPlaying,setDemoPlaying]=useState(false);
  const [webglReady,setWebglReady]=useState(false);
  const [sectionRequested,setSectionRequested]=useState(false);
  const cutaway=props.selected==="shell"&&sectionRequested;
  useLayoutEffect(()=>{setSectionRequested(false);},[props.selected,props.progress]);
  const visualProgress=cutaway?0:props.progress;
  const canFocus=(props.selected==="board"||props.selected==="battery"||props.selected==="bin"||props.selected==="drive")&&props.progress>.85;
  const focus=canFocus&&requested===props.selected?requested:null;
  useLayoutEffect(()=>{setRequested(null);},[props.selected]);
  useLayoutEffect(()=>{if(!canFocus)setRequested(null);},[canFocus]);
  useLayoutEffect(()=>{setDemoPlaying(false);},[focus]);
  useLayoutEffect(()=>{if(!webglReady)setDemoPlaying(false);},[webglReady]);
  const onFallback=useMemo(()=>()=>setWebglReady(false),[]);
  const fallback = <FlatFallback {...props} progress={visualProgress} focus={focus} cutaway={cutaway} onVisible={onFallback}/>;
  const target:[number,number,number]=cutaway?[0,.15,0]:focus==="board"?[-.36,1.04,-.28]:focus==="battery"?[.99,.16,-.48]:focus==="bin"?[-.30,-.10,1.34]:focus==="drive"?[0,-1.25,.25]:[0,props.guided&&props.selected==="drive"?-.75:.45,0];
  return <div className="engineering-inspection"><SceneBoundary fallback={fallback}>
    <Canvas fallback={fallback} onCreated={()=>setWebglReady(true)} resize={{offsetSize:true}} camera={{ position: [6.8, 4.0, 8.5], fov: props.guided ? 20 : 31, near: 0.1, far: 60 }}
      dpr={[1, 1.5]} frameloop="demand" gl={{ antialias: true, powerPreference: "high-performance" }}>
      {/* Studio lighting is local to the teaching model. A low fill exposes
          underside components without adding an extra shadow map or pass. */}
      <hemisphereLight args={["#e1e9f1","#64768a",.95]} />
      <directionalLight position={[4, 7, 3]} color="#fff4e6" intensity={2.0} />
      <directionalLight position={[-5, 2, -3]} color="#bad4ff" intensity={.85} />
      <directionalLight position={[0, 4, -6]} color="#edf8ff" intensity={1.25} />
      <directionalLight position={[2,-4,4]} color="#dce8f4" intensity={.65} />
      {!focus&&!cutaway&&<mesh position={[0,-2.16,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[1.75,1.765,96]}/><meshBasicMaterial color="#91a9d8" transparent opacity={.38}/></mesh>}
      <RevealLens guided={props.guided} progress={visualProgress} selected={props.selected} focus={focus} cutaway={cutaway}/>
      <Vacuum {...props} progress={visualProgress} focus={focus} cutaway={cutaway} demoPlaying={webglReady&&demoPlaying}/>
      <OrbitControls target={target} enablePan={false} minDistance={focus?3.5:6.0} maxDistance={15} />
    </Canvas>
  </SceneBoundary>
  {props.selected==="shell"&&<button type="button" className="engineering-focus-toggle" lang="fa" dir="rtl" aria-label="Toggle assembled cutaway view" aria-pressed={cutaway} onClick={()=>setSectionRequested(v=>!v)}>{cutaway?"بازگشت به نمای انفجاری":"نمای برش‌خورده بدنه"}</button>}
  {cutaway&&<div className="engineering-focus-legend" lang="fa" dir="rtl" aria-label="Assembled cutaway explanation">برش آموزشی پوسته · قطعات در موقعیت مونتاژشده</div>}
  {canFocus&&<button type="button" className="engineering-focus-toggle" lang="fa" dir="rtl" aria-label="Toggle engineering detail view" aria-pressed={!!focus} onClick={()=>setRequested(focus?null:props.selected as EngineeringFocus)}>{focus?"بازگشت به نمای انفجاری":"نمای نزدیک قطعات"}</button>}
  {(focus==="bin"||focus==="drive")&&webglReady&&<button type="button" className="engineering-demo-toggle" lang="fa" dir="rtl" aria-label="Toggle conceptual cleaning animation" aria-pressed={demoPlaying} onClick={()=>setDemoPlaying(v=>!v)}>{demoPlaying?"توقف انیمیشن":"پخش انیمیشن آموزشی"}</button>}
  {focus&&<div className="engineering-focus-legend" lang="fa" dir="rtl" aria-label="Engineering component labels">{focusLabels[focus].map((label,i)=><span key={label}><b>{i+1}</b>{label}</span>)}</div>}
  </div>;
}
