import { expect, test, type Page } from "@playwright/test";

const next = (page:Page)=>page.getByRole("button",{name:"بعدی",exact:true});
const previous = (page:Page)=>page.getByRole("button",{name:"قبلی",exact:true});
async function jump(page:Page,name:RegExp){
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name}).click();
}
async function fit(page:Page){
  const root=page.locator(".guided-deck");
  await expect(root).toBeVisible();
  const viewport=page.viewportSize()!;
  const scale=Math.min(viewport.width/1920,viewport.height/1080);
  // A viewport resize event and React's scale update are asynchronous.
  // Wait for the exact expected canvas size, not merely a visible element.
  await expect.poll(async()=>{
    const bounds=await root.boundingBox();
    return bounds?Math.max(Math.abs(bounds.width-1920*scale),Math.abs(bounds.height-1080*scale)):Infinity;
  }).toBeLessThanOrEqual(1);
  const bounds=await root.boundingBox();
  expect(bounds!.width/bounds!.height).toBeCloseTo(16/9,3);
  expect(bounds!.width).toBeLessThanOrEqual(viewport.width+1);
  expect(bounds!.height).toBeLessThanOrEqual(viewport.height+1);
  await expect.poll(()=>page.locator(".guided-deck > .deck-stage").evaluate(el=>Math.max(el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth))).toBeLessThanOrEqual(1);
  const stage=await page.locator(".guided-deck > .deck-stage").boundingBox();
  const footer=await page.locator(".deck-footer").boundingBox();
  expect(stage!.y+stage!.height).toBeLessThanOrEqual((footer?.y??(bounds!.y+bounds!.height))+1);
  expect(await page.evaluate(()=>window.scrollY)).toBe(0);
}
test("guided Next and Previous reveal content before changing slides",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=study");
  await fit(page);
  await expect(page.getByRole("main",{name:"Opening"}).getByRole("heading",{level:1})).toContainText("هوش");
  await expect(page.getByRole("main",{name:"Opening"}).getByRole("heading",{level:1})).toHaveAttribute("lang","fa");
  await expect(page.locator(".robot-reveal canvas")).toHaveAttribute("data-reveal-fov","20");
  await expect(page.getByRole("button",{name:"Explode",exact:true})).toBeHidden();
  await next(page).click();
  await expect(page.getByRole("main",{name:"Presentation roadmap"})).toBeVisible();
  await expect(page.getByRole("heading",{name:"فهرست مطالب",exact:true})).toBeVisible();
  await expect(page.getByLabel("Presentation topics").locator("section")).toHaveCount(3);
  await fit(page);
  await page.screenshot({path:testInfo.outputPath("guided-agenda.png"),animations:"disabled"});
  await previous(page).click();
  await expect(page.getByRole("main",{name:"Opening"})).toBeVisible();
  await next(page).click();
  await next(page).click();
  const step=page.getByLabel("Slide step");
  await expect(step).toHaveText("1 / 8");
  await expect(page.getByRole("heading",{name:"iRobot Roomba"})).toBeVisible();
  await next(page).click();
  await expect(step).toHaveText("2 / 8");
  await expect(page.getByRole("heading",{name:"Roborock Q5 Pro"})).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(step).toHaveText("1 / 8");
  for(let n=0;n<7;n++)await next(page).click();
  await expect(step).toHaveText("8 / 8");
  await fit(page);
  await next(page).click();
  await expect(page.getByRole("main",{name:"Robot anatomy"})).toBeVisible();
  await expect(page.getByLabel("Slide step")).toContainText("1 /");
  await expect(page.locator(".robot-reveal canvas")).toHaveAttribute("data-robot-rendered","true");
  await expect(page.locator(".robot-reveal canvas")).toHaveAttribute("data-reveal-fov","27");
  await page.screenshot({path:testInfo.outputPath("guided-anatomy.png"),animations:"disabled"});
  await previous(page).click();
  await expect(step).toHaveText("8 / 8");
});
test("guided A-star runs actual Python, then reveals paired math and source",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1440,height:900});
  await page.goto("/?view=study");
  await jump(page,/A\* Search/);
  await expect(page.locator(".lesson-engine")).toHaveText("PYTHON CONNECTED");
  await expect(page.getByLabel("Slide step")).toHaveText("1 / 5");
  await expect(page.getByRole("button",{name:"Run",exact:true})).toBeHidden();
  await next(page).click();
  await expect(page.getByLabel("Slide step")).toHaveText("2 / 5");
  await expect.poll(async()=>Number(await page.locator(".lesson-tick b").textContent())).toBeGreaterThan(0);
  await next(page).click();
  await expect(page.getByLabel("Mathematical formula")).toContainText("f(n)");
  const code=page.getByLabel("Actual Python source");
  await expect(code).toContainText("def astar");
  await expect(code).toHaveCSS("direction","ltr");
  await expect(code).toHaveCSS("text-align","left");
  await expect(code.locator("[data-highlight=true]")).toHaveCount(1);
  const related=page.getByLabel("Related Python explanation");
  await expect(related).toContainText("پیوند رابطه به کد");
  const highlightedNumber=await code.locator("[data-highlight=true] .ide-line-number").textContent();
  await expect(related.getByLabel("Related source line")).toHaveText("Ln "+highlightedNumber);
  await expect(page.getByLabel("Illustrative worked example")).toContainText("داده فرضی");
  await expect(page.getByLabel("Measured Python values")).toContainText("اندازه‌گیری واقعی Python");
  await fit(page);
  await next(page).click();
  await expect(page.getByLabel("Mathematical formula")).toContainText("h(n)");
  await page.setViewportSize({width:1280,height:720});
  await fit(page);
  await page.screenshot({path:testInfo.outputPath("guided-astar-math-source.png"),animations:"disabled"});
  await previous(page).click();
  await expect(page.getByLabel("Mathematical formula")).toContainText("f(n)");
});


