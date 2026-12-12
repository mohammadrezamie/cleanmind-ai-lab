import { expect,test } from "@playwright/test";

for (const mode of ["XGA fallback", "Full HD WebGL"] as const) {
test("guided Python scenes show honest pending and recovery states before real output: "+mode,async({page,baseURL},info)=>{
  const fallback=mode==="XGA fallback";
  test.setTimeout(110_000);
  const local=new URL(baseURL!).origin, egress:string[]=[], errors:string[]=[];
  const phase=new Map<string,number>();
  const held=new Map<string,()=>void>();
  await page.route(/.*/,async route=>{
    const url=new URL(route.request().url()), request=route.request();
    if(["http:","https:"].includes(url.protocol)&&url.origin!==local){egress.push(url.href);await route.abort();return}
    const path=url.pathname;
    const tracked=request.method()==="POST"&&(path==="/api/perception"||path==="/api/benchmark"||
      (path==="/api/sessions"&&request.postDataJSON().room_layout==="apartment"));
    if(!tracked){await route.continue();return}
    const count=(phase.get(path)??0)+1;phase.set(path,count);
    if(count===1){
      await new Promise<void>(release=>held.set(path,release));
      await route.fulfill({status:503,body:"Unavailable"});return;
    }
    await route.continue();
  });
  page.on("pageerror",e=>errors.push(e.message));
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize(fallback?{width:1024,height:768}:{width:1920,height:1080});
  if(fallback)await page.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    Reflect.set(HTMLCanvasElement.prototype,"getContext",function(this:HTMLCanvasElement,name:string,...args:unknown[]){
      return /^webgl|experimental-webgl$/.test(name)?null:Reflect.apply(original,this,[name,...args]);
    });
  });
  if(!fallback)await page.addInitScript(()=>{
    const outcomes:boolean[]=[];
    Object.defineProperty(window,"__pythonFirstFrameOutcomes",{value:outcomes});
    new MutationObserver(records=>{
      for(const record of records){
        if(!(record.target instanceof Element)||!record.target.isConnected)continue;
        for(const node of record.removedNodes){
          if(node instanceof Element&&node.classList.contains("python-render-overlay")){
            outcomes.push(!!record.target.querySelector("canvas[data-room-orbit-camera]"));
          }
        }
      }
    }).observe(document,{subtree:true,childList:true});
  });
  await page.goto("/");
  const stage=page.locator(".guided-deck > .deck-stage"), slide=page.getByLabel("Slide number");
  await expect(slide).toHaveAttribute("data-slide-number","1");
  const next=page.getByRole("button",{name:"بعدی",exact:true});
  const actualRoom=fallback ? stage.getByRole("img",{name:"Actual Python room state in two dimensions"}) :
    stage.locator("canvas[data-room-orbit-camera]");
  let current=1;
  async function advance(to:number){
    for(let n=current+1;n<=to;n++){await next.click();await expect(slide).toHaveAttribute("data-slide-number",String(n));}
    current=to;
  }
  async function recovery(expected:number,label:string,path:string,observed:()=>Promise<void>){
    await advance(expected);
    await expect(stage).toHaveAttribute("aria-label",label);
    const panel=stage.locator('[data-python-visual="pending"]');
    await expect(panel).toBeVisible();
    await expect(panel.getByRole("status")).toContainText("Python");
    await expect(panel).toBeInViewport({ratio:1});
    await expect.poll(()=>held.has(path)).toBe(true);
    await page.screenshot({path:info.outputPath("pending-"+expected+".png"),animations:"disabled"});
    held.get(path)!();held.delete(path);
    const fault=stage.locator('[data-python-visual="failed"]');
    await expect(fault).toBeVisible();
    await expect(fault.getByRole("alert")).toBeVisible();
    const retry=path==="/api/benchmark"?fault.getByRole("button",{name:"Retry benchmark"}):fault.getByRole("button",{name:"تلاش دوباره"});
    await retry.focus();await retry.press("Enter");
    await observed();
    await expect(stage.locator('[data-python-visual]')).toHaveCount(0);
    await expect(slide).toHaveAttribute("data-slide-number",String(expected));
    const fit=await stage.evaluate(e=>e.scrollHeight-e.clientHeight);
    expect(fit).toBeLessThanOrEqual(1);
    await page.screenshot({path:info.outputPath("recovered-"+expected+".png"),animations:"disabled"});
  }
  try {
    await recovery(17,"Perception experiment","/api/perception",async()=>{
      await expect(stage.getByLabel("Measured range reading")).toContainText("1.700 m");
      await expect(actualRoom).toBeVisible();
    });
    await recovery(23,"Simulation guide","/api/sessions",async()=>{
      await expect(stage.getByRole("img",{name:"Actual inferred map"})).toBeVisible();
      await expect(actualRoom).toBeVisible();
      await expect(stage.getByLabel("Guide measured coverage")).not.toContainText("—");
    });
    await recovery(42,"Algorithm Battle","/api/benchmark",async()=>{
      await expect(stage.getByLabel("Benchmark protocol")).toContainText("20 s budget");
      await expect(actualRoom).toHaveCount(2);
    });
    await advance(44);
    await expect(stage.getByLabel("Coverage difference")).toHaveText("0.09 pp");
    expect(phase.get("/api/benchmark")).toBe(2);
    if(!fallback){
      const outcomes=await page.evaluate(()=>
        (window as Window&{__pythonFirstFrameOutcomes:boolean[]}).__pythonFirstFrameOutcomes);
      expect(outcomes.length).toBeGreaterThanOrEqual(4);
      expect(outcomes.every(Boolean)).toBe(true);
    }
    expect(egress).toEqual([]);expect(errors).toEqual([]);
  } finally { for (const release of held.values()) release(); }
});
}
