import { Component, useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from "react";
import { PerspectiveCamera, Vector2 } from "three";
import { Canvas, useThree } from "@react-three/fiber";
import { OrbitControls, RoundedBox } from "@react-three/drei";
import { robotFinish as finish } from "./robotDesign";

export const parts = [
  { id: "lidar", name: "LiDAR", fa: "سنجش فاصله و هندسه محیط", color: "#78d8c8" },
  { id: "shell", name: "Shell & bumper", fa: "بدنه و محافظ تماس", color: "#e5e9e7" },
  { id: "board", name: "Controller", fa: "پردازش داده و اجرای الگوریتم", color: "#5b9e88" },
  { id: "battery", name: "Battery", fa: "تأمین انرژی حرکت و نظافت", color: "#d8a66c" },
  { id: "bin", name: "Dust bin", fa: "جمع‌آوری گرد و غبار", color: "#8fb9cf" },
  { id: "drive", name: "Drive & brushes", fa: "حرکت، برس و جمع‌آوری آلودگی", color: "#9da8ad" }
] as const;

export type PartId = typeof parts[number]["id"];
type RevealProps = { progress: number; selected: PartId | null };

function Layer({ y, offset, progress, children }: { y: number; offset: number; progress: number; children: ReactNode }) {
  return <group position={[0, y + offset * progress, 0]}>{children}</group>;
}

function Vacuum({ progress, selected }: RevealProps) {
  const accent = (id: PartId, normal: string) => selected === id ? finish.highlight : normal;
  const shellProfile = useMemo(() => [[0,-.17],[1.37,-.17],[1.44,-.15],[1.48,-.10],[1.48,.08],[1.46,.13],[1.41,.17],[0,.17]].map(([x,y])=>new Vector2(x,y)), []);
  // A hollow chassis wall joins the lower plate (top y=.035) to the
  // bumper (bottom y=.3225) when assembled. It travels with the drive
  // layer, not the lid, so the exploded internals remain exposed.
  const chassisProfile = useMemo(() => [[1.38,.10],[1.45,.10],[1.48,.15],[1.48,.397],[1.46,.404],[1.38,.404],[1.38,.10]].map(([r,y])=>new Vector2(r,y)), []);
  return (
    <group rotation={[0, -0.22, 0]}>
      <Layer y={0.88} offset={2.25} progress={progress}>
        <mesh castShadow onAfterRender={renderer=>{renderer.domElement.dataset.robotRendered="true";}}>
          <cylinderGeometry args={[0.38, 0.38, 0.22, 64]} />
          <meshStandardMaterial color={accent("lidar", finish.sensor)} metalness={0.65} roughness={0.27} />
        </mesh>
        <mesh position={[0, 0.115, 0]}>
          <cylinderGeometry args={[0.34, 0.34, 0.025, 64]} />
          <meshStandardMaterial color="#cdd8d8" metalness={0.6} roughness={0.24} />
        </mesh>
        <mesh position={[0, -.025, 0]}>
          <cylinderGeometry args={[.384,.384,.055,64]}/>
          <meshStandardMaterial color={finish.lens} metalness={.3} roughness={.19}/>
        </mesh>
        <mesh position={[0, .131, 0]} rotation={[-Math.PI/2,0,0]}>
          <ringGeometry args={[.245,.256,48]}/><meshStandardMaterial color={finish.seam} roughness={.43}/>
        </mesh>
        <mesh position={[0, -0.025, 0.345]}>
          <boxGeometry args={[0.23, 0.085, 0.08]} />
          <meshStandardMaterial color="#63d9ca" emissive="#2bb7a5" emissiveIntensity={0.8} />
        </mesh>
      </Layer>
      <Layer y={0.56} offset={1.30} progress={progress}>
        <mesh castShadow>
          <latheGeometry args={[shellProfile, 96]} />
          <meshStandardMaterial color={accent("shell", finish.shell)} metalness={0.12} roughness={0.31} />
        </mesh>
        {/* The sensor pedestal stays with the lid during separation. */}
        <mesh position={[0,.196,0]} castShadow>
          <cylinderGeometry args={[.395,.432,.052,64]}/>
          <meshStandardMaterial color={accent("shell",finish.seam)} metalness={.35} roughness={.42}/>
        </mesh>
        <mesh position={[0, -0.20, 0]}>
          <cylinderGeometry args={[1.49, 1.49, 0.075, 96]} />
          <meshStandardMaterial color={finish.bumper} metalness={0.3} roughness={0.38} />
        </mesh>
        <mesh rotation={[-Math.PI / 2,0,0]} position={[0,.172,0]}>
          <ringGeometry args={[1.34,1.35,96]}/><meshStandardMaterial color={finish.seam} roughness={.5}/>
        </mesh>
        {[-1,1].map(side=><RoundedBox key={side} position={[side*.48,-.09,1.365]} args={[.45,.12,.12]} radius={.045} smoothness={3}><meshStandardMaterial color={finish.sensor} metalness={.15} roughness={.25}/></RoundedBox>)}
        <mesh rotation={[-Math.PI/2,0,0]} position={[0,.181,0]}>
          <ringGeometry args={[.68,.695,96]}/><meshStandardMaterial color={finish.seam} roughness={.5}/>
        </mesh>
        {[-1,1].map(side=><mesh key={side} position={[side*.21,-.055,1.42]}>
          <boxGeometry args={[.20,.065,.045]}/><meshStandardMaterial color={finish.lens} roughness={.2} metalness={.35}/>
        </mesh>)}
        {/* Recessed-looking grille and control surround are conceptual exterior details. */}
        {Array.from({length:7},(_,i)=><RoundedBox key={i} position={[(i-3)*.10,.176,-.83]} args={[.045,.013,.21]} radius={.005} smoothness={2}>
          <meshStandardMaterial color={finish.seam} roughness={.66}/>
        </RoundedBox>)}
        <mesh position={[0,.188,.78]} rotation={[-Math.PI/2,0,0]}>
          <ringGeometry args={[.124,.142,40]}/><meshStandardMaterial color={finish.metal} metalness={.55} roughness={.29}/>
        </mesh>
        <mesh position={[0, 0.185, 0.78]}>
          <cylinderGeometry args={[0.105, 0.105, 0.023, 32]} />
          <meshStandardMaterial color={finish.button} emissive="#176b62" emissiveIntensity={0.5} />
        </mesh>
      </Layer>
      <Layer y={0.31} offset={0.63} progress={progress}>
        <group position={[-0.41, 0, -0.20]}>
          <mesh castShadow>
            <boxGeometry args={[1.28, 0.075, 0.88]} />
            <meshStandardMaterial color={accent("board", finish.board)} metalness={0.25} roughness={0.49} />
          </mesh>
          {Array.from({length:8},(_,i)=><mesh key={"trace"+i} position={[-.56+i*.16,.045,0]}><boxGeometry args={[.014,.005,.81]}/><meshStandardMaterial color="#b4a66b" metalness={.45} roughness={.4}/></mesh>)}
          {[-1,1].flatMap(x=>[-1,1].map(z=><mesh key={x+":"+z} position={[x*.57,.045,z*.37]}>
            <cylinderGeometry args={[.037,.037,.018,16]}/><meshStandardMaterial color={finish.metal} metalness={.68} roughness={.34}/>
          </mesh>))}
          <RoundedBox position={[.59,.07,0]} args={[.11,.12,.43]} radius={.02} smoothness={2} onAfterRender={renderer=>{if(progress>.9)renderer.domElement.dataset.robotBoardDetailRendered="true";}}>
            <meshStandardMaterial color="#d9d4c6" roughness={.62}/>
          </RoundedBox>
          {Array.from({length:6},(_,i)=><mesh key={"pin"+i} position={[.54,.136,(i-2.5)*.064]}><boxGeometry args={[.11,.012,.018]}/><meshStandardMaterial color="#d4b775" metalness={.72} roughness={.32}/></mesh>)}
          {Array.from({ length: 6 }, (_, i) => <mesh key={i} position={[-0.43 + (i % 3) * 0.42, 0.075, -0.22 + Math.floor(i / 3) * 0.42]}>
            <boxGeometry args={[0.26, 0.09, 0.24]} />
            <meshStandardMaterial color={i === 1 ? "#b1bfbe" : "#182728"} metalness={0.38} roughness={0.4} />
          </mesh>)}
        </group>
      </Layer>
      <Layer y={0.13} offset={-0.18} progress={progress}>
        <group position={[0.53 + .48*progress, 0, -0.24]}>
          <mesh castShadow><boxGeometry args={[0.89, 0.23, 0.92]} /><meshStandardMaterial color={accent("battery", finish.battery)} metalness={0.2} roughness={0.4} /></mesh>
          {[-1,1].map(side=><RoundedBox key={side} position={[side*.19,.132,-.38]} args={[.14,.026,.10]} radius={.01} smoothness={2}>
            <meshStandardMaterial color={side===1?"#bd6650":"#343c49"} roughness={.42}/>
          </RoundedBox>)}
          {[0, 1, 2, 3].map(i => <mesh key={i} position={[-0.29 + i * 0.19, 0.12, 0]}><boxGeometry args={[0.035, 0.02, 0.84]} /><meshStandardMaterial color="#e2bf88" /></mesh>)}
        </group>
        <group position={[-0.15, -.22*progress, 0.72+.65*progress]}>
          <mesh castShadow><boxGeometry args={[1.15, 0.22, 0.55]} /><meshStandardMaterial color={accent("bin", finish.bin)} metalness={0.12} roughness={0.25} transparent opacity={0.82} /></mesh>
          <mesh position={[0, 0.12, 0]}><boxGeometry args={[0.9, 0.025, 0.42]} /><meshStandardMaterial color="#b4d2da" /></mesh>
          {Array.from({length:9},(_,i)=><mesh key={i} position={[(i-4)*.078,.143,0]}>
            <boxGeometry args={[.031,.020,.31]}/><meshStandardMaterial color="#e2e4dc" roughness={.9}/>
          </mesh>)}
        </group>
      </Layer>
      <Layer y={-0.08} offset={-0.91} progress={progress}>
        <mesh castShadow><cylinderGeometry args={[1.45, 1.42, 0.23, 96]} /><meshStandardMaterial color={accent("drive", "#34454c")} metalness={0.3} roughness={0.54} /></mesh>
        <mesh castShadow onAfterRender={renderer=>{
          renderer.domElement.dataset.robotChassisRenderState=progress<.01?"assembled":progress>.99?"exploded":"transition";
        }}>
          <latheGeometry args={[chassisProfile,96]}/>
          <meshStandardMaterial color={accent("drive",finish.bumper)} metalness={.22} roughness={.41}/>
        </mesh>
        <mesh position={[0,.182,0]}>
          <cylinderGeometry args={[1.482,1.482,.025,96,1,true]}/>
          <meshStandardMaterial color={finish.seam} metalness={.4} roughness={.48}/>
        </mesh>
        {[-1, 1].map(side => <group key={side} position={[side * 1.04, -0.16, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow><cylinderGeometry args={[0.32, 0.32, 0.25, 40]} /><meshStandardMaterial color={finish.wheel} roughness={0.85} /></mesh>
          {Array.from({length:12},(_,i)=><group key={i} rotation={[0,i*Math.PI/6,0]}>
            <mesh position={[.316,0,0]}><boxGeometry args={[.025,.20,.045]}/><meshStandardMaterial color="#2e3942" roughness={.92}/></mesh>
          </group>)}
          <mesh position={[0, side * 0.13, 0]}><cylinderGeometry args={[0.19, 0.19, 0.02, 32]} /><meshStandardMaterial color="#87989d" metalness={0.6} roughness={0.35} /></mesh>
        </group>)}
        <group position={[0, -0.20, 0.39]} rotation={[0, 0, Math.PI / 2]}>
          <mesh><cylinderGeometry args={[0.19, 0.19, 1.28, 32]} /><meshStandardMaterial color="#bd8850" roughness={0.58} /></mesh>
          {[0, 1, 2, 3, 4].map(i => <mesh key={i} position={[0, -0.48 + i * 0.24, 0]}><torusGeometry args={[0.19, 0.025, 8, 24]} /><meshStandardMaterial color="#293b41" /></mesh>)}
        </group>
      </Layer>
      <Layer y={-0.35} offset={-1.50} progress={progress}>
        <group position={[-0.91, 0, 0.78]}>
          <mesh><cylinderGeometry args={[0.12, 0.12, 0.065, 24]} /><meshStandardMaterial color="#82969c" /></mesh>
          {[0, 1, 2].map(i => <group key={i} rotation={[0, i * Math.PI * 2 / 3, 0]}><mesh position={[0.23, 0, 0]}><boxGeometry args={[0.45, 0.035, 0.07]} /><meshStandardMaterial color="#afbdbe" /></mesh></group>)}
        </group>
      </Layer>
    </group>
  );
}

function FlatFallback({ progress, selected, guided }: RevealProps & { guided?: boolean }) {
  const partName=parts.find(part=>part.id===selected)?.name;
  return <div className="reveal-fallback" role="img" aria-label={"Simplified vacuum component diagram"+(partName?": "+partName:"")}
    style={guided?{fontSize:26,gap:12}:undefined}>
    {parts.map((part, i) => <div key={part.id} style={{
      borderColor: part.color,
      fontWeight: part.id===selected ? 800 : undefined,
      boxShadow: part.id===selected ? "inset 0 0 0 2px "+part.color : undefined,
      transform: "translateY(" + ((i - 2.5) * progress * 5) + "px)",
    }}>{part.name}</div>)}
    <small style={guided?{fontSize:20}:undefined}>2D fallback · WebGL unavailable</small>
  </div>;
}

class SceneBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}

/** Continuously widen the guided camera during separation, without
 * altering the user's orbit position or introducing another animation loop. */
function RevealLens({guided,progress,selected,onContextLoss}:{guided?:boolean;progress:number;selected:PartId|null;onContextLoss:()=>void}){
  const {camera,gl,invalidate}=useThree();
  useLayoutEffect(()=>{
    const canvas=gl.domElement;
    canvas.addEventListener("webglcontextlost",onContextLoss);
    return ()=>canvas.removeEventListener("webglcontextlost",onContextLoss);
  },[gl,onContextLoss]);
  useLayoutEffect(()=>{
    if(!(camera instanceof PerspectiveCamera))return;
    const t=Math.max(0,Math.min(1,progress/.36));
    // Early widening reserves room for the expanding stack; selected anatomy
    // stays at the established wide lens. Manual inspection stays at 31°.
    const fov=guided?(selected?27:20+7*t):31;
    if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix();invalidate();}
    gl.domElement.dataset.revealFov=String(fov);
  },[camera,gl,invalidate,guided,progress,selected]);
  return null;
}

export default function RobotReveal(props: RevealProps & { guided?: boolean }) {
  const [contextLost,setContextLost]=useState(false);
  const onContextLoss=useCallback(()=>setContextLost(true),[]);
  const fallback = <FlatFallback {...props} />;
  // Keep the existing reveal and controls usable rather than waiting on a
  // graphics context that may not be restored on the classroom computer.
  if(contextLost)return fallback;
  return <SceneBoundary fallback={fallback}>
    <Canvas fallback={fallback} resize={{offsetSize:true}} camera={{ position: [6.8, 4.0, 8.5], fov: props.guided ? 20 : 31, near: 0.1, far: 60 }}
      dpr={[1, 1.5]} frameloop="demand" gl={{ antialias: true, powerPreference: "high-performance" }}>
      <hemisphereLight args={["#d7e8ef","#28393d",1.3]} />
      <directionalLight position={[4, 7, 3]} color="#fff4e0" intensity={2.3} />
      <directionalLight position={[-5, 2, -3]} color="#91b9ff" intensity={1.5} />
      <directionalLight position={[0, 4, -6]} color="#edf8ff" intensity={1.2} />
      <mesh position={[0,-2.16,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[1.75,1.765,96]}/><meshBasicMaterial color="#91a9d8" transparent opacity={.38}/></mesh>
      <RevealLens guided={props.guided} progress={props.progress} selected={props.selected} onContextLoss={onContextLoss}/>
      <Vacuum {...props} />
      <OrbitControls target={[0, 0.45, 0]} enablePan={false} minDistance={6.0} maxDistance={15} />
    </Canvas>
  </SceneBoundary>;
}
