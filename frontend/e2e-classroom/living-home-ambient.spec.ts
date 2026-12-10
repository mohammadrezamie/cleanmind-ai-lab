import {expect,test} from "@playwright/test";
import type {SimulationSnapshot} from "../src/types";
import {petMotion} from "../src/components/scene/petMotion";

test("opt-in decorative household is paused by simulation time and never changes Python state",async({page,baseURL},info)=>{
  test.setTimeout(120000);
  const local=new URL(baseURL!).origin,external:string[]=[],errors:string[]=[];
  let writes=0;
  await page.route(/.*/,route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol)||url.origin===local){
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
  await lab.getByLabel("Live room").selectOption("apartment");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await page.evaluate(()=>{Object.defineProperty(document.documentElement,"requestFullscreen",{value:()=>Promise.reject(new Error("denied")),configurable:true});});
  await page.getByRole("button",{name:"Toggle simulation fullscreen"}).click();
  await expect(page.locator(".presentation-root")).toHaveAttribute("data-simulation-focus","true");
  const button=lab.getByRole("button",{name:"Toggle decorative living home"});
  const canvas=lab.locator(".room-viewport canvas");
  await expect(button).toHaveAttribute("aria-pressed","false");
  await expect(canvas).not.toHaveAttribute("data-ambient-resident1",/.+/);
  const before=writes;
  await button.click();
  await expect(button).toHaveAttribute("aria-pressed","true");
  await expect(lab.getByLabel("Decorative actors notice")).toBeVisible();
  for(let i=1;i<=3;i++)await expect(canvas).toHaveAttribute("data-ambient-resident"+i,/^(tv|reading|laptop|kitchen),/);
  for(let i=1;i<=3;i++)await expect(canvas).toHaveAttribute("data-ambient-resident-face"+i,"rendered");
  await expect(canvas).toHaveAttribute("data-home-tv-state","ambient-on");
  await expect(canvas).toHaveAttribute("data-ambient-kitchen-phase","prepare");
  await expect(canvas).toHaveAttribute("data-ambient-upper-body",/^-?0\.00000,-?0\.00000,-?0\.00000,-?0\.00000$/);
  await expect(canvas).toHaveAttribute("data-ambient-sole-left",/^-?0\.00000$/);
  await expect(canvas).toHaveAttribute("data-ambient-sole-right",/^-?0\.00000$/);
  await expect(canvas).toHaveAttribute("data-ambient-kitchen-props-rendered","true");
  await expect(canvas).toHaveAttribute("data-ambient-remote-rendered","true");
  await expect(canvas).toHaveAttribute("data-ambient-tv-channel","0");
  await expect(canvas).toHaveAttribute("data-ambient-laptop-screen","rendered");
  await expect(canvas).toHaveAttribute("data-ambient-utensil-rendered","true");
  for(let id=1;id<=3;id++){
    for(const side of ["left","right"]){
      await expect(canvas).toHaveAttribute("data-ambient-hand"+id+"-"+side,/^-?\d+\.\d+,-?\d+\.\d+,-?\d+\.\d+$/);
    }
  }
  await expect(canvas).toHaveAttribute("data-ambient-pet-position",/^[\d.]+,[\d.]+$/);
  expect(writes).toBe(before);
  const start=(await canvas.getAttribute("data-ambient-pet-position"))!;
  const expression=await canvas.getAttribute("data-ambient-pet-expression");
  expect(expression).toMatch(/^-?\d+\.\d+(,-?\d+\.\d+){4}$/);
  const tick=await lab.getByLabel("Live simulation tick").textContent();
  // A deliberately paused robot does not advance the decorative time either.
  await page.evaluate(()=>new Promise<void>(resolve=>{
    let n=12;const next=()=>{if(--n===0)resolve();else requestAnimationFrame(next);};requestAnimationFrame(next);
  }));
  expect(await canvas.getAttribute("data-ambient-pet-position")).toBe(start);
  expect(await canvas.getAttribute("data-ambient-pet-expression")).toBe(expression);
  expect(await lab.getByLabel("Live simulation tick").textContent()).toBe(tick);
  let snapshot:SimulationSnapshot|undefined;
  for(let i=0;i<16;i++){
    const response=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="single_step");
    await lab.getByLabel("Step live run").press("Space");
    snapshot=await (await response).json() as SimulationSnapshot;
    await expect(lab.getByLabel("Live simulation tick")).toHaveText(String(snapshot.tick));
  }
  await expect(canvas).not.toHaveAttribute("data-ambient-pet-position",start);
  await expect(canvas).not.toHaveAttribute("data-ambient-pet-expression",expression!);
  expect(snapshot!.world.obstacles.every(o=>!o.id.startsWith("resident-")&&!o.id.startsWith("ambient-"))).toBe(true);
  await expect(canvas).toHaveAttribute("data-ambient-pet-phase",/^(rest|turn|walk)$/);
  await expect(canvas).toHaveAttribute("data-ambient-pet-crouch",/^[\d.]+$/);
  // Wait for the renderer to submit the exact final Python snapshot's
  // decorative pose, not merely any changed position from an earlier tick.
  const expected=petMotion(snapshot!,false);
  expect(expected).not.toBeNull();
  const marker=[expected!.x.toFixed(5),expected!.z.toFixed(5)].join(",");
  await expect(canvas).toHaveAttribute("data-ambient-pet-position",marker);
  const position=(await canvas.getAttribute("data-ambient-pet-position"))!.split(",").map(Number);
  for(const o of snapshot!.world.obstacles){
    const dx=Math.max(o.x-position[0],0,position[0]-o.x-o.width),dy=Math.max(o.y-position[1],0,position[1]-o.y-o.height);
    expect(Math.hypot(dx,dy)).toBeGreaterThanOrEqual(.279);
  }
  await page.screenshot({path:info.outputPath("guided-ambient-home-3d.png"),animations:"disabled",timeout:20000});
  await lab.getByRole("button",{name:"2D",exact:true}).click();
  const pet=lab.locator('[data-ambient-actor="pet"]');
  await expect(lab.locator("[data-ambient-actor]")).toHaveCount(4);
  await expect(pet).toHaveAttribute("data-ambient-phase",/^(rest|turn|walk)$/);
  await expect(lab.locator('[data-ambient-activity="kitchen"]')).toHaveCount(1);
  expect(Number(await pet.getAttribute("cx"))).toBeCloseTo(position[0],4);
  expect(Number(await pet.getAttribute("cy"))).toBeCloseTo(position[1],4);
  await page.screenshot({path:info.outputPath("guided-ambient-home-plan.png"),animations:"disabled"});
  await button.click();
  await expect(lab.locator("[data-ambient-actor]")).toHaveCount(0);
  await expect(lab.getByLabel("Decorative actors notice")).toHaveCount(0);
  expect(external).toEqual([]);expect(errors).toEqual([]);
});
