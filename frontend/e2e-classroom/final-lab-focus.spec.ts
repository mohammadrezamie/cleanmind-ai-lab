import {expect, test} from "@playwright/test";

test("final lab has one nearby fullscreen control and returns to the same experiment",async({page,baseURL},info)=>{
  const origin=new URL(baseURL!).origin;
  const external:string[]=[];
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol)||url.origin===origin)return route.continue();
    external.push(url.href);
    return route.abort();
  });
  const errors:string[]=[];
  page.on("pageerror",error=>errors.push(error.message));
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1024,height:768});
  await page.goto("/");
  // The normal classroom fallback is also available on denied native fullscreen.
  await page.evaluate(()=>Object.defineProperty(document.documentElement,"requestFullscreen",
    {value:()=>Promise.reject(new Error("denied")),configurable:true}));
  const sessions=new Set<string>();
  page.on("websocket",socket=>{
    const url=new URL(socket.url());
    if(url.pathname.endsWith("/stream"))sessions.add(url.pathname.split("/")[3]);
  });
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  const visual=lab.getByRole("region",{name:"Live robot simulation"});
  const tick=lab.getByLabel("Live simulation tick");
  const focus=visual.getByRole("button",{name:"Toggle simulation fullscreen"});
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(focus).toHaveCount(1,{timeout:3500});
  await expect(page.getByRole("button",{name:"Toggle simulation fullscreen"})).toHaveCount(1);
  await expect(page.getByRole("button",{name:"Toggle fullscreen",exact:true})).toBeVisible();
  const top=visual.getByRole("button",{name:"Top",exact:true});
  await top.click();
  await expect(top).toHaveAttribute("aria-pressed","true");
  const canvas=visual.locator("canvas");
  await canvas.evaluate(el=>{el.dataset.testCamera="same";});
  await lab.getByLabel("Step live run").press("Enter");
  await expect(tick).toHaveText("1");
  await focus.press("Enter");
  await expect(focus).toHaveAttribute("aria-pressed","true");
  await expect(focus).toContainText("خروج");
  await expect(focus.locator("svg.lucide-x")).toHaveCount(1);
  await expect(top).toHaveAttribute("aria-pressed","true");
  await expect(canvas).toHaveAttribute("data-test-camera","same");
  await expect(tick).toHaveText("1");
  expect(sessions.size).toBe(1);
  await expect(page.getByRole("button",{name:"Toggle fullscreen",exact:true})).toBeHidden();
  const box=await focus.boundingBox();
  expect(box?.x).toBeGreaterThanOrEqual(0);
  expect(box!.x+box!.width).toBeLessThanOrEqual(1024);
  expect(box!.y+box!.height).toBeLessThanOrEqual(768);
  await page.screenshot({path:info.outputPath("final-lab-focus-4x3.png")});
  await focus.press("Enter");
  await expect(focus).toHaveAttribute("aria-pressed","false");
  await expect(page.getByRole("button",{name:"Toggle fullscreen",exact:true})).toBeVisible();
  await expect(canvas).toHaveAttribute("data-test-camera","same");
  await focus.press("Enter");
  await expect(focus).toHaveAttribute("aria-pressed","true");
  await page.keyboard.press("Escape");
  await expect(focus).toHaveAttribute("aria-pressed","false");
  await expect(tick).toHaveText("1");
  expect(sessions.size).toBe(1);
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});
