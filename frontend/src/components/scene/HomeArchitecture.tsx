import { memo, useEffect, useMemo } from "react";
import {sameArchitecture} from "./sceneGeometryEquality";
import {doorThresholds} from "./doorThresholds";
import { CanvasTexture, DirectionalLight, PointLight, RepeatWrapping, Shape, SRGBColorSpace } from "three";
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
    // Original two-metre material swatches. Seeded local detail, generated
    // only when the zone finish or dimensions change; no per-frame noise.
    const spacing=zone.finish==="wood"?32:64;
    let seed=zone.finish==="wood"?271:zone.finish==="tile"?419:587;
    const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
    const wood=["#bca68a","#a99071","#b49b7c","#c1ac92","#b7a085"];
    const tile=zone.finish==="tile"?["#bfdddd","#c9e2e0","#b1d0d0"]:["#c4c0b5","#d0cbbf","#b9b6ad"];
    if(zone.finish==="wood"){
      for(let y=0;y<256;y+=spacing){
        const row=y/spacing;
        // Alternate the plank joints without adding collision geometry.
        const joint=(row%2)*64+32;
        for(let x=joint-128,i=0;x<256;x+=128,i++){
          c.fillStyle=wood[(row+i*2)%wood.length];c.fillRect(x,y,128,spacing);
          c.strokeStyle="#806b536b";c.lineWidth=1.2;c.strokeRect(x,y,128,spacing);
          c.save();c.beginPath();c.rect(x+1,y+1,126,spacing-2);c.clip();
          for(let j=0;j<10;j++){
            const yy=y+2+j*2.9,variation=(random()-.5)*5;
            c.strokeStyle=j%2?"#ede0cc45":"#80684d35";c.lineWidth=.6;
            c.beginPath();c.moveTo(x,yy);c.bezierCurveTo(x+42,yy+variation,x+86,yy-variation,x+128,yy);c.stroke();
          }
          c.restore();
        }
      }
    }else{
      for(let y=0;y<256;y+=64)for(let x=0;x<256;x+=64){
        c.fillStyle=tile[(x/64+2*y/64)%tile.length];c.fillRect(x,y,64,64);
        c.save();c.beginPath();c.rect(x+1,y+1,62,62);c.clip();
        // Subtle stone veining or glazed ceramic mottling rather than
        // a strong identical diagonal mark on every tile.
        for(let j=0;j<5;j++){
          const xx=x+random()*64,yy=y+random()*64;
          c.strokeStyle=zone.finish==="tile"?"#eff9f625":"#827c7030";c.lineWidth=.4+random()*.8;
          c.beginPath();c.moveTo(xx,yy);c.bezierCurveTo(xx+12,yy-18,xx+24,yy+8,xx+42,yy-12);c.stroke();
        }
        c.restore();
        c.strokeStyle="#82908d55";c.lineWidth=1.5;c.strokeRect(x,y,64,64);
        c.strokeStyle="#f1f0e855";c.lineWidth=.7;c.beginPath();c.moveTo(x+1,y+63);c.lineTo(x+1,y+1);c.lineTo(x+63,y+1);c.stroke();
      }
    }
    const t=new CanvasTexture(canvas);t.colorSpace=SRGBColorSpace;t.wrapS=t.wrapT=RepeatWrapping;t.repeat.set(zone.width/2,zone.height/2);t.anisotropy=4;return t;
  },[zone.finish,zone.width,zone.height]);
  useEffect(()=>()=>texture?.dispose(),[texture]);
  return <mesh position={[zone.x+zone.width/2,-.064,zone.y+zone.height/2]} rotation={[-Math.PI/2,0,0]} receiveShadow onAfterRender={renderer=>{
      renderer.domElement.dataset.roomFinishesRendered="true";
      const marker={wood:"homeWoodRendered",stone:"homeStoneRendered",tile:"homeTileRendered"} as const;
      renderer.domElement.dataset[marker[zone.finish]]="true";
    }}>
    <planeGeometry args={[zone.width,zone.height]}/><meshStandardMaterial color={texture?"#ffffff":finishColors[zone.finish]} map={texture??undefined} roughness={zone.finish==="wood"?.86:zone.finish==="tile"?.66:.79}/>
  </mesh>;
}

function HomeArchitectureModel({world}:{world:SimulationSnapshot["world"]}){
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
        renderer.domElement.dataset.homeShadowBounds=[key.shadow.camera.left,key.shadow.camera.right,key.shadow.camera.bottom,key.shadow.camera.top].join(",");
        renderer.domElement.dataset.homeShadowMapSize=key.shadow.mapSize.toArray().join(",");
        renderer.domElement.dataset.homeKeyLight=key.color.getHexString()+":"+key.intensity.toFixed(2);
        const lamp=scene.getObjectByName("home-console-lamp");
        renderer.domElement.dataset.homeAccentLight=lamp instanceof PointLight&&!lamp.castShadow?"on":"off";
      }
    }}>
      <extrudeGeometry args={[shape,{depth:.10,bevelEnabled:false}]}/><meshStandardMaterial color="#a59a87" roughness={.95}/>
    </mesh>
    {world.zones?.map(zone=><ZoneSurface key={zone.room_id} zone={zone}/>)}
    {doorThresholds(world).map(t=><mesh key={t.id} name={"home-threshold-"+t.id} position={[t.x+t.width/2,-.063,t.z+t.depth/2]} rotation={[-Math.PI/2,0,0]} receiveShadow onAfterRender={r=>{r.domElement.dataset["homeThreshold"+t.id.replace(/(^|-)([a-z0-9])/g,(_m,_sep,c:string)=>c.toUpperCase())]="true";}}><planeGeometry args={[t.width,t.depth]}/><meshStandardMaterial color="#a28d71" roughness={.73}/></mesh>)}
    {outline.map(([x,y],i)=>{
      const [nx,ny]=outline[(i+1)%outline.length];
      const dx=nx-x,dy=ny-y,len=Math.hypot(dx,dy);
      return <group key={i} position={[(x+nx)/2+.06*dy/len,.40,(y+ny)/2-.06*dx/len]} rotation={[0,-Math.atan2(dy,dx),0]}>
        {/* Three finish bands fill precisely the previous wall volume:
            local bottom -0.47, top +0.47; no extension into free space. */}
        <mesh position={[0,-.415,0]} castShadow receiveShadow>
          <boxGeometry args={[len,.11,.12]}/><meshStandardMaterial color="#8f8475" roughness={.86}/>
        </mesh>
        <mesh position={[0,-.015,0]} castShadow receiveShadow>
          <boxGeometry args={[len,.69,.12]}/><meshStandardMaterial color="#c9c1b2" roughness={.94}/>
        </mesh>
        <mesh position={[0,.40,0]} castShadow receiveShadow onAfterRender={renderer=>{renderer.domElement.dataset.homeWallFinishRendered="true";}}>
          <boxGeometry args={[len,.14,.12]}/><meshStandardMaterial color="#e2dbce" roughness={.88}/>
        </mesh>
      </group>;
    })}
  </group>;
}

export const HomeArchitecture=memo(HomeArchitectureModel,(a,b)=>sameArchitecture(a.world,b.world));
