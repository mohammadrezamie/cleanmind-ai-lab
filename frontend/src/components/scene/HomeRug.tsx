import { useEffect, useMemo } from "react";
import { CanvasTexture, SRGBColorSpace } from "three";

/** Original geometric carpet ornament; a visual-only flat surface below
 * the actual coverage overlay. No external texture, or rug collision model. */
export function HomeRug({apartment=false}:{apartment?:boolean}={}){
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
