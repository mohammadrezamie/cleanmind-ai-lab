import {test,expect} from "@playwright/test";
import type {BenchmarkResult} from "../src/types";

test("paired comparison shares a locked fit and draws only recorded centres",async({page,baseURL},info)=>{
  test.setTimeout(120000);
  const origin=new URL(baseURL!).origin,external:string[]=[],errors:string[]=[];
  let requests=0;
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol)||url.origin===origin){
      if(url.pathname==="/api/benchmark"&&route.request().method()==="POST")requests++;
      return route.continue();
    }
    external.push(url.href);return route.abort();
  });
  page.on("pageerror",error=>errors.push(error.message));
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/");
  await page.evaluate(()=>Object.defineProperty(document.documentElement,"requestFullscreen",{value:()=>Promise.reject(new Error("denied")),configurable:true}));
  const measured=page.waitForResponse(r=>r.url()===origin+"/api/benchmark"&&r.ok(),{timeout:60000});
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Algorithm Battle",exact:true}).click();
  const result=await (await measured).json() as BenchmarkResult;
  const battle=page.getByRole("main",{name:"Algorithm Battle"});
  const runs=battle.locator(".battle-run"),canvases=runs.locator("canvas");
  await expect(canvases).toHaveCount(2);
  // A passive Canvas fallback child must not switch a healthy comparison.
  await expect(battle.locator('[data-comparison-view="orbit"]')).toHaveCount(2);
  await expect(battle.getByLabel("Matched fallback notice")).toHaveCount(0);
  const next=page.getByRole("button",{name:"بعدی",exact:true});
  await next.click();
  const mid=Math.floor((result.frames.length-1)/2);
  await expect(battle.getByLabel("Comparison clock")).toHaveText(result.frames[mid].time_s+" / "+result.duration_s+" s");
  for(let i=0;i<2;i++){
    await expect(canvases.nth(i)).toHaveAttribute("data-room-fit-state","settled");
    await expect(canvases.nth(i)).toHaveAttribute("data-replay-sample-count",String(mid+1));
    const {x,y}=result.frames[mid].snapshots[i].robot.pose;
    await expect(canvases.nth(i)).toHaveAttribute("data-replay-last-sample",[x,y].join(","));
  }
  const positions=()=>canvases.evaluateAll(nodes=>nodes.map(el=>el.getAttribute("data-room-orbit-camera")?.split(",").map(Number)));
  await expect.poll(async()=>{const p=await positions();return p.length===2&&p.every(v=>v?.length===3)?Math.hypot(...p[0]!.map((n,i)=>n-p[1]![i])):Infinity;}).toBeLessThan(.05);
  const first=(await positions())[0],box=(await canvases.nth(0).boundingBox())!;
  await page.mouse.move(box.x+box.width*.5,box.y+box.height*.5);await page.mouse.down();await page.mouse.move(box.x+box.width*.5+55,box.y+box.height*.5+12,{steps:5});await page.mouse.up();
  await expect.poll(async()=>(await positions())[0]).toEqual(first);
  await page.getByRole("button",{name:"Toggle simulation fullscreen"}).click();
  const controls=battle.getByRole("group",{name:"Matched comparison view"});
  await controls.getByRole("button",{name:"Top",exact:true}).click();
  await expect(battle.locator('[data-comparison-view="top"]')).toHaveCount(2);
  await expect(canvases.nth(0)).toHaveAttribute("data-room-fit-state","settled");
  await expect(canvases.nth(1)).toHaveAttribute("data-room-fit-state","settled");
  await page.screenshot({path:info.outputPath("guided-matched-top-replay.png"),animations:"disabled"});
  await controls.getByRole("button",{name:"2D",exact:true}).click();
  await expect(battle.locator('[data-comparison-view="plan"]')).toHaveCount(2);
  for(let i=0;i<2;i++){
    const run=runs.nth(i),samples=run.locator("[data-replay-sample]");
    await expect(samples).toHaveCount(mid+1);
    for(let n=0;n<=mid;n++){
      const {x,y}=result.frames[n].snapshots[i].robot.pose;
      await expect(samples.nth(n)).toHaveAttribute("cx",String(x));
      await expect(samples.nth(n)).toHaveAttribute("cy",String(y));
    }
    await expect(run.locator("[data-room-coverage]")).toHaveCount(result.frames[mid].snapshots[i].coverage.cleaned_cells.length);
  }
  await expect(battle.getByLabel("Comparison clock")).toHaveText(result.frames[mid].time_s+" / "+result.duration_s+" s");
  await page.screenshot({path:info.outputPath("guided-matched-plan-replay.png"),animations:"disabled"});
  await controls.getByRole("button",{name:"3D",exact:true}).click();
  await expect(canvases).toHaveCount(2);
  await expect(canvases.nth(0)).toHaveAttribute("data-room-fit-state","settled");
  // Exercise the actual context-loss handler for only one healthy renderer.
  // Synthetic event: no claim that physical GPU loss was reproduced.
  await canvases.nth(0).evaluate(el=>el.dispatchEvent(new Event("webglcontextlost",{cancelable:true})));
  await expect(battle.locator('[data-comparison-view="plan"]')).toHaveCount(2);
  await expect(battle.getByLabel("Matched fallback notice")).toBeVisible();
  await expect(canvases).toHaveCount(0);
  await expect(battle.getByLabel("Comparison clock")).toHaveText(result.frames[mid].time_s+" / "+result.duration_s+" s");
  expect(requests).toBe(1);expect(external).toEqual([]);expect(errors).toEqual([]);
});


test("unavailable WebGL puts both recorded controllers into the shared plan without rerunning Python",async({page,baseURL})=>{
  test.setTimeout(90000);
  const origin=new URL(baseURL!).origin;
  let requests=0;
  page.on("request",r=>{if(r.url()===origin+"/api/benchmark"&&r.method()==="POST")requests++;});
  await page.addInitScript(()=>{
    const getContext=HTMLCanvasElement.prototype.getContext;
    Reflect.set(HTMLCanvasElement.prototype,"getContext",function(this:HTMLCanvasElement,mode:string,...args:unknown[]){
      if(["webgl","webgl2","experimental-webgl"].includes(mode))return null;
      return Reflect.apply(getContext,this,[mode,...args]);
    });
  });
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1024,height:768});
  await page.goto("/");
  const measured=page.waitForResponse(r=>r.url()===origin+"/api/benchmark"&&r.ok(),{timeout:60000});
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Algorithm Battle",exact:true}).click();
  const result=await (await measured).json() as BenchmarkResult;
  const battle=page.getByRole("main",{name:"Algorithm Battle"});
  await expect(battle.locator('[data-comparison-view="plan"]')).toHaveCount(2);
  await expect(battle.getByLabel("Matched fallback notice")).toBeVisible();
  await expect(battle.locator("canvas")).toHaveCount(0);
  await page.getByRole("button",{name:"بعدی",exact:true}).click();
  const mid=Math.floor((result.frames.length-1)/2);
  await expect(battle.getByLabel("Comparison clock")).toHaveText(result.frames[mid].time_s+" / "+result.duration_s+" s");
  for(let i=0;i<2;i++){
    const run=battle.locator(".battle-run").nth(i);
    await expect(run.locator("[data-replay-sample]")).toHaveCount(mid+1);
    await expect(run.locator("[data-room-coverage]")).toHaveCount(result.frames[mid].snapshots[i].coverage.cleaned_cells.length);
  }
  expect(requests).toBe(1);
});