// Exercise every internal step, not just the first view of each chapter.
// Each chapter gets its own test budget and a fresh browser session.
const auditChapters=[
  ["Opening",1],["Presentation roadmap",1],["Real-world evolution",8],["Robot anatomy",6],["Perception",3],["Sensor evolution",4],
  ["Occupancy Grid Mapping",5],["Localization and SLAM",3],["Reactive Navigation",5],
  ["Coverage Path Planning",5],["A* Search",5],["Dynamic Window Approach",6],
  ["Battery-Aware Mission Planning",6],["Integrated Autonomous Mission",5],
  ["Algorithm evolution",1],["Route planning tournament",4],["Algorithm Battle",3],["Future of embodied AI",3],["Conclusion",1],["References",4],["Final live simulation",1],["Thank you",1]
] as const;
for(const [name,count] of auditChapters){
  test("guided fit across all steps: "+name,async({page},testInfo)=>{
    test.setTimeout(120_000);
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.setViewportSize({width:1280,height:720});
    await page.goto("/?view=study");
    if(name!=="Opening"){
      await page.getByRole("button",{name:"Open chapter overview"}).click();
      await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:new RegExp(name.replace("*","\\*"))}).click();
    }
    const stage=page.locator(".guided-deck > .deck-stage");
    if(await stage.locator(".lesson-engine").count())await expect(stage.locator(".lesson-engine")).toHaveText("PYTHON CONNECTED");
    if(name==="Algorithm Battle")await expect(page.getByLabel("Benchmark protocol")).toBeVisible({timeout:60_000});
    if(name==="Perception")await expect(page.getByLabel("Measured range reading")).toBeVisible();
    for(let n=0;n<count;n++){
      await expect(page.getByLabel("Slide step")).toHaveText((n+1)+" / "+count);
      await expect(stage.locator("a[href]")).toHaveCount(0);
      if(name==="Perception")await expect(page.getByLabel("Measured range reading")).toBeVisible();
      if(name==="Route planning tournament")await expect(page.getByRole("main",{name}).getByRole("status")).toHaveText("PYTHON RESULTS READY");
      if(name==="Algorithm Battle"&&n===2){
        await expect(page.getByRole("img",{name:"Measured coverage over comparison time"})).toBeVisible();
        await expect(page.getByLabel("Comparison clock")).toHaveText("20 / 20 s");
        await expect(page.locator(".battle-metrics dt").filter({hasText:"Recovery ticks"})).toHaveCount(2);
      }
      try { await fit(page); } catch(error) {
        await page.screenshot({path:testInfo.outputPath("guided-overflow-"+(n+1)+".png"),animations:"disabled"});
        const detail=await stage.evaluate(el=>({width:el.clientWidth,height:el.clientHeight,scrollWidth:el.scrollWidth,scrollHeight:el.scrollHeight}));
        throw new Error(name+" step "+(n+1)+": "+JSON.stringify(detail),{cause:error});
      }
      if(n===count-1){
        if(name==="Opening"||name==="Robot anatomy")await expect(page.locator(".robot-reveal canvas")).toHaveAttribute("data-robot-rendered","true");
        await page.screenshot({path:testInfo.outputPath("guided-"+name.replace(/[^a-z0-9]+/gi,"-")+".png"),animations:"disabled"});
        await page.setViewportSize({width:1920,height:1080});
        await fit(page);
      }else await next(page).click();
    }
  });
}

