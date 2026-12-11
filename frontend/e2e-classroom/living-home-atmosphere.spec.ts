import {expect,test} from "@playwright/test";

test("living home day and evening scenes preserve the paused Python experiment and projector controls",async({page,baseURL},info)=>{
  test.setTimeout(120_000);
  const external:string[]=[],errors:string[]=[];
  let writes=0;
  const origin=new URL(baseURL!).origin;
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol)||url.origin===origin){
      if(url.pathname.endsWith("/commands")&&route.request().method()==="POST")writes++;
      return route.continue();
    }
    external.push(url.href);return route.abort();
  });
  page.on("pageerror",error=>errors.push(error.message));
  await page.setViewportSize({width:1280,height:720});
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await lab.getByLabel("Live room").selectOption("apartment");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("0");
  await page.evaluate(()=>Object.defineProperty(document.documentElement,"requestFullscreen",{value:()=>Promise.reject(new Error("denied")),configurable:true}));
  const focus=lab.getByRole("button",{name:"Toggle simulation fullscreen"});
  await focus.click();
  await expect(page.locator(".presentation-root")).toHaveAttribute("data-simulation-focus","true");
  const viewport=lab.locator(".room-viewport");
  const canvas=viewport.locator("canvas");
  const ambient=lab.getByRole("button",{name:"Toggle decorative living home"});
  const lighting=lab.getByRole("button",{name:"Toggle evening lighting"});
  await expect(lighting).toHaveCount(0);
  await expect(canvas).toHaveAttribute("data-home-key-light",/:1\.95$/);
  const before=writes;
  await ambient.click();
  await expect(viewport).toHaveAttribute("data-home-atmosphere","day");
  for(const marker of ["window-inlay","coffee-books","dining-center","console-lamp","bed-throw","kitchen-jar","basin-soap","wardrobe-storage"])
    await expect(canvas).toHaveAttribute("data-home-"+marker+"-rendered","true");
  await expect(canvas).toHaveAttribute("data-home-accent-light","off");
  for(const [marker,height] of [["coffee",.5775],["lamp",.465],["jar",.8875],["throw",.5275]] as const){
    await expect.poll(async()=>{
      const p=(await canvas.getAttribute("data-home-"+marker+"-contact"))?.split(",").map(Number);
      return p?.length===3?Math.abs(p[1]-height):Infinity;
    }).toBeLessThan(1e-5);
  }
  await expect(canvas).toHaveAttribute("data-ambient-resident2",/^kitchen,/);
  const pose=await canvas.getAttribute("data-ambient-resident2");
  const shadow=await canvas.getAttribute("data-home-shadow-target");
  expect(shadow).not.toBeNull();
  const orbit=await canvas.getAttribute("data-room-orbit-camera");
  expect(orbit).not.toBeNull();
  await page.screenshot({path:info.outputPath("guided-ambient-day.png"),animations:"disabled"});
  await lighting.click();
  await expect(lighting).toHaveAttribute("aria-pressed","true");
  await expect(viewport).toHaveAttribute("data-home-atmosphere","evening");
  await expect(canvas).toHaveAttribute("data-home-key-light",/:1\.35$/);
  await expect(canvas).toHaveAttribute("data-home-accent-light","on");
  await expect(canvas).toHaveAttribute("data-home-shadow-target",shadow!);
  await expect(canvas).toHaveAttribute("data-room-orbit-camera",orbit!);
  await expect(canvas).toHaveAttribute("data-ambient-resident2",pose!);
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("0");
  expect(writes).toBe(before);
  await page.screenshot({path:info.outputPath("guided-ambient-evening.png"),animations:"disabled"});
  await page.setViewportSize({width:1024,height:768});
  const controls=lab.getByRole("group",{name:"Room view"});
  const a=await controls.boundingBox(),b=await focus.boundingBox();
  expect(a).not.toBeNull();expect(b).not.toBeNull();
  expect(a!.x).toBeGreaterThanOrEqual(b!.x+b!.width-1);
  expect(a!.x+a!.width).toBeLessThanOrEqual(1024);
  await expect(canvas).toHaveAttribute("data-home-key-light",/:1\.35$/);
  await page.screenshot({path:info.outputPath("guided-ambient-evening-xga.png"),animations:"disabled"});
  await lab.getByRole("button",{name:"2D",exact:true}).click();
  await expect(lighting).toHaveCount(0);
  await expect(lab.locator('[data-ambient-actor="resident-2"]')).toHaveCount(1);
  await lab.getByRole("button",{name:"3D",exact:true}).click();
  await expect(lighting).toHaveAttribute("aria-pressed","true");
  await expect(canvas).toHaveAttribute("data-home-accent-light","on");
  await lab.getByRole("button",{name:"Virtual robot view"}).click();
  await expect(lighting).toHaveCount(0);
  await expect(canvas).toHaveAttribute("data-home-key-light",/:1\.95$/);
  await expect(canvas).toHaveAttribute("data-home-accent-light","off");
  await expect(canvas).not.toHaveAttribute("data-ambient-resident2",/.+/);
  for(const marker of ["window-inlay","kitchen-jar","basin-soap","wardrobe-storage"])
    await expect(canvas).not.toHaveAttribute("data-home-"+marker+"-rendered","true");
  await lab.getByRole("button",{name:"3D",exact:true}).click();
  await expect(lighting).toHaveAttribute("aria-pressed","true");
  await expect(canvas).toHaveAttribute("data-home-accent-light","on");
  await ambient.click();
  await expect(lighting).toHaveCount(0);
  await expect(canvas).toHaveAttribute("data-home-key-light",/:1\.95$/);
  await expect(canvas).toHaveAttribute("data-home-accent-light","off");
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("0");
  expect(writes).toBe(before);
  expect(external).toEqual([]);expect(errors).toEqual([]);
});
