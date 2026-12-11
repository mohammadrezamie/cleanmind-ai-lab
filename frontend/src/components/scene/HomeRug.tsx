import { memo, useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";

/** Shared visual footprint in world metres. The rug is not a collider. */
export function homeRugBounds(apartment:boolean,iranianApartment=false) {
  if(iranianApartment)return {x:1.55,y:1.22,width:3.0,depth:2.08};
  return apartment ? {x:1.025,y:.845,width:2.65,depth:1.75} : {x:2.32,y:1.47,width:2.8,depth:2.1};
}
export const rugPalette={field:"#743b3b",border:"#d0b181",ink:"#263b48",accent:"#a96c4b",cream:"#e8d2a6"} as const;

/** Original geometric carpet ornament; a visual-only flat surface below
 * the actual coverage overlay. No external texture, or rug collision model. */
function HomeRugModel({apartment=false,iranianApartment=false}:{apartment?:boolean;iranianApartment?:boolean}={}){
  const texture=useMemo(()=>{
    const canvas=document.createElement("canvas");
    canvas.width=1024;canvas.height=768;
    const ctx=canvas.getContext("2d");
    if(!ctx)return null;
    const {field,border,ink,accent,cream}=rugPalette;
    ctx.fillStyle=field;ctx.fillRect(0,0,1024,768);
    const diamond=(x:number,y:number,rx:number,ry:number,color:string)=>{
      ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x,y-ry);ctx.lineTo(x+rx,y);ctx.lineTo(x,y+ry);ctx.lineTo(x-rx,y);ctx.closePath();ctx.fill();
    };
    const rosette=(x:number,y:number,r:number)=>{
      diamond(x,y,r,r,ink);
      diamond(x,y,r*.79,r*.79,border);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4;
        ctx.save();ctx.translate(x+Math.cos(a)*r*.44,y+Math.sin(a)*r*.44);ctx.rotate(a);
        ctx.fillStyle=accent;ctx.beginPath();ctx.ellipse(0,0,r*.26,r*.115,0,0,Math.PI*2);ctx.fill();ctx.restore();
      }
      diamond(x,y,r*.22,r*.22,cream);
    };
    // Small deterministic woven marks give the flat surface a subtle texture.
    ctx.strokeStyle="#f1d8b012";ctx.lineWidth=1;
    for(let y=2;y<768;y+=4){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(1024,y);ctx.stroke();}
    for(const [inset,color,width] of [[9,ink,9],[22,border,5],[35,ink,16],[63,border,5],[78,accent,8],[91,cream,3]] as const){
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.strokeRect(inset,inset,1024-2*inset,768-2*inset);
    }
    for(let x=62;x<990;x+=50){rosette(x,48,13);rosette(x,720,13);}
    for(let y=98;y<690;y+=48){rosette(48,y,13);rosette(976,y,13);}
    // Mirrored motif lattice around an elongated central medallion.
    for(let y=145;y<=623;y+=95)for(let x=145;x<=879;x+=92){
      if(Math.abs(x-512)/260+Math.abs(y-384)/190<1.17)continue;
      rosette(x,y,25);
    }
    for(const [rx,ry,color] of [[258,195,cream],[248,185,ink],[224,165,border],[208,151,field],[162,113,accent],[145,100,ink]] as const)diamond(512,384,rx,ry,color);
    rosette(512,384,83);
    for(const [x,y] of [[125,125],[899,125],[125,643],[899,643]])rosette(x,y,32);
    const result=new CanvasTexture(canvas);result.colorSpace=SRGBColorSpace;result.anisotropy=4;return result;
  },[]);
  useEffect(()=>()=>{texture?.dispose();},[texture]);
  const b=homeRugBounds(apartment,iranianApartment);
  return <mesh position={[b.x+b.width/2,-.060,b.y+b.depth/2]} rotation={[-Math.PI/2,0,0]} receiveShadow onAfterRender={renderer=>{renderer.domElement.dataset.homeRugRendered="true";}}>
    <planeGeometry args={[b.width,b.depth]}/><meshStandardMaterial map={texture??undefined} color={texture?"#ffffff":rugPalette.field} roughness={1}/>
  </mesh>;
}

export const HomeRug=memo(HomeRugModel);
