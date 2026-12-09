import { useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { CatmullRomCurve3, Path, Shape, Vector3, type Group, type Mesh, type LatheGeometry, type Vector2 } from "three";
import { Html, Line, RoundedBox } from "@react-three/drei";
import { robotFinish as f } from "./robotDesign";

/** Conceptual hardware only. Coordinates are normalized model units, not CAD
 * dimensions or an additional physical dust/air/electronics simulation.
 * The front of the anatomy model is +Z. */
export function IntakePlate({color}:{color:string}){
  const shape=useMemo(()=>{
    const s=new Shape();
    s.absarc(0,0,1.42,0,Math.PI*2,false);
    // XY shape rotates into XZ: negative shape Y is positive world Z.
    const hole=(x:number,z:number,w:number,d:number)=>{
      const p=new Path();p.moveTo(x-w/2,-z-d/2);p.lineTo(x-w/2,-z+d/2);
      p.lineTo(x+w/2,-z+d/2);p.lineTo(x+w/2,-z-d/2);p.closePath();s.holes.push(p);
    };
    hole(0,.39,1.40,.49);
    for(const side of [-1,1])hole(side*1.04,0,.32,.71);
    return s;
  },[]);
  return <mesh position={[0,-.115,0]} rotation={[-Math.PI/2,0,0]} castShadow receiveShadow onAfterRender={r=>{r.domElement.dataset.robotIntakePlateRendered="true";}}>
    <extrudeGeometry args={[shape,{depth:.23,bevelEnabled:false,curveSegments:48}]}/>
    <meshStandardMaterial color={color} metalness={.3} roughness={.54}/>
  </mesh>;
}

// The only clock is the explicit, educational close-up playback clock.
export type DemoClock={readonly current:number};
export function DemoSpin({clock,axis,rate,marker,children}:{clock?:DemoClock;axis:"x"|"y"|"z";rate:number;marker:string;children:ReactNode}){
  const rotor=useRef<Group>(null);
  useFrame(({gl})=>{
    if(!rotor.current)return;
    rotor.current.rotation[axis]=((clock?.current??0)*rate)%(2*Math.PI);
    gl.domElement.dataset[marker]=String(rotor.current.rotation[axis]);
  });
  return <group ref={rotor}>{children}</group>;
}

export function DustSystem({highlight,clock}:{highlight:boolean;clock?:DemoClock}){
  const frame=highlight?f.highlight:f.bin;
  const inletGasket=useRef<Mesh>(null);
  const floor=useMemo(()=>{
    const s=new Shape();s.moveTo(-.55,-.28);s.lineTo(.55,-.28);s.lineTo(.55,.28);s.lineTo(-.55,.28);s.closePath();
    const inlet=new Path();inlet.absarc(-.10,.15,.095,0,Math.PI*2,true);s.holes.push(inlet);return s;
  },[]);
  return <group>
    {/* Visible hollow chamber: floor, side walls, removable translucent cover.
        The right end is a filter wall, followed by the separate blower. */}
    <mesh position={[0,-.1225,0]} rotation={[-Math.PI/2,0,0]} castShadow><extrudeGeometry args={[floor,{depth:.035,bevelEnabled:false,curveSegments:24}]}/><meshStandardMaterial color={frame} roughness={.38}/></mesh>
    {[-1,1].map(side=><mesh key={side} position={[0,.045,side*.267]}>
      <boxGeometry args={[1.10,.265,.025]}/><meshStandardMaterial color={frame} transparent opacity={.32} roughness={.2} depthWrite={false}/>
    </mesh>)}
    <mesh position={[-.538,.045,0]}><boxGeometry args={[.025,.265,.56]}/><meshStandardMaterial color={frame} transparent opacity={.4} depthWrite={false}/></mesh>
    <mesh position={[.48,.045,0]} onAfterRender={r=>{r.domElement.dataset.robotFilterRendered="true";}}><boxGeometry args={[.045,.23,.49]}/><meshStandardMaterial color="#eee0bb" roughness={.96}/></mesh>
    {Array.from({length:7},(_,i)=><mesh key={i} position={[.447,.05,(i-3)*.06]}><boxGeometry args={[.025,.20,.021]}/><meshStandardMaterial color="#82765b" roughness={.9}/></mesh>)}
    <mesh position={[0,.188,0]} onAfterRender={r=>{r.domElement.dataset.robotDustChamberRendered="true";}}>
      <boxGeometry args={[1.10,.025,.56]}/><meshStandardMaterial color={frame} transparent opacity={.18} roughness={.16} depthWrite={false}/>
    </mesh>
    {/* Inlet gasket and sample debris, not live dirt measurements. */}
    <mesh ref={inletGasket} position={[-.10,-.1225,-.15]} rotation={[-Math.PI/2,0,0]} onAfterRender={r=>{
      if(inletGasket.current)r.domElement.dataset.robotBinInletWorld=inletGasket.current.getWorldPosition(new Vector3()).toArray().join(",");
    }}><ringGeometry args={[.095,.13,32]}/><meshStandardMaterial color="#243b43" side={2}/></mesh>
    {Array.from({length:8},(_,i)=><mesh key={i} position={[-.36+(i%4)*.16,-.065,-.13+Math.floor(i/4)*.22]} rotation={[i*.31,i*.7,0]}>
      <dodecahedronGeometry args={[.035+(i%3)*.012,0]}/><meshStandardMaterial color={i%2?"#9c7951":"#665748"} roughness={1}/>
    </mesh>)}
    <mesh position={[.62,.045,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.105,.105,.23,24]}/><meshStandardMaterial color="#506777" roughness={.48}/></mesh>
    <group position={[.84,.045,0]}>
      <mesh rotation={[0,0,Math.PI/2]} castShadow onAfterRender={r=>{r.domElement.dataset.robotBlowerRendered="true";}}>
        <cylinderGeometry args={[.20,.20,.15,36]}/><meshStandardMaterial color={highlight?f.highlight:"#344b5a"} metalness={.35} roughness={.45}/>
      </mesh>
      <mesh position={[.082,0,0]} rotation={[0,Math.PI/2,0]}><ringGeometry args={[.105,.175,32]}/><meshStandardMaterial color="#b4c5cb" metalness={.5} roughness={.35}/></mesh>
      <DemoSpin clock={clock} axis="x" rate={8} marker="robotDemoFanAngle">
        {Array.from({length:6},(_,i)=><group key={i} rotation={[i*Math.PI/3,0,0]}><mesh position={[.09,.075,0]}><boxGeometry args={[.018,.10,.043]}/><meshStandardMaterial color="#9eb3bd" metalness={.4}/></mesh></group>)}
      </DemoSpin>
      <mesh position={[0,.16,.08]}><boxGeometry args={[.15,.12,.17]}/><meshStandardMaterial color="#506777"/></mesh>
    </group>
  </group>;
}

/** Main roller crosses the real opening in the conceptual intake plate. */
export function MainRoller({highlight,clock}:{highlight:boolean;clock?:DemoClock}){
  const curves=useMemo(()=>[0,Math.PI].map(offset=>new CatmullRomCurve3(Array.from({length:65},(_,i)=>{
    const t=i/64,angle=offset+t*Math.PI*4;
    return new Vector3(-.64+1.28*t,Math.cos(angle)*.19,Math.sin(angle)*.19);
  }))),[]);
  return <group position={[0,-.20,.39]}>
    <mesh rotation={[0,0,Math.PI/2]} onAfterRender={r=>{r.domElement.dataset.robotMainRollerRendered="true";}}>
      <cylinderGeometry args={[.17,.17,1.28,32]}/><meshStandardMaterial color={highlight?f.highlight:"#ac7645"} roughness={.71}/>
    </mesh>
    <DemoSpin clock={clock} axis="x" rate={-4.2} marker="robotDemoRollerAngle">
      {curves.map((curve,i)=><mesh key={i}><tubeGeometry args={[curve,64,.026,6,false]}/><meshStandardMaterial color={i?"#253d43":"#d4ad70"} roughness={.92}/></mesh>)}
    </DemoSpin>
    {[-1,1].map(side=><mesh key={side} position={[side*.65,0,0]} rotation={[0,0,Math.PI/2]}>
      <cylinderGeometry args={[.095,.095,.07,24]}/><meshStandardMaterial color={f.metal} metalness={.5}/>
    </mesh>)}
  </group>;
}

/** A real open-ended duct surface from the roller pocket to the bin gasket.
 * At separation zero the outlet Y matches the bin floor inlet exactly:
 * drive -0.08 + 0.0875 = bin 0.13 - 0.1225. This is conceptual geometry. */
function IntakeChannel(){
  const outlet=useRef<Mesh>(null);
  const centerline=useMemo(()=>new CatmullRomCurve3([
    new Vector3(-.25,-.055,.39),
    new Vector3(-.25,-.005,.46),
    new Vector3(-.25,.045,.57),
    new Vector3(-.25,.0875,.57),
  ]),[]);
  return <group>
    <mesh onAfterRender={r=>{r.domElement.dataset.robotIntakeChannelRendered="true";}}>
      <tubeGeometry args={[centerline,24,.13,20,false]}/>
      <meshStandardMaterial color="#527481" transparent opacity={.42} depthWrite={false} side={2} roughness={.5}/>
    </mesh>
    <mesh ref={outlet} position={[-.25,.0875,.57]} rotation={[-Math.PI/2,0,0]} onAfterRender={r=>{
      r.domElement.dataset.robotIntakeDuctRendered="true";
      if(outlet.current)r.domElement.dataset.robotIntakeOutletWorld=outlet.current.getWorldPosition(new Vector3()).toArray().join(",");
    }}>
      <ringGeometry args={[.095,.13,32]}/><meshStandardMaterial color="#b6c8cb" side={2} roughness={.62}/>
    </mesh>
  </group>;
}

/** Retain one rear-left quarter of the lathed casing rather than making
 * the complete body transparent. The exposed radial section has visible edges. */
export function CutawayLathe({profile,color,marker}:{profile:Vector2[];color:string;marker:string}){
  const mesh=useRef<Mesh<LatheGeometry>>(null);
  const start=Math.PI, sweep=Math.PI/2;
  const edges=useMemo(()=>[start,start+sweep].map(phi=>profile.map(v=>[Math.sin(phi)*v.x,v.y,Math.cos(phi)*v.x] as [number,number,number])),[profile,start,sweep]);
  return <group>
    <mesh ref={mesh} castShadow receiveShadow onAfterRender={r=>{
      if(mesh.current)r.domElement.dataset[marker]=String(mesh.current.geometry.parameters.phiLength);
    }}>
      <latheGeometry args={[profile,32,start,sweep]}/>
      <meshStandardMaterial color={color} metalness={.22} roughness={.43} side={2}/>
    </mesh>
    {edges.map((points,i)=><Line key={i} points={points} color="#f4d28c" lineWidth={2}/>)}
  </group>;
}

export function DriveDetails({highlight}:{highlight:boolean}){
  return <>
    <IntakeChannel/>
    {/* Two independent motor / gearbox housings next to their wheels. */}
    {[-1,1].map(side=><group key={side} position={[side*.82,-.045,0]}>
      <mesh rotation={[0,0,Math.PI/2]} castShadow onAfterRender={r=>{r.domElement.dataset.robotDriveMotorRendered="true";}}>
        <cylinderGeometry args={[.14,.14,.26,24]}/><meshStandardMaterial color={highlight?f.highlight:f.metal} metalness={.65} roughness={.36}/>
      </mesh>
      <RoundedBox position={[side*.14,0,0]} args={[.18,.27,.31]} radius={.035} smoothness={2}><meshStandardMaterial color="#354553" roughness={.65}/></RoundedBox>
    </group>)}
    {/* Passive front caster, and charging/contact and cliff-sensor details. */}
    <group position={[0,-.19,1.02]}>
      <mesh><cylinderGeometry args={[.16,.16,.075,24]}/><meshStandardMaterial color="#708391"/></mesh>
      <mesh position={[0,-.09,0]} rotation={[0,0,Math.PI/2]} onAfterRender={r=>{r.domElement.dataset.robotCasterRendered="true";}}>
        <cylinderGeometry args={[.14,.14,.16,24]}/><meshStandardMaterial color={f.wheel} roughness={.84}/>
      </mesh>
    </group>
    {[-1,1].map(side=><group key={side}>
      <mesh position={[side*.55,-.123,1.12]}><boxGeometry args={[.18,.027,.12]}/><meshStandardMaterial color="#18272d" roughness={.25}/></mesh>
      <mesh position={[side*.39,-.123,-1.17]}><boxGeometry args={[.15,.028,.13]}/><meshStandardMaterial color="#c6a567" metalness={.65} roughness={.42}/></mesh>
    </group>)}
  </>;
}

function Wire({points,color,rendered=false}:{points:[number,number,number][];color:string;rendered?:boolean}){
  const curve=useMemo(()=>new CatmullRomCurve3(points.map(p=>new Vector3(...p))),[points]);
  return <mesh onAfterRender={rendered?r=>{r.domElement.dataset.robotHarnessRendered="true";}:undefined}>
    <tubeGeometry args={[curve,28,.022,6,false]}/><meshStandardMaterial color={color} roughness={.75}/>
  </mesh>;
}

/** Schematic harnesses follow moving exploded anchors; show only while
 * inspecting electronics or energy. No actual electrical design is claimed. */
export function Harness({progress:p}:{progress:number}){
  const boardY=.31+.63*p, batteryY=.13-.18*p, driveY=-.08-.91*p, lidarY=.88+2.25*p;
  return <group>
    <Wire rendered color="#d95d50" points={[[.18,boardY+.13,-.30],[.4,boardY-.04,-.48],[.54+.48*p,batteryY+.18,-.56],[.72+.48*p,batteryY+.132,-.62]]}/>
    <Wire color="#34414b" points={[[.18,boardY+.13,-.20],[.40,boardY-.05,-.36],[.36+.48*p,batteryY+.18,-.48],[.34+.48*p,batteryY+.132,-.62]]}/>
    <Wire color="#6eb2dc" points={[[.18,boardY+.13,-.06],[.72,boardY-.10,.02],[.82,driveY+.09,.12],[.82,driveY-.045,0]]}/>
    <Wire color="#7ab69b" points={[[.18,boardY+.13,.03],[-.40,boardY-.05,.18],[-.82,driveY+.09,.12],[-.82,driveY-.045,0]]}/>
    <Wire color="#e2bb71" points={[[.18,boardY+.13,-.12],[.64,boardY+.18,-.31],[.58,lidarY-.10,-.20],[0,lidarY-.09,0]]}/>
  </group>;
}

type RoutePoint=[number,number,number];

/** Animate a handful of reusable markers along the exact schematic polyline.
 * No generated dirt quantities, RPM, flow rate or physical measurements. */
function DemoParticles({points,color,clock,marker,count=4}:{points:RoutePoint[];color:string;clock:DemoClock;marker:string;count?:number}){
  const dots=useRef<(Mesh|null)[]>([]);
  const path=useMemo(()=>{
    const vertices=points.map(point=>new Vector3(...point));
    const lengths=vertices.slice(1).map((v,i)=>v.distanceTo(vertices[i]));
    return {vertices,lengths,total:lengths.reduce((sum,n)=>sum+n,0)};
  },[points]);
  useFrame(({gl})=>{
    if(path.total<=0)return;
    dots.current.forEach((dot,i)=>{
      if(!dot)return;
      let distance=((clock.current*.52+i/count)%1)*path.total;
      let j=0;
      while(j<path.lengths.length-1&&distance>path.lengths[j]){
        distance-=path.lengths[j];j++;
      }
      dot.position.lerpVectors(path.vertices[j],path.vertices[j+1],distance/path.lengths[j]);
      if(i===0)gl.domElement.dataset[marker]=dot.position.toArray().map(n=>n.toFixed(5)).join(",");
    });
  });
  return <group>{Array.from({length:count},(_,i)=><mesh key={i} ref={node=>{dots.current[i]=node;}} position={points[0]}>
    <sphereGeometry args={[.035,12,8]}/><meshBasicMaterial color={color} depthWrite={false}/>
  </mesh>)}</group>;
}

/** Dashed explanatory routes, not fluid dynamics or measured dust. */
export function CleaningPath({progress:p,focus,clock}:{progress:number;focus?:"bin"|"drive"|null;clock?:DemoClock}){
  const drive=-.08-.91*p, bin=.13-.40*p,z=.72+.65*p;
  const debris=useMemo<RoutePoint[]>(()=>focus==="bin"
    ?[[-.25,bin-.13,z-.15],[-.25,bin+.07,z],[-.39,bin+.07,z+.12]]
    :focus==="drive"
      ?[[-1.10,-.35-1.50*p,.78],[-.63,drive-.31,.57],[0,drive-.20,.39]]
      :[[-1.10,-.35-1.50*p,.78],[-.63,drive-.31,.57],[0,drive-.20,.39],[-.25,bin-.13,z-.15],[-.25,bin+.07,z]], [focus,drive,bin,z,p]);
  // Clean-air markers start on the downstream side of the filter; debris
  // ends inside the bin and never travels through the filter or blower.
  const air=useMemo<RoutePoint[]>(()=>[[.35,bin+.07,z],[.69,bin+.07,z],[.69,bin+.22,z+.10]],[bin,z]);
  return <group>
    <Line points={debris} color="#e4b46c" lineWidth={2.5} dashed dashSize={.10} gapSize={.06}/>
    {focus!=="drive"&&<Line points={air} color="#80d6e5" lineWidth={2.5} dashed dashSize={.10} gapSize={.06}/>}
    <mesh position={focus==="drive"?[0,drive-.20,.39]:[-.25,bin+.07,z]} onAfterRender={r=>{r.domElement.dataset.robotCleaningPathRendered="true";}}>
      <sphereGeometry args={[.045,12,8]}/><meshBasicMaterial color="#e4b46c"/>
    </mesh>
    {focus&&clock&&<DemoParticles points={debris} color="#f4c985" clock={clock} marker="robotDemoDustPosition"/>}
    {focus==="bin"&&clock&&<DemoParticles points={air} color="#9ce8f7" clock={clock} marker="robotDemoAirPosition" count={3}/>}
  </group>;
}


export const focusLabels={
  bin:["محفظه زباله","فیلتر","فن مکش"],
  drive:["برس اصلی و دهانه","چرخ محرک","چرخ هرزگرد","برس کناری"],
} as const;

/** Numbered labels use the same local coordinates as the existing meshes.
 * Leader endpoints remain attached while the presenter orbits the view. */
export function EngineeringCallouts({part,progress:p}:{part:"bin"|"drive";progress:number}){
  const y=.13-.40*p,z=.72+.65*p,drive=-.08-.91*p;
  type Point=[number,number,number];
  const anchors:{point:Point;label:Point}[]=part==="bin"?[
    {point:[-.48,y+.19,z],label:[-.75,y+.48,z]},
    {point:[.33,y+.14,z],label:[.30,y+.54,z-.12]},
    {point:[.69,y+.16,z],label:[.99,y+.44,z]},
  ]:[
    {point:[0,drive-.38,.39],label:[-.10,drive-.68,.18]},
    {point:[1.04,drive-.16,0],label:[1.30,drive-.38,-.16]},
    {point:[0,drive-.28,1.02],label:[.24,drive-.43,1.28]},
    {point:[-.91,-.35-1.50*p,.78],label:[-1.25,-.53-1.50*p,.85]},
  ];
  return <group>{anchors.map(({point,label},i)=><group key={i}>
    <Line points={[point,label]} color="#f4d28c" lineWidth={1.4}/>
    <mesh position={point}><sphereGeometry args={[.023,12,8]}/><meshBasicMaterial color="#f4d28c"/></mesh>
    <Html position={label} center zIndexRange={[8,0]} style={{pointerEvents:"none"}}>
      <span className="engineering-marker" data-engineering-marker={i+1} aria-hidden="true">{i+1}</span>
    </Html>
  </group>)}</group>;
}
