import { useLayoutEffect, useRef, type RefObject } from "react";
import { useThree } from "@react-three/fiber";
import { PerspectiveCamera, Vector3 } from "three";
import type { SimulationSnapshot } from "../../types";

/** Fit the actual room polygon, including a conservative height and wall margin.
 * Ignore exterior cutouts and keep the existing orbit target and controls.
 * Refit on layout/viewport changes until the presenter takes control. */
export function FitRoomCamera({world,top,layout,manualOrbit}:{world:SimulationSnapshot["world"];top:boolean;layout:SimulationSnapshot["room_layout"];manualOrbit:RefObject<boolean>}){
  const {camera,size,invalidate,gl}=useThree();
  const width=world.width_m,height=world.height_m;
  const fittedGeometry=useRef<string|null>(null);
  const outlineKey=JSON.stringify(world.floor_outline??[[0,0],[width,0],[width,height],[0,height]]);
  const geometryKey=JSON.stringify([width,height,outlineKey,top,layout]);
  useLayoutEffect(()=>{
    if(!(camera instanceof PerspectiveCamera)||size.width<=0||size.height<=0)return;
    if(fittedGeometry.current===geometryKey&&manualOrbit.current){
      // A viewport-only resize must preserve a deliberate orbit and zoom.
      invalidate();
      return;
    }
    if(fittedGeometry.current!==geometryKey)manualOrbit.current=false;
    fittedGeometry.current=geometryKey;
    const center=new Vector3(width/2,0,height/2);
    const normal=(top?new Vector3(0,1,.001):layout==="baseline"||!layout?new Vector3(.56,.96,.75):new Vector3(.52,.9,-.73)).normalize();
    const right=new Vector3(0,1,0).cross(normal).normalize();
    const up=new Vector3().crossVectors(normal,right).normalize();
    const tanV=Math.tan(camera.fov*Math.PI/360);
    const tanH=tanV*size.width/size.height;
    const outline=JSON.parse(outlineKey) as [number,number][];
    const corners=outline.flatMap(([x,z])=>[-.14,.14].flatMap(dx=>[-.14,.14].flatMap(dz=>[-.18,1.55].map(y=>new Vector3(x+dx,y,z+dz)))));
    let distance=4;
    for(const point of corners){
      const offset=point.clone().sub(center);
      distance=Math.max(distance,offset.dot(normal)+1.08*Math.max(Math.abs(offset.dot(right))/tanH,Math.abs(offset.dot(up))/tanV));
    }
    camera.position.copy(center).addScaledVector(normal,distance);
    camera.lookAt(center);camera.updateMatrixWorld();
    const projected=corners.map(point=>point.clone().project(camera));
    const maxX=Math.max(...projected.map(point=>Math.abs(point.x)));
    const maxY=Math.max(...projected.map(point=>Math.abs(point.y)));
    gl.domElement.dataset.roomFitProjection=[maxX,maxY].join(",");
    gl.domElement.dataset.roomFitOutlineVertices=String(outline.length);
    invalidate();
  },[camera,invalidate,gl,size.width,size.height,width,height,outlineKey,top,layout,geometryKey,manualOrbit]);
  return null;
}