test("future chapter separates real products from conceptual AI and closes the core deck",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=study");
  await jump(page,/Future of embodied AI/);
  await expect(page.getByRole("heading",{name:"ربات‌های امروز",exact:true})).toBeVisible();
  await next(page).click();
  await expect(page.getByRole("heading",{name:"مسیر توسعه CleanMind",exact:true})).toBeVisible();
  await expect(page.locator(".future-limit")).toContainText("بدون مدل آموزش‌دیده، شبکه عصبی یا مدل زبانی");
  await expect(page.getByRole("heading",{name:"یادگیری ماشین",exact:true})).toBeVisible();
  await expect(page.getByRole("heading",{name:"یادگیری عمیق و VLM",exact:true})).toBeVisible();
  await expect(page.getByText("شناخت مانع و نقشه معنایی؛ ترکیب تصویر و زبان",{exact:true})).toBeVisible();
  await expect(page.getByRole("heading",{name:"یادگیری تقویتی",exact:true})).toBeVisible();
  await fit(page);
  await page.screenshot({path:testInfo.outputPath("guided-future-architecture.png"),animations:"disabled"});
  await next(page).click();
  await expect(page.getByRole("heading",{name:"اعتماد پیش از خودمختاری",exact:true})).toBeVisible();
  await next(page).click();
  await expect(page.getByRole("main",{name:"Conclusion"})).toBeVisible();
  const conclusion=page.getByRole("main",{name:"Conclusion"});
  await expect(conclusion.getByRole("heading",{name:/فراتر از حرکت/})).toBeVisible();
  await expect(conclusion.getByLabel("Scientific limitations")).toContainText("SLAM");
  await expect(conclusion.getByRole("button",{name:"ورود به شبیه‌سازی نهایی"})).toHaveCount(0);
  await expect(conclusion.locator("canvas")).toHaveAttribute("data-robot-rendered","true");
  const narrative=await conclusion.getByLabel("Scientific findings").boundingBox();
  const visual=await conclusion.getByLabel("Robot model and live simulation transition").boundingBox();
  expect(visual!.x+visual!.width).toBeLessThan(narrative!.x);
  await fit(page);
  await page.screenshot({path:testInfo.outputPath("guided-conclusion-editorial.png"),animations:"disabled"});
  await next(page).click();
  await expect(page.getByRole("main",{name:"References"})).toBeVisible();
  for(let n=0;n<4;n++){
    await expect(page.getByLabel("Bibliography entries").locator("li")).toHaveCount(5);
    await expect(page.getByLabel("Bibliography entries")).toHaveCSS("direction","ltr");
    await fit(page);
    await page.screenshot({path:testInfo.outputPath("guided-references-"+(n+1)+".png"),animations:"disabled"});
    if(n<3)await next(page).click();
  }
  await expect(page.getByRole("main",{name:"References"})).toBeVisible();
  await next(page).click();
  await expect(page.getByRole("main",{name:"Final live simulation"})).toBeVisible();
  await next(page).click();
  await expect(page.getByRole("main",{name:"Thank you"})).toBeVisible();
  await expect(next(page)).toBeDisabled();
  await fit(page);
  await page.screenshot({path:testInfo.outputPath("guided-thank-you.png"),animations:"disabled"});
});

test("final simulation selects real controllers and leaves directly for closing",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=study");
  await jump(page,/Final live simulation/);
  const lab=page.getByRole("main",{name:"Final live simulation"});
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  // Keep the all-controller smoke on the scientific control room.
  await lab.getByLabel("Live room").selectOption("static");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  for(const id of ["baseline-reactive-avoidance","occupancy-grid","systematic-coverage","astar","dwa","battery-mission","integrated-mission"]){
    await lab.getByLabel("Live algorithm").selectOption(id);
    await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
    await expect(lab.getByLabel("Live simulation tick")).toHaveText("0");
    const step=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="single_step");
    await lab.getByLabel("Step live run").click();
    expect((await step).ok()).toBe(true);
    await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
    await fit(page);
  }
  await lab.getByLabel("Live room").selectOption("moving");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await lab.getByLabel("Toggle live run").click();
  await expect.poll(async()=>Number(await lab.getByLabel("Live simulation tick").textContent())).toBeGreaterThan(0);
  await lab.getByLabel("Toggle live run").click();
  await expect(lab.getByLabel("Toggle live run")).toHaveText("شروع");
  await fit(page);
  await page.screenshot({path:testInfo.outputPath("guided-final-lab.png"),animations:"disabled"});
  await lab.getByLabel("Reset live experiment").click();
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("0");
  await next(page).click();
  await expect(page.getByRole("main",{name:"Thank you"})).toBeVisible();
});

test("classroom identity retains readable contrast and semantic color separation",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=study");
  const tokens=await page.locator(".presentation-root").evaluate(el=>{
    const css=getComputedStyle(el);
    return Object.fromEntries(["--cm-bg","--cm-text","--cm-muted","--cm-accent","--cm-on-accent","--cm-panel","--cm-warm-text"].map(key=>[key,css.getPropertyValue(key).trim()]));
  });
  const luminance=(hex:string)=>{const channels=hex.slice(1).match(/.{2}/g)!.map(x=>parseInt(x,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*channels[0]+.7152*channels[1]+.0722*channels[2];};
  const ratio=(a:string,b:string)=>{const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);};
  expect(ratio(tokens["--cm-text"],tokens["--cm-bg"])).toBeGreaterThanOrEqual(7);
  expect(ratio(tokens["--cm-muted"],tokens["--cm-panel"])).toBeGreaterThanOrEqual(4.5);
  expect(ratio(tokens["--cm-accent"],tokens["--cm-bg"])).toBeGreaterThanOrEqual(4.5);
  expect(ratio(tokens["--cm-on-accent"],tokens["--cm-accent"])).toBeGreaterThanOrEqual(4.5);
  expect(ratio(tokens["--cm-warm-text"],tokens["--cm-panel"])).toBeGreaterThanOrEqual(4.5);
  await expect(page.locator(".robot-reveal canvas")).toHaveAttribute("data-robot-rendered","true");
  await fit(page);
  await page.screenshot({path:testInfo.outputPath("palette-opening.png"),animations:"disabled"});
  await next(page).click();
  await fit(page);
  await page.screenshot({path:testInfo.outputPath("palette-agenda.png"),animations:"disabled"});
});


