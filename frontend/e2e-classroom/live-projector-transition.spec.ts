import {expect, test} from "@playwright/test";

test("mid-session projector and browser resizing keeps the same lab and accessible exit",async({page,baseURL},info)=>{
  const origin=new URL(baseURL!).origin;
  const external:string[]=[];
  const errors:string[]=[];
  const sessions=new Set<string>();
  const frames:string[]=[];
  page.on("pageerror",error=>errors.push(error.message));
  page.on("websocket",socket=>{
    const url=new URL(socket.url());
    if(!url.pathname.endsWith("/stream"))return;
    sessions.add(url.pathname.split("/")[3]);
    socket.on("framereceived",event=>frames.push(String(event.payload)));
  });
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol)||url.origin===origin)return route.continue();
    external.push(url.href);
    return route.abort();
  });
  await page.setViewportSize({width:1920,height:1080});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  await page.evaluate(()=>Object.defineProperty(document.documentElement,"requestFullscreen",
    {value:()=>Promise.reject(new Error("synthetic display switch")),configurable:true}));
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  const visual=lab.getByRole("region",{name:"Live robot simulation"});
  const tick=lab.getByLabel("Live simulation tick");
  const focus=visual.getByRole("button",{name:"Toggle simulation fullscreen"});
  const slide=page.getByLabel("Slide number");
  const slideId=await slide.getAttribute("data-slide-number");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await lab.getByLabel("Step live run").press("Enter");
  await expect(tick).toHaveText("1");
  await visual.getByRole("button",{name:"Top",exact:true}).click();
  await focus.press("Enter");
  await expect(focus).toHaveAttribute("aria-pressed","true");
  for(const [width,height] of [[1024,768],[1280,660],[1366,768],[1920,1080]]){
    await page.setViewportSize({width,height});
    await page.evaluate(()=>new Promise<void>(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    await expect(tick).toHaveText("1");
    await expect(visual.getByRole("button",{name:"Top",exact:true})).toHaveAttribute("aria-pressed","true");
    const box=(await focus.boundingBox())!;
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.y).toBeGreaterThanOrEqual(0);
    expect(box.x+box.width).toBeLessThanOrEqual(width+1);
    expect(box.y+box.height).toBeLessThanOrEqual(height+1);
    expect(await focus.evaluate(el=>{
      const {x,y,width,height}=el.getBoundingClientRect();
      return el.contains(document.elementFromPoint(x+width/2,y+height/2));
    })).toBe(true);
    if(width===1024) await page.screenshot({path:info.outputPath("lab-4x3-transition.png"),animations:"disabled"});
  }
  await page.keyboard.press("Escape");
  await expect(focus).toHaveAttribute("aria-pressed","false");
  await expect(slide).toHaveAttribute("data-slide-number",slideId!);
  await lab.getByLabel("Step live run").press("Enter");
  await expect(tick).toHaveText("2");
  expect(sessions.size).toBe(1);
  expect(frames.length).toBeGreaterThanOrEqual(2);
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});

test("3D context loss during the live lab falls back without a new Python session", async ({page,baseURL},info)=>{
  const origin=new URL(baseURL!).origin;
  const external:string[]=[];
  const errors:string[]=[];
  const sessions=new Set<string>();
  const frames:string[]=[];
  const commandBodies:unknown[]=[];
  page.on("pageerror",error=>errors.push(error.message));
  page.on("websocket",socket=>{
    const url=new URL(socket.url());
    if(!url.pathname.endsWith("/stream"))return;
    sessions.add(url.pathname.split("/")[3]);
    socket.on("framereceived",event=>frames.push(String(event.payload)));
  });
  page.on("request",request=>{
    if(request.method()==="POST"&&/\/api\/sessions\/[^/]+\/commands?$/.test(new URL(request.url()).pathname))commandBodies.push(request.postDataJSON());
  });
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol)||url.origin===origin)return route.continue();
    external.push(url.href);
    return route.abort();
  });
  await page.setViewportSize({width:1024,height:768});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  const visual=lab.getByRole("region",{name:"Live robot simulation"});
  const tick=lab.getByLabel("Live simulation tick");
  const step=lab.getByLabel("Step live run");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  const advance=async (expected:number)=>{
    const acknowledgement=page.waitForResponse(response=>
      /\/api\/sessions\/[^/]+\/commands$/.test(new URL(response.url()).pathname)&&response.request().method()==="POST");
    await step.press("Enter");
    const result=await acknowledgement;
    expect(result.ok()).toBe(true);
    const snapshot=await result.json();
    expect(snapshot.tick).toBe(expected);
    await expect(tick).toHaveText(String(expected));
    return snapshot.robot.pose as {x:number;y:number};
  };
  const initial=await advance(1);
  const canvas=visual.locator("canvas");
  await expect(canvas).toBeVisible();
  await expect(canvas).toHaveAttribute("data-room-fit-state","settled");
  const cmd=commandBodies.length, beforeSession=[...sessions];
  expect(beforeSession).toHaveLength(1);
  await canvas.evaluate(el=>el.dispatchEvent(new Event("webglcontextlost",{cancelable:true})));
  await expect(visual.getByText("2D fallback · actual Python state · WebGL unavailable",{exact:true})).toBeVisible();
  const robot=visual.locator("svg [data-robot-footprint]");
  await expect(robot).toHaveCount(1);
  const painted=()=>robot.evaluate(el=>({x:Number(el.getAttribute("cx")),y:Number(el.getAttribute("cy"))}));
  await expect.poll(painted).toEqual({x:initial.x,y:initial.y});
  await expect(tick).toHaveText("1");
  expect(commandBodies).toHaveLength(cmd);
  const next=await advance(2);
  await expect.poll(painted).toEqual({x:next.x,y:next.y});
  expect(commandBodies).toHaveLength(cmd+1);
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  expect([...sessions]).toEqual(beforeSession);
  expect(frames.length).toBeGreaterThanOrEqual(2);
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
  await visual.screenshot({path:info.outputPath("final-live-gpu-loss-2d.png"),animations:"disabled"});
});
