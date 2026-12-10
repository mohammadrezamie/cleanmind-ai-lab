import {expect, test} from "@playwright/test";
import {robotReadout,liveTrim} from "../src/components/robotReadout";
import type {SimulationSnapshot} from "../src/types";

test("the detailed vacuum follows the actual Python pose and physical radius",async({page,baseURL},info)=>{
  const origin=new URL(baseURL!).origin;
  const external:string[]=[],errors:string[]=[];
  await page.route(/.*/,route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol)||url.origin===origin)return route.continue();
    external.push(url.href);return route.abort();
  });
  page.on("pageerror",error=>errors.push(error.message));
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:/Robot anatomy/}).click();
  const anatomy=page.getByRole("main",{name:"Robot anatomy"});
  const anatomyCanvas=anatomy.locator("canvas");
  await expect(anatomyCanvas).toHaveAttribute("data-robot-control-detail-rendered","true");
  const sharedLayout=await anatomyCanvas.getAttribute("data-robot-lid-layout");
  expect(sharedLayout).toBe("0.52300,-0.55700");
  await expect(anatomyCanvas).toHaveAttribute("data-robot-vent-instances","7");
  await expect(anatomyCanvas).toHaveAttribute("data-robot-shell-surface","0.08,0.36");
  const shellSurface=await anatomyCanvas.getAttribute("data-robot-shell-surface");
  await page.screenshot({path:info.outputPath("guided-robot-studio-finish.png"),animations:"disabled"});
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  const prepared=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="integrated_mission");
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
  const initial=await (await prepared).json();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  const canvas=lab.locator(".room-viewport canvas");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(canvas).toHaveAttribute("data-live-vacuum-control-detail-rendered","true");
  const checkTransform=async(snapshot:typeof initial)=>{
    const {pose,radius_m}=snapshot.robot;
    const target=[pose.x,pose.y,pose.heading,radius_m];
    await expect.poll(async()=>{
      const raw=await canvas.getAttribute("data-live-vacuum-transform");
      const values=raw?.split(",").map(Number);
      if(!values||values.length!==4||values.some(v=>!Number.isFinite(v)))return Infinity;
      return Math.max(...values.map((v,i)=>Math.abs(v-target[i])));
    }).toBeLessThan(1e-6);
  };
  await expect(canvas).toHaveAttribute("data-live-vacuum-lid-layout",sharedLayout!);
  await expect(canvas).toHaveAttribute("data-live-vacuum-vent-instances","7");
  await expect(canvas).toHaveAttribute("data-live-vacuum-shell-surface",shellSurface!);
  for(const name of ["lidar","roller","caster","left-contact","right-contact"]){
    await expect(canvas).toHaveAttribute("data-live-vacuum-"+name+"-rendered","true");
  }
  await checkTransform(initial);
  const checkReadout=async(snapshot:SimulationSnapshot)=>{
    const data=robotReadout(snapshot);
    await expect(canvas).toHaveAttribute("data-live-vacuum-mode",data.mode);
    await expect(canvas).toHaveAttribute("data-live-vacuum-battery",String(data.battery));
    await expect(canvas).toHaveAttribute("data-live-vacuum-battery-arc",data.fraction.toFixed(6));
    await expect(canvas).toHaveAttribute("data-live-vacuum-heading-trim","rendered");
    const {pose,radius_m}=snapshot.robot;
    const x=pose.x+Math.cos(pose.heading)*radius_m*liveTrim.headingTip;
    const y=pose.y+Math.sin(pose.heading)*radius_m*liveTrim.headingTip;
    await expect.poll(async()=>{
      const p=(await canvas.getAttribute("data-live-vacuum-heading-tip"))?.split(",").map(Number);
      return p?.length===2?Math.hypot(p[0]-x,p[1]-y):Infinity;
    }).toBeLessThan(1e-5);
  };
  await checkReadout(initial);
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("0");
  const step=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="single_step");
  await lab.getByLabel("Step live run").click();
  const actual=await (await step).json();
  expect(actual.tick).toBe(1);
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
  await checkTransform(actual);
  await checkReadout(actual);
  await lab.getByRole("group",{name:"Room view"}).getByRole("button",{name:"Top",exact:true}).click();
  await expect(canvas).toHaveAttribute("data-live-vacuum-control-detail-rendered","true");
  await checkTransform(actual);
  await expect(canvas).toHaveAttribute("data-live-vacuum-lid-layout",sharedLayout!);
  await expect(canvas).toHaveAttribute("data-live-vacuum-vent-instances","7");
  await expect(canvas).toHaveAttribute("data-live-vacuum-shell-surface",shellSurface!);
  await page.screenshot({path:info.outputPath("guided-vacuum-detail-top.png"),animations:"disabled"});
  await lab.getByRole("group",{name:"Room view"}).getByRole("button",{name:"2D",exact:true}).click();
  const plan=lab.locator("[data-live-robot-mode]"),data=robotReadout(actual);
  await expect(plan).toHaveAttribute("data-live-robot-mode",data.mode);
  await expect(plan).toHaveAttribute("data-live-robot-battery",String(data.battery));
  await expect(plan.locator("[data-live-robot-battery-arc]")).toHaveAttribute("data-live-robot-battery-arc",String(data.fraction));
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
  expect(external).toEqual([]);expect(errors).toEqual([]);
});