test("Iranian living room renders actual Python furniture and a traversable carpet",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=study");
  await jump(page,/Final live simulation/);
  const lab=page.getByRole("main",{name:"Final live simulation"});
  const created=page.waitForResponse(r=>r.url().endsWith("/api/sessions")&&r.request().method()==="POST"&&r.request().postDataJSON().room_layout==="iranian-home");
  await lab.getByLabel("Live room").selectOption("iranian-home");
  const payload=await (await created).json();
  expect(payload.snapshot.room_layout).toBe("iranian-home");
  expect(payload.snapshot.world.obstacles.map((o:{id:string})=>o.id)).toContain("tv-console");
  expect(payload.snapshot.world.obstacles).toHaveLength(12);
  expect(payload.snapshot.world.floor_outline).toHaveLength(6);
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(lab.locator("canvas")).toHaveAttribute("data-home-tv-rendered","true");
  await expect(lab.locator("canvas")).toHaveAttribute("data-home-rug-rendered","true");
  await expect(lab.locator("canvas")).toHaveAttribute("data-home-floor-rendered","true");
  await lab.getByLabel("Live algorithm").selectOption("astar");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await lab.getByLabel("Step live run").click();
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
  await fit(page);
  await page.screenshot({path:testInfo.outputPath("guided-iranian-home.png"),animations:"disabled"});
  await next(page).click();
  await expect(page.getByRole("main",{name:"Thank you"})).toBeVisible();
});

test("route tournament replays actual Python expansions and handles blocked goal",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=study");
  const response=page.waitForResponse(r=>r.url().endsWith("/api/route-comparison")&&r.request().method()==="POST");
  await jump(page,/Route planning tournament/);
  const data=await (await response).json();
  const arena=page.getByRole("main",{name:"Route planning tournament"});
  await expect(arena.getByRole("status")).toHaveText("PYTHON RESULTS READY");
  await expect(arena.getByRole("img")).toHaveCount(2);
  await next(page).click();
  await expect.poll(async()=>Number(await arena.getByLabel("Expanded nodes").first().textContent())).toBeGreaterThan(0);
  await next(page).click();
  for(let i=0;i<2;i++){
    await expect(arena.getByLabel("Expanded nodes").nth(i)).toHaveText(String(data.results[i].expanded_count));
    await expect(arena.getByLabel("Route cost").nth(i)).toHaveText(String(data.results[i].cost));
  }
  await fit(page);
  await page.screenshot({path:testInfo.outputPath("guided-route-tournament.png"),animations:"disabled"});
  await next(page).click();
  await expect(arena.getByLabel("Comparison conclusion")).toContainText("هر دو روش نبود مسیر را تشخیص دادند");
  await expect(arena.getByLabel("Computed route")).toHaveCount(0);
  await fit(page);
});

test("sensor atlas distinguishes commercial sensors, actual Python sensing and future research",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=study");
  await jump(page,/Sensor evolution/);
  const atlas=page.getByRole("main",{name:"Sensor evolution"});
  await expect(atlas.getByRole("heading",{name:"نسل‌های اولیه"})).toBeVisible();
  await expect(atlas.locator(".sensor-evidence")).toContainText("[R7]");
  await expect(atlas.getByRole("heading",{name:"Bumper",exact:true})).toBeVisible();
  await expect(atlas.getByLabel("Simulation boundary")).toContainText("پیاده‌سازی نشده‌اند");
  await next(page).click();
  await expect(atlas.getByRole("heading",{name:"LiDAR / range"})).toBeVisible();
  await expect(atlas.getByRole("heading",{name:"RGB / depth / ToF"})).toBeVisible();
  await expect(atlas.locator(".sensor-evidence")).toContainText("[R16]");
  await expect(atlas.getByLabel("Simulation boundary")).toContainText("فاصله‌سنج دوبعدی");
  await fit(page);
  await page.screenshot({path:testInfo.outputPath("guided-sensor-atlas.png"),animations:"disabled"});
  await next(page).click();
  await expect(atlas.getByRole("heading",{name:"Piezo dust"})).toBeVisible();
  await expect(atlas.getByRole("heading",{name:"Floor / ultrasonic carpet"})).toBeVisible();
  await expect(atlas.locator(".sensor-evidence")).toContainText("[R19]");
  await next(page).click();
  await expect(atlas.getByLabel("Simulation boundary")).toContainText("موتور فعلی اجرا نمی‌شود");
  await fit(page);
  await next(page).click();
  await expect(page.getByRole("main",{name:/Occupancy Grid Mapping/i})).toBeVisible();
});

test("live robot uses the shared detailed mesh and retains Python motion",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=study");
  await jump(page,/Final live simulation/);
  const lab=page.getByRole("main",{name:"Final live simulation"});
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await lab.getByLabel("Live room").selectOption("iranian-home");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(lab.locator("canvas")).toHaveAttribute("data-live-vacuum-rendered","true");
  await lab.getByLabel("Live algorithm").selectOption("baseline-reactive-avoidance");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  const response=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="single_step");
  await lab.getByLabel("Step live run").click();
  const data=await (await response).json();
  expect(data.tick).toBe(1);
  expect(data.robot.radius_m).toBeGreaterThan(0);
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
  await expect(lab.locator("canvas")).toHaveAttribute("data-live-vacuum-rendered","true");
  await fit(page);
  await page.screenshot({path:testInfo.outputPath("guided-detailed-live-vacuum.png"),animations:"disabled"});
});


