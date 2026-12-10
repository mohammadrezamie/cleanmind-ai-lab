import {expect, test} from "@playwright/test";

test("conceptual cleaning playback is explicit, pausable and resets when the subsystem changes",async({page,baseURL},info)=>{
  const origin=new URL(baseURL!).origin;
  const external:string[]=[],errors:string[]=[];
  await page.route(/.*/,route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol)||url.origin===origin)return route.continue();
    external.push(url.href);return route.abort();
  });
  page.on("pageerror",error=>errors.push(error.message));
  // Even with reduced motion, a deliberate request can play the teaching demo.
  // Nothing starts automatically in either focus view.
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1024,height:768});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:/Robot anatomy/}).click();
  const slide=page.getByRole("main",{name:"Robot anatomy"});
  const canvas=slide.locator("canvas");
  const sequence=slide.getByRole("region",{name:"Robot anatomy learning sequence"});
  for(let i=0;i<4;i++)await page.keyboard.press("ArrowLeft");
  await expect(sequence.locator('[aria-current="step"]')).toHaveAttribute("data-part","bin");
  for(const part of ["bin","drive"]){
    const focus=slide.getByRole("button",{name:"Toggle engineering detail view"});
    await focus.click();
    await expect(canvas).toHaveAttribute("data-robot-engineering-focus",part);
    await expect(canvas).toHaveAttribute("data-reveal-fov",part==="bin"?"24":"32");
    const markers=slide.locator("[data-engineering-marker]");
    await expect(markers).toHaveCount(part==="bin"?3:4);
    const frame=await canvas.boundingBox();
    expect(frame).not.toBeNull();
    for(const marker of await markers.all()){
      await expect(marker).toBeVisible();
      const bounds=await marker.boundingBox();
      expect(bounds).not.toBeNull();
      expect(bounds!.x).toBeGreaterThanOrEqual(frame!.x-1);
      expect(bounds!.y).toBeGreaterThanOrEqual(frame!.y-1);
      expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(frame!.x+frame!.width+1);
      expect(bounds!.y+bounds!.height).toBeLessThanOrEqual(frame!.y+frame!.height+1);
    }
    const play=slide.getByRole("button",{name:"Toggle conceptual cleaning animation"});
    await expect(play).toHaveAttribute("aria-pressed","false");
    await expect(canvas).toHaveAttribute("data-robot-demo-state","paused");
    await expect(canvas).toHaveAttribute("data-robot-demo-time","0.00000");
    const number=await page.getByLabel("Slide number").getAttribute("data-slide-number");
    const names=part==="bin"?["data-robot-demo-fan-angle","data-robot-demo-dust-position","data-robot-demo-air-position"]:["data-robot-demo-roller-angle","data-robot-demo-side-brush-angle","data-robot-demo-dust-position"];
    const sample=()=>Promise.all(names.map(name=>canvas.getAttribute(name)));
    await expect.poll(async()=> (await sample()).every(value=>value!==null)).toBe(true);
    const initial=await sample();
    await play.click();
    await expect(play).toHaveAttribute("aria-pressed","true");
    await expect(canvas).toHaveAttribute("data-robot-demo-state","playing");
    await expect.poll(async()=>Number(await canvas.getAttribute("data-robot-demo-time"))).toBeGreaterThan(.15);
    await expect.poll(async()=>(await sample()).every((value,i)=>value!==initial[i])).toBe(true);
    await play.click();
    await expect(canvas).toHaveAttribute("data-robot-demo-state","paused");
    const stopped=await sample();
    const stoppedTime=await canvas.getAttribute("data-robot-demo-time");
    // Observe multiple browser animation frames while paused; no advancing
    // teaching time, even though the browser itself is alive.
    await page.evaluate(()=>new Promise<void>(resolve=>{
      let n=12;const next=()=>{if(--n===0)resolve();else requestAnimationFrame(next);};requestAnimationFrame(next);
    }));
    expect(await canvas.getAttribute("data-robot-demo-time")).toBe(stoppedTime);
    expect(await sample()).toEqual(stopped);
    await expect(page.getByLabel("Slide number")).toHaveAttribute("data-slide-number",number!);
    await page.screenshot({path:info.outputPath("guided-anatomy-demo-"+part+".png"),animations:"disabled"});
    await play.click();
    await expect.poll(async()=>Number(await canvas.getAttribute("data-robot-demo-time"))).toBeGreaterThan(Number(stoppedTime));
    await focus.click();
    await expect(canvas).toHaveAttribute("data-robot-engineering-focus","full");
    await expect(canvas).toHaveAttribute("data-robot-demo-state","paused");
    await expect(canvas).toHaveAttribute("data-robot-demo-time","0.00000");
    await expect(play).toHaveCount(0);
    if(part==="bin"){
      await focus.evaluate(el=>(el as HTMLElement).blur());
      await page.keyboard.press("ArrowLeft");
      await expect(sequence.locator('[aria-current="step"]')).toHaveAttribute("data-part","drive");
    }
  }
  expect(external).toEqual([]);expect(errors).toEqual([]);
});
