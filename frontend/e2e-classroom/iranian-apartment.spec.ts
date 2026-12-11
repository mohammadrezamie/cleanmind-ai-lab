import {test,expect} from "@playwright/test";
import type {SimulationSnapshot} from "../src/types";

test("independent complete Iranian home uses actual Python zones, geometry and moving cart",async({page,baseURL},info)=>{
  test.setTimeout(120000);
  const origin=new URL(baseURL!).origin,external:string[]=[],errors:string[]=[];
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol)||url.origin===origin)return route.continue();
    external.push(url.href);return route.abort();
  });
  page.on("pageerror",error=>errors.push(error.message));
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  for(const choice of ["iranian-apartment","iranian-apartment-moving"]){
    const response=page.waitForResponse(r=>r.url().endsWith("/api/sessions")&&r.request().method()==="POST"&&r.request().postDataJSON().room_layout==="iranian-apartment");
    await lab.getByLabel("Live room").selectOption(choice);
    const created=await (await response).json() as {snapshot:SimulationSnapshot};
    const state=created.snapshot;
    expect(state.room_layout).toBe("iranian-apartment");
    expect(state.scenario).toBe(choice.endsWith("moving")?"moving-room":"baseline-room");
    await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
    await lab.getByRole("button",{name:"3D",exact:true}).click();
    const canvas=lab.locator(".room-viewport canvas");
    await expect(canvas).toHaveAttribute("data-room-fit-state","settled");
    await expect(canvas).toHaveAttribute("data-home-rug-rendered","true");
    for(const key of ["wood","stone","tile"])await expect(canvas).toHaveAttribute("data-home-"+key+"-rendered","true");
    await expect(canvas).toHaveAttribute("data-home-partition-trim-rendered","true");
    for(const side of ["west","east"])for(const n of [1,2,3])await expect(canvas).toHaveAttribute("data-home-threshold-"+side+"-"+n,"true");
    const projection=(await canvas.getAttribute("data-room-fit-projection"))!.split(",").map(Number);
    expect(Math.max(...projection)).toBeLessThanOrEqual(.95);
    if(choice==="iranian-apartment"){
      await lab.getByRole("button",{name:"Toggle decorative living home"}).click();
      await expect(canvas).toHaveAttribute("data-ambient-resident2",/^kitchen,/);
      await expect(canvas).toHaveAttribute("data-ambient-resident3",/^laptop,/);
      await expect(canvas).toHaveAttribute("data-ambient-pet-position",/^[0-9.]+,[0-9.]+$/);
      await expect(canvas).toHaveAttribute("data-home-kitchen-jar-rendered","true");
      await expect(canvas).toHaveAttribute("data-home-bed-throw-rendered","true");
      await expect(canvas).toHaveAttribute("data-home-key-light",/:1\.88$/);
      await expect(canvas).toHaveAttribute("data-home-shadow-map-size","1024,1024");
      const dayBounds=await canvas.getAttribute("data-home-shadow-bounds");
      const lighting=lab.getByRole("button",{name:"Toggle evening lighting"});
      await lighting.click();
      await expect(canvas).toHaveAttribute("data-home-key-light",/:1\.30$/);
      await expect(canvas).toHaveAttribute("data-home-accent-light","on");
      await expect(canvas).not.toHaveAttribute("data-home-shadow-bounds",dayBounds!);
      await expect(lab.getByLabel("Live simulation tick")).toHaveText("0");
      await page.screenshot({path:info.outputPath("guided-iranian-apartment-evening.png"),animations:"disabled"});
      await lighting.click();
      await expect(canvas).toHaveAttribute("data-home-shadow-bounds",dayBounds!);
    }else await expect(lab.getByRole("button",{name:"Toggle decorative living home"})).toHaveCount(0);
    await page.screenshot({path:info.outputPath("guided-"+choice+"-3d.png"),animations:"disabled"});
    await lab.getByRole("button",{name:"2D",exact:true}).click();
    const svg=lab.getByRole("img",{name:"Actual Python room state in two dimensions"});
    await expect(svg).toHaveAttribute("viewBox","0 0 12 9");
    await expect(svg.locator("[data-room-zone]")).toHaveCount(7);
    await expect(svg.locator("[data-door-threshold]")).toHaveCount(6);
    for(const side of ["west","east"])for(const [i,z] of [1.45,5,7.4].entries()){
      const threshold=svg.locator(`[data-door-threshold="${side}-${i+1}"]`);
      expect(Number(await threshold.getAttribute("x"))).toBeCloseTo(side==="west"?5:6.85,8);
      expect(Number(await threshold.getAttribute("y"))).toBeCloseTo(z,8);
      expect(Number(await threshold.getAttribute("width"))).toBeCloseTo(.14,8);
      expect(Number(await threshold.getAttribute("height"))).toBeCloseTo(1.2,8);
    }
    for(const zone of state.world.zones!){
      const shape=svg.locator('[data-room-zone="'+zone.room_id+'"]');
      for(const [key,value] of [["x",zone.x],["y",zone.y],["width",zone.width],["height",zone.height]] as const)
        await expect(shape).toHaveAttribute(key,String(value));
    }
    await expect(svg.locator("[data-room-floor-outline]")).toHaveAttribute("points",state.world.floor_outline!.map(([x,y])=>x+","+y).join(" "));
    await expect(svg.locator("[data-room-rug]")).toHaveCount(1);
    if(choice==="iranian-apartment")await expect(svg.locator("[data-ambient-actor=\"resident-2\"]")).toHaveAttribute("data-ambient-activity","kitchen");
    const step=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="single_step");
    await lab.getByRole("button",{name:"Step live run"}).click();
    const next=await (await step).json() as SimulationSnapshot;
    await expect(lab.getByLabel("Live simulation tick")).toHaveText(String(next.tick));
    if(choice.endsWith("moving")){
      const cart=next.world.obstacles.find(o=>o.id==="moving-cart")!;
      expect(cart).toBeDefined();
      await expect(svg.locator('[data-physical-obstacle="moving-cart"]')).toHaveAttribute("y",String(cart.y));
    }
    await page.screenshot({path:info.outputPath("guided-"+choice+"-plan.png"),animations:"disabled"});
  }
  expect(external).toEqual([]);expect(errors).toEqual([]);
});