test("scaled classroom uses the full logical WebGL surface instead of double scaling",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=study");
  async function fills(selector:string){
    const surface=page.locator(selector);
    const canvas=surface.locator("canvas");
    await expect(canvas).toBeVisible();
    await expect.poll(async()=>canvas.evaluate(el=>{
      const c=el as HTMLCanvasElement;
      const parent=c.parentElement!;
      // A 1920 logical-pixel slide is already transformed once by the outer
      // deck. Canvas CSS dimensions must still fill its untransformed host.
      return Math.max(Math.abs(c.offsetWidth-parent.clientWidth),
                      Math.abs(c.offsetHeight-parent.clientHeight));
    })).toBeLessThanOrEqual(2);
    await fit(page);
  }
  await expect(page.locator(".robot-reveal canvas")).toHaveAttribute("data-robot-rendered","true");
  await fills(".robot-reveal");
  await page.screenshot({path:testInfo.outputPath("framing-opening-720p.png"),animations:"disabled"});
  await jump(page,/Final live simulation/);
  const lab=page.getByRole("main",{name:"Final live simulation"});
  await lab.getByLabel("Live room").selectOption("iranian-home");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(lab.locator("canvas")).toHaveAttribute("data-live-vacuum-rendered","true");
  await expect(lab.locator("canvas")).toHaveAttribute("data-home-floor-rendered","true");
  for(const viewport of [{width:1280,height:720},{width:1440,height:900},{width:1920,height:1080}]){
    await page.setViewportSize(viewport);
    await fills(".final-lab-visual");
    await page.screenshot({path:testInfo.outputPath("framing-home-"+viewport.width+".png"),animations:"disabled"});
  }
});

test("complete apartment uses actual Python plan and rendered nonrectangular floor",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=study");
  const created=page.waitForResponse(r=>r.url().endsWith("/api/sessions")&&r.request().method()==="POST"&&r.request().postDataJSON().room_layout==="apartment");
  await jump(page,/Final live simulation/);
  const lab=page.getByRole("main",{name:"Final live simulation"});
  const payload=await (await created).json();
  await expect(lab.getByLabel("Live room")).toHaveValue("apartment");
  const algorithm=lab.getByLabel("Live algorithm");
  await expect(algorithm).toHaveCSS("direction","ltr");
  await expect.poll(()=>algorithm.evaluate((el:HTMLSelectElement)=>{
    const style=getComputedStyle(el);
    const context=document.createElement("canvas").getContext("2d");
    if(!context)return -1;
    context.font=style.font;
    const longest=Math.max(...Array.from(el.options,option=>context.measureText(option.text).width));
    // Reserve room for the native dropdown indicator as well as CSS padding.
    return el.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight)-24-longest;
  })).toBeGreaterThanOrEqual(0);
  expect(payload.snapshot.robot.battery_percent).toBe(100);
  expect(payload.snapshot.world.floor_outline).toHaveLength(8);
  expect(payload.snapshot.world.obstacles).toHaveLength(29);
  expect(payload.snapshot.world.zones).toHaveLength(7);
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(lab.locator("canvas")).toHaveAttribute("data-home-floor-rendered","true");
  await expect(lab.locator("canvas")).toHaveAttribute("data-live-vacuum-rendered","true");
  for(const detail of ["shower","basin","toilet"]){
    await expect(lab.locator("canvas")).toHaveAttribute("data-home-"+detail+"-detail-rendered","true");
  }
  await lab.getByLabel("Step live run").click();
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
  await fit(page);
  await expect(lab.locator("canvas")).toHaveAttribute("data-room-finishes-rendered","true");
  await expect(lab.locator("canvas")).toHaveAttribute("data-home-rug-rendered","true");
  const width=payload.snapshot.world.width_m,depth=payload.snapshot.world.height_m;
  await expect(lab.locator("canvas")).toHaveAttribute("data-home-shadow-target",[width/2,0,depth/2].join(","));
  const extent=Number(await lab.locator("canvas").getAttribute("data-home-shadow-extent"));
  expect(extent).toBeCloseTo(Math.hypot(width,depth)/2+2);
  await expect(lab.locator("canvas")).toHaveAttribute("data-room-fit-outline-vertices",String(payload.snapshot.world.floor_outline.length));
  await expect.poll(async()=>{
    const bounds=(await lab.locator("canvas").getAttribute("data-room-fit-projection")??"").split(",").map(Number);
    return bounds.length===2&&bounds.every(value=>Number.isFinite(value)&&value<=.98)&&Math.max(...bounds)>=.80;
  }).toBe(true);
  const layout=await lab.locator(".final-lab-layout").boundingBox();
  const visual=await lab.getByLabel("Live robot simulation").boundingBox();
  expect(Math.abs(layout!.height-visual!.height)).toBeLessThanOrEqual(2);
  await page.screenshot({path:testInfo.outputPath("guided-apartment-3d.png"),animations:"disabled"});
  expect(payload.snapshot.world.obstacles.map((o:{id:string})=>o.id)).toEqual(expect.arrayContaining(["bath-shower","wc-toilet","bath-basin","wc-basin"]));
  await lab.getByRole("button",{name:"2D",exact:true}).click();
  await expect(lab.getByRole("img",{name:"Actual Python room state in two dimensions"}).locator("[data-room-floor-outline=true]")).toHaveAttribute("points",payload.snapshot.world.floor_outline.map((p:number[])=>p.join(",")).join(" "));
  await fit(page);
  await expect(lab.locator("[data-room-label]")).toHaveCount(7);
  await expect(lab.locator("[data-room-label=wc]")).toHaveText("سرویس بهداشتی");
  await expect(lab.locator("[data-apartment-rug]")).toBeVisible();
  await page.screenshot({path:testInfo.outputPath("guided-apartment-plan.png"),animations:"disabled"});
});

