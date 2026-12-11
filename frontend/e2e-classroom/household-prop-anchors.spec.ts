import {test,expect} from "@playwright/test";
import {bookGeometry,bookGripLocal,bookHandTarget,laptopGeometry,seatedInteraction,solveArm,armLengths} from "../src/components/scene/householdInteraction";
import {Matrix4,Vector3,Euler,Quaternion} from "three";

test("reading targets match both authored leaf transforms and stay within the two-link arm reach",()=>{
  test.setTimeout(90000);
  const root=new Matrix4().compose(new Vector3(...bookGeometry.position),new Quaternion().setFromEuler(new Euler(bookGeometry.tilt,0,0)),new Vector3(1,1,1));
  for(let i=0;i<=320;i++){
    const t=i/20;
    for(const side of [-1,1]){
      const a=seatedInteraction("reading",t,side);
      const transform=new Matrix4().makeRotationZ(side<0?bookGeometry.leftAngle:a.pageAngle);
      transform.setPosition(side<0?bookGeometry.leftCenter:0,side<0?0:bookGeometry.pageLift,0);
      const expected=new Vector3(...(side<0?bookGripLocal.left:bookGripLocal.right)).applyMatrix4(transform).applyMatrix4(root);
      expect(expected.distanceTo(new Vector3(...bookHandTarget(a.pageAngle,side)))).toBeLessThan(1e-8);
      const pose=solveArm([side*.195,.42,.015],a.target,side);
      expect(new Vector3(...pose.hand).distanceTo(expected)).toBeLessThan(1e-8);
      expect(new Vector3(...pose.shoulder).distanceTo(expected)).toBeLessThan(armLengths.upper+armLengths.lower-.001);
    }
  }
  expect(seatedInteraction("reading",0,1)).toEqual(seatedInteraction("reading",16,1));
});

test("laptop typing uses keyboard elevation and hands move smoothly to a distinct rest pose",()=>{
  for(const side of [-1,1]){
    const rest=seatedInteraction("laptop",12,side);
    expect(rest.active).toBe(0);
    expect(rest.target).toEqual([side*.20,.17,.13]);
    for(let i=0;i<=320;i++){
      const a=seatedInteraction("laptop",i/20,side);
      if(a.active===1){
        expect(a.target[1]-.033).toBeGreaterThanOrEqual(laptopGeometry.position[1]+laptopGeometry.keyboardY-1e-8);
        expect(Math.abs(a.target[2]-laptopGeometry.position[2]+.015)).toBeLessThanOrEqual(.02500001);
      }
      const pose=solveArm([side*.195,.42,.015],a.target,side);
      expect(Math.hypot(...pose.hand.map((n,k)=>n-a.target[k]))).toBeLessThan(1e-8);
    }
  }
});
