import { useLayoutEffect, useRef, type RefObject } from "react";
import { useFrame,useThree } from "@react-three/fiber";
import { PerspectiveCamera, Vector3 } from "three";
import type { SimulationSnapshot } from "../../types";
import {cameraReframe} from "./cameraReframe";

type Reframe={from:Vector3;to:Vector3;center:Vector3;corners:Vector3[];elapsed:number};
const duration=.32;

/** Fit the actual room polygon, including a conservative height and wall margin.
 * Initial fit and resize are immediate. Only an explicit reset after a manual
 * gesture is animated. A new presenter gesture cancels the animation. */
export function FitRoomCamera({world,top,layout,manualOrbit,reset=0,reduced=false}:{world:SimulationSnapshot["world"];top:boolean;layout:SimulationSnapshot["room_layout"];manualOrbit:RefObject<boolean>;reset?:number;reduced?:boolean}){
  const {camera,size,invalidate,gl}=useThree();
  const width=world.width_m,height=world.height_m;
  const fittedGeometry=useRef<string|null>(null);
  const lastReset=useRef(reset);
  const tween=useRef<Reframe|null>(null);
  const outlineKey=JSON.stringify(world.floor_outline??[[0,0],[width,0],[width,height],[0,height]]);
  const geometryKey=JSON.stringify([width,height,outlineKey,top,layout]);
  const settle=(center:Vector3,to:Vector3,corners:Vector3[])=>{
    camera.position.copy(to);camera.lookAt(center);camera.updateMatrixWorld();
    const projected=corners.map(point=>point.clone().project(camera));
    const maxX=Math.max(...projected.map(point=>Math.abs(point.x)));
    const maxY=Math.max(...projected.map(point=>Math.abs(point.y)));
    gl.domElement.dataset.roomFitProjection=[maxX,maxY].join(",");
    gl.domElement.dataset.roomFitOutlineVertices=String(outlineKey==="[]"?0:JSON.parse(outlineKey).length);
    gl.domElement.dataset.roomFitState="settled";
    tween.current=null;
    invalidate();
  };
  useFrame((_,dt)=>{
    const active=tween.current;
    if(!active)return;
    if(manualOrbit.current){tween.current=null;gl.domElement.dataset.roomFitState="manual";return;}
    active.elapsed+=Math.min(.1,Math.max(0,dt));
    if(active.elapsed>=duration||reduced){settle(active.center,active.to,active.corners);return;}
    camera.position.copy(cameraReframe(active.from,active.to,active.center,active.elapsed/duration));
    camera.lookAt(active.center);camera.updateMatrixWorld();
    invalidate();
  });
  useLayoutEffect(()=>{
    if(!(camera instanceof PerspectiveCamera)||size.width<=0||size.height<=0)return;
    const same=fittedGeometry.current===geometryKey;
    const explicit=lastReset.current!==reset;
    lastReset.current=reset;
    if(same&&manualOrbit.current&&!explicit){invalidate();return;}
    const animate=same&&explicit&&manualOrbit.current&&!reduced&&!top;
    manualOrbit.current=false;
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
    const to=center.clone().addScaledVector(normal,distance);
    if(animate&&camera.position.distanceTo(to)>.001){
      tween.current={from:camera.position.clone(),to,center,corners,elapsed:0};
      gl.domElement.dataset.roomFitState="reframing";
      invalidate();
    }else settle(center,to,corners);
  },[camera,invalidate,gl,size.width,size.height,width,height,outlineKey,top,layout,geometryKey,manualOrbit,reset,reduced]);
  return null;
}