test("simulation fullscreen preserves the live session, restores the slide and supports escape",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=study");
  // Exercise the fallback too: a browser may deny native fullscreen.
  await page.evaluate(()=>{Object.defineProperty(document.documentElement,"requestFullscreen",{value:()=>Promise.reject(new Error("denied")),configurable:true});});
  await jump(page,/Final live simulation/);
  const lab=page.getByRole("main",{name:"Final live simulation"});
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await lab.getByLabel("Step live run").click();
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
  const button=page.getByRole("button",{name:"Toggle simulation fullscreen"});
  await button.click();
  await expect(page.locator(".presentation-root")).toHaveAttribute("data-simulation-focus","true");
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
  await expect(lab.getByLabel("Live algorithm")).toBeVisible();
  await lab.getByLabel("Step live run").click();
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("2");
  await page.keyboard.press("Escape");
  await expect(page.locator(".presentation-root")).toHaveAttribute("data-simulation-focus","false");
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("2");
  await fit(page);
  await jump(page,/Route planning tournament/);
  await expect(page.getByRole("status")).toHaveText("PYTHON RESULTS READY");
  await button.click();
  await expect(page.locator(".presentation-root")).toHaveAttribute("data-simulation-focus","true");
  await expect(page.getByRole("main",{name:"Route planning tournament"}).getByRole("img")).toHaveCount(2);
  await button.click();
  await fit(page);
});


test("immersive simulation controls remain usable and fit the guided canvas",async({page},testInfo)=>{
  test.setTimeout(180_000);
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=study");
  await page.evaluate(()=>{Object.defineProperty(document.documentElement,"requestFullscreen",{value:()=>Promise.reject(new Error("denied")),configurable:true});});
  const toggle=page.getByRole("button",{name:"Toggle simulation fullscreen"});
  async function enter(chapter:RegExp){
    await jump(page,chapter);
    await toggle.click();
    await expect(page.locator(".presentation-root")).toHaveAttribute("data-simulation-focus","true");
  }
  async function leave(){
    await page.keyboard.press("Escape");
    await expect(page.locator(".presentation-root")).toHaveAttribute("data-simulation-focus","false");
    await fit(page);
  }
  await enter(/Perception/);
  const sensor=page.getByRole("main",{name:"Perception experiment"});
  await expect(sensor.getByLabel("Measured range reading")).toBeVisible();
  await sensor.getByLabel("Sensor beam count",{exact:true}).selectOption("90");
  await expect(sensor.getByLabel("Measured range reading")).toContainText("90 beams");
  await expect(sensor.getByLabel("Selected sensor beam")).toBeVisible();
  await fit(page);
  await page.screenshot({path:testInfo.outputPath("guided-focused-perception.png"),animations:"disabled"});
  await leave();

  await enter(/A\* Search/);
  await expect(page.locator(".lesson-engine")).toHaveText("PYTHON CONNECTED");
  await expect(page.locator(".lesson-toolbar").getByRole("button",{name:"Step",exact:true})).toBeEnabled();
  await page.locator(".lesson-toolbar").getByRole("button",{name:"Step",exact:true}).click();
  await expect(page.locator(".lesson-tick")).toContainText("1");
  await fit(page);
  await page.screenshot({path:testInfo.outputPath("guided-focused-astar.png"),animations:"disabled"});
  await leave();

  await enter(/Route planning tournament/);
  const route=page.getByRole("main",{name:"Route planning tournament"});
  await expect(route.getByRole("status")).toHaveText("PYTHON RESULTS READY");
  await route.getByRole("button",{name:"Show route results"}).click();
  await expect(route.getByLabel("Route result",{exact:true}).first()).toHaveText("مسیر یافت شد");
  await fit(page);
  await page.screenshot({path:testInfo.outputPath("guided-focused-route.png"),animations:"disabled"});
  await leave();

  await enter(/Algorithm Battle/);
  const battle=page.getByRole("main",{name:"Algorithm Battle"});
  await expect(battle.getByRole("button",{name:"Play replay"})).toBeVisible({timeout:60_000});
  await expect(battle.getByLabel("Comparison time")).toBeVisible();
  await fit(page);
  await page.screenshot({path:testInfo.outputPath("guided-focused-battle.png"),animations:"disabled"});
  await leave();

  await enter(/Final live simulation/);
  const lab=page.getByRole("main",{name:"Final live simulation"});
  await lab.getByLabel("Live room").selectOption("apartment");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(lab.locator("canvas")).toHaveAttribute("data-room-finishes-rendered","true");
  await fit(page);
  await page.screenshot({path:testInfo.outputPath("guided-focused-apartment.png"),animations:"disabled"});
  await leave();
});


