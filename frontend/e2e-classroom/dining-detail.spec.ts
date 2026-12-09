import {expect, test} from "@playwright/test";
import type {SimulationSnapshot} from "../src/types";

test("dining chairs face the actual table in both furnished rooms without changing Python geometry",async({page,baseURL},info)=>{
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
  const prepare=()=>page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="integrated_mission");
  let pending=prepare();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  const canvas=lab.locator(".room-viewport canvas");
  for(const room of ["apartment","iranian-home"] as const){
    if(room==="iranian-home"){
      pending=prepare();
      await lab.getByLabel("Live room").selectOption(room);
    }
    const initial:SimulationSnapshot=await (await pending).json();
    expect(initial.room_layout).toBe(room);
    await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
    await expect(canvas).toHaveAttribute("data-home-dining-setting-rendered","true");
    await expect(canvas).toHaveAttribute("data-home-remote-rendered","true");
    const table=initial.world.obstacles.find(o=>o.id==="dining-table")!;
    expect(table).toBeDefined();
    const chairs=initial.world.obstacles.filter(o=>o.id.startsWith("dining-chair-"));
    expect(chairs).toHaveLength(room==="apartment"?2:4);
    for(const chair of chairs){
      const suffix=chair.id.slice("dining-chair-".length);
      const attr="data-home-dining-chair-"+suffix+"-facing";
      const dx=table.x+table.width/2-chair.x-chair.width/2;
      const dz=table.y+table.height/2-chair.y-chair.height/2;
      await expect.poll(async()=>{
        const raw=await canvas.getAttribute(attr);
        if(!raw)return -1;
        const [fx,fz]=raw.split(",").map(Number);
        return (fx*dx+fz*dz)/Math.hypot(dx,dz);
      }).toBeGreaterThan(.8);
    }
    const stepped=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="single_step");
    await lab.getByLabel("Step live run").click();
    const actual:SimulationSnapshot=await (await stepped).json();
    expect(actual.tick).toBe(1);
    expect(actual.world.obstacles).toEqual(initial.world.obstacles);
    await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
    await page.screenshot({path:info.outputPath("guided-dining-"+room+".png"),animations:"disabled"});
  }
  expect(external).toEqual([]);expect(errors).toEqual([]);
});
