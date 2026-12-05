import { useEffect, useMemo } from "react";
import { CanvasTexture, DirectionalLight, RepeatWrapping, Shape, SRGBColorSpace } from "three";
import type { SimulationSnapshot } from "../../types";

/** Floor and exterior walls share the exact backend perimeter.
 * The current orthogonal L-shaped plan has one rectangular exterior cutout. */

export const zoneNames:Record<string,string>={living:"نشیمن",kitchen:"آشپزخانه","main-bedroom":"اتاق خواب","guest-bedroom":"اتاق دوم",bathroom:"حمام",wc:"سرویس بهداشتی",hallway:"راهرو"};
export const finishColors={wood:"#b29a7c",stone:"#c1bdb1",tile:"#b8d5d5"} as const;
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

export function HomeArchitecture({world}:{world:SimulationSnapshot["world"]}){
  const outline=world.floor_outline??[[0,0],[world.width_m,0],[world.width_m,world.height_m],[0,world.height_m]];
  const shapeKey=JSON.stringify(outline);
  const shape=useMemo(()=>{
    const points=JSON.parse(shapeKey) as [number,number][];
    const s=new Shape();
    points.forEach(([x,y],i)=>{if(i===0)s.moveTo(x,-y);else s.lineTo(x,-y);});
    s.closePath();return s;
  },[shapeKey]);
  return <group>
    <mesh position={[0,-.17,0]} rotation={[-Math.PI/2,0,0]} receiveShadow onAfterRender={(renderer,scene)=>{
      renderer.domElement.dataset.homeFloorRendered="true";
      const key=scene.getObjectByName("home-daylight-key");
      if(key instanceof DirectionalLight && key.shadow.map){
        renderer.domElement.dataset.homeShadowTarget=key.target.position.toArray().join(",");
        renderer.domElement.dataset.homeShadowExtent=String(key.shadow.camera.right);
      }
    }}>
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