test("live console reflects Python measurements and robot POV follows the same session",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=study");
  await jump(page,/Final live simulation/);
  const lab=page.getByRole("main",{name:"Final live simulation"});
  await lab.getByLabel("Live room").selectOption("apartment");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  const console=lab.getByLabel("Live sensor console",{exact:true});
  await expect(console.getByLabel("Sensor beam counts")).toHaveText("180 / 180");
  await expect(console.getByLabel("Measured robot-relative range scan")).toBeVisible();
  const step=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="single_step");
  await lab.getByLabel("Step live run").click();
  const state=await (await step).json();
  await expect(console.getByLabel("Sensor console tick")).toHaveText(String(state.tick));
  const valid=state.sensors.range.filter((r:{valid:boolean;distance_m:number})=>r.valid&&Number.isFinite(r.distance_m)&&r.distance_m>=0);
  await expect(console.getByLabel("Minimum measured range")).toHaveText(Math.min(...valid.map((r:{distance_m:number})=>r.distance_m)).toFixed(2)+" m");
  const hits=valid.filter((r:{hit:boolean})=>r.hit);
  await expect(console.getByLabel("Nearest obstacle hit")).toHaveText(hits.length?Math.min(...hits.map((r:{distance_m:number})=>r.distance_m)).toFixed(2)+" m":"—");
  await expect(console.getByLabel("Range scan scale")).toHaveText(state.sensors.range_config.max_range_m.toFixed(1)+" m fixed");
  await expect(console.getByLabel("Sensor configuration")).toContainText("σ "+state.sensors.range_config.noise_std_m.toFixed(3)+" m");
  await fit(page);
  const viewport=lab.locator(".room-viewport");
  const dock=lab.locator(".room-telemetry-dock");
  await expect(dock).toBeVisible();
  for(const dimensions of [{width:1280,height:720},{width:1440,height:900},{width:1920,height:1080}]){
    await page.setViewportSize(dimensions);
    await expect.poll(async()=>{
      const v=await viewport.boundingBox(),d=await dock.boundingBox();
      return !!v&&!!d&&v.x+v.width<=d.x+1&&v.width>0&&d.width>0;
    }).toBe(true);
    await fit(page);
    await expect.poll(async()=>{const c=await console.boundingBox(),d=await dock.boundingBox();return !!c&&!!d&&c.y>=d.y-1&&c.y+c.height<=d.y+d.height+1;}).toBe(true);
    await page.screenshot({path:testInfo.outputPath("guided-docked-console-"+dimensions.width+".png"),animations:"disabled"});
  }
  await page.setViewportSize({width:1280,height:720});
  await page.screenshot({path:testInfo.outputPath("guided-apartment-telemetry.png"),animations:"disabled"});
  await lab.getByLabel("Virtual robot view").click();
  await expect(lab.getByLabel("Virtual camera notice")).toBeVisible();
  const pose=state.robot.pose;
  await expect(lab.locator("canvas")).toHaveAttribute("data-robot-view-pose",[pose.x,pose.y,pose.heading].join(","));
  await expect(lab.getByLabel("Live simulation tick")).toHaveText(String(state.tick));
  await page.screenshot({path:testInfo.outputPath("guided-robot-pov.png"),animations:"disabled"});
  // Verify a fresh Python step while the virtual camera is active, rather
  // than only comparing the pose that was present on entering the view.
  const nextStep=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="single_step");
  await lab.getByLabel("Step live run").click();
  const updated=await (await nextStep).json();
  const p=updated.robot.pose,r=updated.robot.radius_m;
  expect(updated.tick).toBe(state.tick+1);
  await expect(lab.locator("canvas")).toHaveAttribute("data-robot-view-pose",[p.x,p.y,p.heading].join(","));
  await expect.poll(async()=>{
    const raw=await lab.locator("canvas").getAttribute("data-robot-view-camera");
    if(!raw)return Infinity;
    const values=raw.split(",").map(Number);
    const dx=Math.cos(p.heading),dz=Math.sin(p.heading);
    const expected=[p.x+dx*r*.8,r*.82,p.y+dz*r*.8,dx,0,dz];
    return values.length===6?Math.max(...values.map((n,i)=>Math.abs(n-expected[i]))):Infinity;
  }).toBeLessThan(0.00001);
  await expect(console.getByLabel("Sensor console tick")).toHaveText(String(updated.tick));
  await lab.getByLabel("Toggle sensor console").click();
  await expect(console).toHaveCount(0);
  await lab.getByRole("button",{name:"3D",exact:true}).click();
  await expect(lab.locator("canvas")).toHaveAttribute("data-live-vacuum-rendered","true");
  await expect(lab.getByLabel("Live simulation tick")).toHaveText(String(updated.tick));
  await fit(page);
});


test("perception console uses configured scale and selected Python beam",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=study");
  await page.evaluate(()=>{Object.defineProperty(document.documentElement,"requestFullscreen",{value:()=>Promise.reject(new Error("denied")),configurable:true});});
  await jump(page,/Perception/);
  await page.getByRole("button",{name:"Toggle simulation fullscreen"}).click();
  const sensor=page.getByRole("main",{name:"Perception experiment"});
  await expect(sensor.getByLabel("Measured range reading")).toBeVisible();
  await sensor.getByLabel("Toggle sensor console").click();
  const console=sensor.getByLabel("Live sensor console",{exact:true});
  await expect(console.getByLabel("Sensor beam counts")).toHaveText("180 / 180");
  const response=page.waitForResponse(r=>r.url().endsWith("/api/perception")&&r.request().method()==="POST"&&r.request().postDataJSON().beam_count===90);
  await sensor.getByLabel("Sensor beam count",{exact:true}).selectOption("90");
  const payload=await (await response).json();
  await expect(console.getByLabel("Sensor beam counts")).toHaveText("90 / 90");
  await expect(console.getByLabel("Range scan scale")).toHaveText(payload.max_range_m.toFixed(1)+" m fixed");
  await sensor.getByLabel("Selected sensor beam").fill("15");
  const reading=payload.snapshot.sensors.range[15];
  await expect(console.getByLabel("Selected raw beam")).toHaveText("#15 · "+(reading.angle_rad*180/Math.PI).toFixed(1)+"° · "+reading.distance_m.toFixed(3)+" m · "+(reading.hit?"HIT":"NO HIT"));
  await fit(page);
  await page.screenshot({path:testInfo.outputPath("guided-calibrated-perception-console.png"),animations:"disabled"});
  await page.keyboard.press("Escape");
  await fit(page);
});


