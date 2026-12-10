import {expect,test} from "@playwright/test";
import {Vector3,Spherical} from "three";
import {cameraReframe} from "../src/components/scene/cameraReframe";

test("camera reset path follows a bounded spherical arc",()=>{
  const center=new Vector3(4,0,3);
  const from=new Vector3().setFromSpherical(new Spherical(7,.8,3.05)).add(center);
  const to=new Vector3().setFromSpherical(new Spherical(13,.55,-3.05)).add(center);
  expect(cameraReframe(from,to,center,0).toArray()).toEqual(from.toArray());
  expect(cameraReframe(from,to,center,1).toArray()).toEqual(to.toArray());
  for(let i=0;i<=100;i++){
    const p=cameraReframe(from,to,center,i/100).sub(center),s=new Spherical().setFromVector3(p);
    expect(s.radius).toBeGreaterThanOrEqual(7-1e-8);
    expect(s.radius).toBeLessThanOrEqual(13+1e-8);
    expect(Math.abs(s.theta)).toBeGreaterThan(3);
    expect(s.phi).toBeGreaterThanOrEqual(.55-1e-8);
    expect(s.phi).toBeLessThanOrEqual(.8+1e-8);
  }
});

test("explicit normal-motion camera reset preserves the actual paused session and canvas",async({page,baseURL},info)=>{
  test.setTimeout(90000);
  const origin=new URL(baseURL!).origin,external:string[]=[],errors:string[]=[];
  let writes=0;
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol)||url.origin===origin){
      if(url.pathname.endsWith("/commands")&&route.request().method()==="POST")writes++;
      return route.continue();
    }
    external.push(url.href);return route.abort();
  });
  page.on("pageerror",error=>errors.push(error.message));
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  const canvas=lab.locator(".room-viewport canvas");
  const camera=()=>canvas.getAttribute("data-room-orbit-camera");
  await expect(canvas).toHaveAttribute("data-room-fit-state","settled");
  await expect(canvas).toHaveAttribute("data-room-orbit-camera",/^-?\d/);
  const original=await camera(),box=(await canvas.boundingBox())!;
  const tick=await lab.getByLabel("Live simulation tick").textContent(),before=writes;
  await canvas.evaluate(el=>{el.dataset.reframeProbe="same";});
  await page.mouse.move(box.x+box.width*.55,box.y+box.height*.55);
  await page.mouse.down();await page.mouse.move(box.x+box.width*.55+65,box.y+box.height*.55+20,{steps:10});await page.mouse.up();
  await expect.poll(camera).not.toBe(original);
  await lab.getByRole("button",{name:"3D",exact:true}).click();
  await expect(canvas).toHaveAttribute("data-room-fit-state","settled");
  await expect.poll(camera).toBe(original);
  await expect(canvas).toHaveAttribute("data-reframe-probe","same");
  await expect(lab.getByLabel("Live simulation tick")).toHaveText(tick!);
  expect(writes).toBe(before);
  const projection=(await canvas.getAttribute("data-room-fit-projection"))!.split(",").map(Number);
  expect(Math.max(...projection)).toBeLessThanOrEqual(.95);
  await page.screenshot({path:info.outputPath("guided-camera-reframed.png"),animations:"disabled"});
  expect(external).toEqual([]);expect(errors).toEqual([]);
});
