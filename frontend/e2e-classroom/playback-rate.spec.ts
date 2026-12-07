import {expect, test} from "@playwright/test";

test("final classroom playback changes cadence without resetting or changing the Python step",async({page,baseURL},info)=>{
  const origin=new URL(baseURL!).origin;
  const external:string[]=[];
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol)||url.origin===origin)return route.continue();
    external.push(url.href);
    return route.abort();
  });
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1024,height:768});
  const sessions=new Set<string>();
  page.on("websocket",socket=>{
    const url=new URL(socket.url());
    if(url.pathname.endsWith("/stream"))sessions.add(url.pathname.split("/")[3]);
  });
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  const speed=lab.getByRole("combobox",{name:"Simulation playback speed"});
  const tick=lab.getByLabel("Live simulation tick");
  const step=lab.getByLabel("Step live run");
  const toggle=lab.getByLabel("Toggle live run");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(speed).toHaveValue("1");
  await expect(tick).toHaveText("0");
  async function setRate(rate:string){
    const changed=page.waitForResponse(r=>r.url().endsWith("/playback")&&r.request().method()==="PUT");
    await speed.selectOption(rate);
    expect(await (await changed).json()).toEqual({rate:Number(rate)});
    await expect(speed).toHaveValue(rate);
  }
  await setRate("0.5");
  await expect(tick).toHaveText("0");
  const stepped=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().postDataJSON().command==="single_step");
  await step.press("Enter");
  const frame=await (await stepped).json();
  expect(frame.tick).toBe(1);
  expect(frame.simulation_time_s).toBeCloseTo(0.1,8);
  expect(frame.running).toBe(false);
  await expect(tick).toHaveText("1");
  await toggle.press("Enter");
  await expect.poll(async()=>Number(await tick.textContent())).toBeGreaterThan(1);
  await setRate("2");
  await expect.poll(async()=>Number(await tick.textContent())).toBeGreaterThan(2);
  expect(sessions.size).toBe(1);
  const paused=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().postDataJSON().command==="pause");
  await toggle.press("Enter");
  const held=await (await paused).json();
  expect(held.running).toBe(false);
  expect(held.simulation_time_s).toBeCloseTo(held.tick*0.1,7);
  await expect(tick).toHaveText(String(held.tick));
  await expect(step).toBeEnabled();
  const bounds=await speed.boundingBox();
  expect(bounds?.x).toBeGreaterThanOrEqual(0);
  expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(1024);
  expect(bounds!.y+bounds!.height).toBeLessThanOrEqual(768);
  await page.screenshot({path:info.outputPath("playback-projector.png")});
  await lab.getByRole("button",{name:"Reset live experiment"}).click();
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(speed).toHaveValue("1");
  await expect(tick).toHaveText("0");
  expect(sessions.size).toBe(2);
  expect(external).toEqual([]);
});