test("native fullscreen exit restores the slide without discarding the Python session",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=study");
  test.skip(!(await page.evaluate(()=>document.fullscreenEnabled)),"Native fullscreen unavailable in this browser");
  await jump(page,/Final live simulation/);
  const lab=page.getByRole("main",{name:"Final live simulation"});
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await lab.getByLabel("Step live run").click();
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
  const focus=page.getByRole("button",{name:"Toggle simulation fullscreen"});
  const root=page.locator(".presentation-root");
  await focus.click();
  await expect.poll(()=>page.evaluate(()=>!!document.fullscreenElement)).toBe(true);
  await expect(focus).toBeEnabled();
  await expect(root).toHaveAttribute("data-simulation-focus","true");
  await page.screenshot({path:testInfo.outputPath("guided-native-fullscreen.png"),animations:"disabled"});
  await page.evaluate(()=>document.exitFullscreen());
  await expect(root).toHaveAttribute("data-simulation-focus","false");
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");

  // If the user already entered deck fullscreen, leave that mode alone
  // when closing simulation focus using its own button.
  await page.getByRole("button",{name:"Toggle fullscreen",exact:true}).click();
  await expect.poll(()=>page.evaluate(()=>!!document.fullscreenElement)).toBe(true);
  await focus.click();
  await expect(root).toHaveAttribute("data-simulation-focus","true");
  await focus.click();
  await expect(root).toHaveAttribute("data-simulation-focus","false");
  expect(await page.evaluate(()=>!!document.fullscreenElement)).toBe(true);
  await focus.click();
  await expect(root).toHaveAttribute("data-simulation-focus","true");
  await page.evaluate(()=>document.exitFullscreen());
  await expect(root).toHaveAttribute("data-simulation-focus","false");
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
  await fit(page);
});


test("replacing live experiments releases the previous Python engine",async({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=study");
  const created=()=>page.waitForResponse(r=>r.url().endsWith("/api/sessions")&&r.request().method()==="POST"&&r.status()===201);
  const first=created();
  await jump(page,/Final live simulation/);
  const lab=page.getByRole("main",{name:"Final live simulation"});
  let sid=(await (await first).json()).session_id;
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  for(const action of ["room","reset","algorithm"]){
    const old=sid;
    const next=created();
    const released=page.waitForResponse(r=>r.url().endsWith("/api/sessions/"+old)&&r.request().method()==="DELETE");
    if(action==="room")await lab.getByLabel("Live room").selectOption("static");
    else if(action==="reset")await lab.getByLabel("Reset live experiment").click();
    else await lab.getByLabel("Live algorithm").selectOption("occupancy-grid");
    sid=(await (await next).json()).session_id;
    expect(sid).not.toBe(old);
    expect((await released).status()).toBe(204);
    await expect.poll(async()=>(await page.request.get("/api/sessions/"+old)).status()).toBe(404);
    await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
    await expect(lab.getByLabel("Live simulation tick")).toHaveText("0");
    await lab.getByLabel("Step live run").click();
    await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
  }
  const last=sid;
  const released=page.waitForResponse(r=>r.url().endsWith("/api/sessions/"+last)&&r.request().method()==="DELETE");
  await jump(page,/Opening/);
  expect((await released).status()).toBe(204);
  expect((await page.request.get("/api/sessions/"+last)).status()).toBe(404);
});


test("final lab defaults to a full-charge apartment and retains the low-battery experiment",async({page},testInfo)=>{
  test.setTimeout(75_000);
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=study");
  const prepared=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="integrated_mission");
  await jump(page,/Final live simulation/);
  const lab=page.getByRole("main",{name:"Final live simulation"});
  const initial=await (await prepared).json();
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(lab.getByLabel("Live room")).toHaveValue("apartment");
  await expect(lab.getByLabel("Live algorithm")).toHaveValue("integrated-mission");
  expect(initial.room_layout).toBe("apartment");
  expect(initial.robot.battery_percent).toBe(100);
  expect(initial.battery_mission.phase).toBe("cleaning");
  await expect(lab.getByLabel("Algorithm live state")).toContainText("نظافت");
  await lab.getByLabel("Toggle live run").click();
  await expect.poll(async()=>Number(await lab.getByLabel("Live simulation tick").textContent()),{timeout:20000}).toBeGreaterThanOrEqual(10);
  // A stop-turn-drive controller can spend its first ticks rotating in place.
  // Wait for measured translation, not simply more elapsed ticks.
  await expect.poll(async()=>parseFloat(await lab.getByLabel("Live measured distance").textContent()??""),{timeout:30000}).toBeGreaterThan(0.01);
  const paused=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="pause");
  await lab.getByLabel("Toggle live run").click();
  const stopped=await (await paused).json();
  expect(stopped.metrics.distance_travelled_m).toBeGreaterThan(0.01);
  expect(stopped.tick).toBeGreaterThanOrEqual(10);
  await expect(lab.getByLabel("Toggle live run")).toHaveText("شروع");
  await fit(page);
  await page.screenshot({path:testInfo.outputPath("guided-default-full-charge-apartment.png"),animations:"disabled"});
  const low=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="battery_mission");
  await lab.getByLabel("Live algorithm").selectOption("battery-mission");
  const battery=await (await low).json();
  expect(battery.robot.battery_percent).toBe(19);
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(lab.getByLabel("Live room")).toHaveValue("apartment");
  await fit(page);
});
