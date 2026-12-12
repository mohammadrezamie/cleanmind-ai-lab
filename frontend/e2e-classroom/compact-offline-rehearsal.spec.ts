import {test,expect} from "@playwright/test";
import {writeFile} from "node:fs/promises";
import type {BenchmarkResult} from "../src/types";

const sizes = [
 {width: 1024, height: 768, webgl: false, motion: "reduce"},
 {width: 1280, height: 720, webgl: true, motion: "reduce"},
 {width: 1920, height: 1080, webgl: true, motion: "no-preference"},
 {width: 1440, height: 900, webgl: true, motion: "no-preference"},
 {width: 1280, height: 660, webgl: false, motion: "no-preference"},
] as const;

for (const {width, height, webgl, motion} of sizes) {
test(`compact offline rehearsal: ${width}×${height} (${webgl ? "WebGL" : "2D fallback"}, ${motion})`,async({page,baseURL},info)=>{
 // Record every reveal at the two classroom reference resolutions, within the same rehearsal.
 const captureAll=(width===1024&&height===768)||(width===1280&&height===720);
 test.setTimeout(captureAll?270000:150000);
 const revealEvidence: Array<{slide:number;screenshot:string|null;sceneEvidence:Record<string,string|number>;[key:string]:unknown}>=[];
 const local=new URL(baseURL!).origin;
 const egress:string[]=[], errors:string[]=[], seen:string[]=[], readings:Record<string,unknown>={};
 await page.route(/.*/,r=>{
  const url=new URL(r.request().url());
  if(!["http:","https:"].includes(url.protocol)||url.origin===local)return r.continue();
  egress.push(url.href);return r.abort();
 });
 page.on("pageerror",e=>errors.push(e.message));
 const benchmarkResponses:Promise<BenchmarkResult>[]=[];
 page.on("response",response=>{if(response.url()===local+"/api/benchmark"&&response.ok())benchmarkResponses.push(response.json() as Promise<BenchmarkResult>);});
 const sockets:string[]=[];
 page.on("websocket",s=>sockets.push(s.url()));
 await page.emulateMedia({reducedMotion:motion});
 if (!webgl) await page.addInitScript(() => {
  const original = HTMLCanvasElement.prototype.getContext;
  Reflect.set(HTMLCanvasElement.prototype, "getContext", function (this: HTMLCanvasElement, name: string, ...args: unknown[]) {
   if (name === "webgl" || name === "webgl2" || name === "experimental-webgl") return null;
   return Reflect.apply(original, this, [name, ...args]);
  });
 });
 await page.setViewportSize({width,height});
 await page.goto("/");
 let arenaPass=0, battlePass=0, labPass=0, refs=0;
 const stage=page.locator(".guided-deck > .deck-stage");
 const slide=page.getByLabel("Slide number");
 const next=page.getByRole("button",{name:"بعدی",exact:true});
 const previous=page.getByRole("button",{name:"قبلی",exact:true});
 if(motion==="no-preference"){
  // Sample the real CSS entrance at deterministic times so a fast or slow
  // runner cannot miss the overlap before the animation settles.
  const entrance=await stage.evaluate(el=>{
   const fade=el.getAnimations().find(animation=>animation instanceof CSSAnimation);
   const footer=el.parentElement?.querySelector(".deck-footer");
   if(!fade||!footer)return null;
   const previous=fade.currentTime;
   const duration=Number(fade.effect?.getComputedTiming().activeDuration);
   if(!Number.isFinite(duration)||duration<=0)return null;
   try{
    return [0,duration/2,duration].map(timestamp=>{
     fade.currentTime=timestamp;
     return {overlap:el.getBoundingClientRect().bottom-footer.getBoundingClientRect().top,
      opacity:Number(getComputedStyle(el).opacity)};
    });
   }finally{fade.currentTime=previous;}
  });
  expect(entrance).not.toBeNull();
  expect(entrance![0].opacity).toBeLessThan(entrance![2].opacity);
  expect(entrance![2].opacity).toBe(1);
  expect(Math.max(...entrance!.map(sample=>sample.overlap))).toBeLessThanOrEqual(1);
 }
 const unique=new Set<string>();
 for(let n=1;n<=54;n++){
  await expect(slide).toHaveAttribute("data-slide-number",String(n));
  const name=await stage.getAttribute("aria-label")||"";
  seen.push(name);unique.add(name);
  await expect(page.locator(".guided-deck")).toHaveAttribute("data-reveal-parity",n%2===0?"even":"odd");
  const entranceName=await stage.evaluate(el=>getComputedStyle(el).animationName);
  expect(entranceName).toBe(motion==="reduce"?"none":n%2===0?"guided-reveal-appear":"guided-chapter-appear");
  // Keep the educational narrative as well as the numerical/rendering gate.
  if(name==="Opening"){
   await expect(stage.locator(".deck-lead")).toContainText("نظافت را برنامه‌ریزی می‌کند");
   await expect(stage.locator(".deck-lead")).toContainText("شبیه‌سازی و اندازه‌گیری");
  }
  if(name==="Presentation roadmap"){
   await expect(stage.getByLabel("Presentation topics").locator("li")).toHaveCount(9);
   await expect(stage.getByLabel("Presentation topics")).toContainText("تحول دیجیتال");
  }
  if(name==="Real-world evolution"){
   const fact=stage.getByLabel("Documented product capability");
   await expect(fact.locator("p[lang=fa]")).toHaveCount(2);
   await expect(stage.locator(".lesson-limit")).toContainText("نه آزمون مستقل");
   await expect(stage.locator(".lesson-limit")).toContainText("مدل‌های یادگیری در موتور فعلی CleanMind اجرا نمی‌شوند");
   await expect(stage.getByLabel("Projected source references")).toHaveText(["R6 · R7","R8","R9","R10","R16","R17","R18","R14"][n-3]);
   if(n===3){await expect(fact).toContainText("۲۰۰۱");await expect(fact).toContainText("۲۰۰۲");}
   if(n<=6){
    const diagram=stage.getByRole("img",{name:"Conceptual industry technology"});
    await expect(diagram).toBeVisible();
    await expect(diagram).toHaveAttribute("data-concept",["history","range","vision","fusion"][n-3]);
    await expect(diagram.locator("[data-diagram-feature]")).toHaveAttribute("data-diagram-feature",["timeline","range-map","vision-dust","sensor-fusion"][n-3]);
    const notes=stage.getByLabel("Illustration explanation").locator(":scope > div");
    await expect(notes).toHaveCount(3);
    for(const note of await notes.all()){
     await expect(note).toBeVisible();
     const bounds=await note.evaluate(el=>({px:parseFloat(getComputedStyle(el.querySelector("span")!).fontSize)*el.closest(".guided-deck")!.getBoundingClientRect().width/1920,overflow:el.scrollWidth-el.clientWidth}));
     expect(bounds.px).toBeGreaterThanOrEqual(12);
     expect(bounds.overflow).toBeLessThanOrEqual(1);
    }
    await expect(stage.locator(".industry-concept figcaption")).toContainText("نه عکس");
    await expect(stage.locator(".industry-model")).toHaveCount(0);
   }else await expect(stage.locator(".industry-ai-step > svg")).toHaveCount(3);
   if(n===7)await expect(fact).toContainText("NPU");
   if(n===8)await expect(fact).toContainText("لایه‌های شبکه عصبی");
   if(n===9)await expect(fact).toContainText("یادگیری آنلاین دستگاه اثبات نشده");
  }
  if(name==="Algorithm overview"){
   await expect(stage.getByLabel("Seven algorithm roles").locator("article")).toHaveCount(7);
   await expect(stage.locator(".algorithm-overview-note")).toContainText("هوش مصنوعی کلاسیک");
   await expect(stage.locator('[data-method="dwa"]')).toContainText("سرعت خطی و زاویه‌ای");
   const equations=stage.getByLabel("Key algorithm relation");
   await expect(equations).toHaveText(["L′ = clip(L + ΔL, −4, 4)","d_front < 0.72 m","U = R ∖ S","f(n) = g(n) + h(n)","u* = argmax J(u), u ∈ A","0 < B ≤ 20%, B ≥ E_return","No admissible u → (0, 0)"]);
   for(const equation of await equations.all()){
    await expect(equation).toBeVisible();
    await expect(equation).toHaveCSS("direction","ltr");
    const size=await equation.evaluate(el=>({px:parseFloat(getComputedStyle(el).fontSize)*el.closest(".guided-deck")!.getBoundingClientRect().width/1920,overflow:el.scrollWidth-el.clientWidth}));
    expect(size.px).toBeGreaterThanOrEqual(12);
    expect(size.overflow).toBeLessThanOrEqual(1);
   }
  }
  if(name==="Algorithm code walkthrough"){
   const codeIndex=n-29;
   await expect(stage).toHaveAttribute("data-code-step",String(codeIndex));
   await expect(stage.getByLabel("Code walkthrough progress")).toHaveText(codeIndex+" / 8");
   await expect(stage.getByLabel("Code teaching formula")).toHaveCSS("direction","ltr");
   const excerpt=stage.getByLabel("Actual classroom Python excerpt");
   await expect(excerpt).toBeVisible();
   const highlighted=excerpt.locator("[data-highlight=true]");
   const algorithm=await stage.getAttribute("data-algorithm");
   const response=await page.request.get("/api/algorithms/"+algorithm+"/source");
   expect(response.ok()).toBe(true);
   const actual=await response.json() as {code:string;line_start:number;line_end:number};
   const numbers=(await highlighted.locator(".ide-line-number").allTextContents()).map(Number);
   expect(numbers.length).toBeGreaterThanOrEqual(2);
   expect(numbers.length).toBeLessThanOrEqual(8);
   expect(numbers).toEqual(Array.from({length:numbers.length},(_,i)=>numbers[0]+i));
   await expect(stage.getByLabel("Selected source range")).toHaveText("Ln "+numbers[0]+"–"+numbers.at(-1));
   const observed=await highlighted.locator(".ide-line-text").allTextContents();
   const expected=actual.code.trimEnd().split("\n").slice(numbers[0]-actual.line_start,numbers.at(-1)!-actual.line_start+1).map(line=>line||" ");
   expect(observed).toEqual(expected);
   const anchor=["self._odds[cell] = max(-4.0","self._odds[cell] = min(4.0","remaining = reachable - swept","new_cost = current_cost + step_cost","heapq.heappush(queue, (new_cost + heuristic(neighbour)","reserve = linear ** 2","if score is not None and score > best:","if battery < return_estimate:"][codeIndex-1];
   expect(observed.join("\n")).toContain(anchor);
   const codeFit=await excerpt.evaluate(el=>({px:parseFloat(getComputedStyle(el.querySelector(".ide-line-text")!).fontSize)*el.closest(".guided-deck")!.getBoundingClientRect().width/1920,overflow:el.scrollHeight-el.clientHeight}));
   expect(codeFit.px).toBeGreaterThanOrEqual(12);
   expect(codeFit.overflow).toBeLessThanOrEqual(1);
  }
  if(name==="Future of embodied AI"){
   await expect(stage.getByLabel("AI future concept").locator(".future-node")).toHaveCount(3);
   await expect(stage.locator(".future-node-mark svg")).toHaveCount(3);
   if(n===47){
    await expect(stage.locator(".future-lead")).toContainText("تحول دیجیتال");
    await expect(stage.getByLabel("Digital transformation service loop").locator("[data-service-stage]")).toHaveText(["داده نقشه و حسگر","برنامه نظافت","اجرای کنترل‌شده","گزارش عملکرد"]);
   }else await expect(stage.getByLabel("Digital transformation service loop")).toHaveCount(0);
  }
  if(name==="Conclusion"){
   await expect(stage.getByLabel("Scientific findings").locator(".conclusion-finding")).toHaveCount(3);
   await expect(stage.getByLabel("Scientific findings")).toContainText("موتور Python ما");
   await expect(stage.getByLabel("Scientific limitations")).toBeVisible();
  }
  if(name==="Mapping localization and SLAM"){
   const expected=n===26?{name:"Mapping",inputs:["x","z"],outputs:["m"],implemented:"true"}:n===27?{name:"Localization",inputs:["m","z","u"],outputs:["x"],implemented:"false"}:{name:"SLAM",inputs:["z","u"],outputs:["x","m"],implemented:"false"};
   const diagram=stage.getByRole("img",{name:"Conceptual estimation dependencies"});
   await expect(diagram).toHaveAttribute("data-estimation",expected.name);
   for(const [role,ids] of [["input",expected.inputs],["output",expected.outputs]] as const){
    const tiles=diagram.locator('[data-estimate-role="'+role+'"]');
    await expect(tiles).toHaveCount(ids.length);
    for(let i=0;i<ids.length;i++)await expect(tiles.nth(i)).toHaveAttribute("data-estimate-symbol",ids[i]);
   }
   await expect(stage.getByLabel("Implementation status")).toHaveAttribute("data-implemented",expected.implemented);
   const layout=await stage.getByLabel("Estimation formula").evaluate(el=>({width:el.scrollWidth-el.clientWidth,height:el.scrollHeight-el.clientHeight}));
   expect(layout.width).toBeLessThanOrEqual(1);expect(layout.height).toBeLessThanOrEqual(1);
  }
  if(name==="Route planning tournament"){
   arenaPass++;
   await expect(stage.getByRole("status")).toHaveText("PYTHON RESULTS READY");
   if(arenaPass===3){
    await expect(stage.getByLabel("Route cost")).toHaveText(["24","24"]);
    await expect(stage.getByLabel("Expanded nodes")).toHaveText(["54","181"]);
    readings.routes={cost:[24,24],expanded:[54,181]};
    await expect(stage.getByLabel("Measured search interpretation")).toContainText("هزینه برابر");
    await page.screenshot({path:info.outputPath("guided-compact-route-final.png"),animations:"disabled"});
   }
   if(arenaPass===4){
    await expect(stage.getByLabel("Expanded nodes")).toHaveText(["108","108"]);
    await expect(stage.getByLabel("Computed route")).toHaveCount(0);
    await expect(stage.getByLabel("Measured search interpretation")).toHaveCount(0);
   }
  }
  if(name==="Algorithm Battle"){
   battlePass++;
   if(battlePass===3){
    await expect(stage.getByLabel("Comparison clock")).toHaveText("20 / 20 s");
    const coverage=await stage.locator(".battle-coverage strong").allTextContents();
    expect(coverage).toEqual(["4.96%", "5.05%"]);
    readings.battle=coverage;
    await expect(stage.getByLabel("Coverage difference")).toHaveText("0.09 pp");
    await expect(stage.locator(".battle-controller-fa")).toHaveText([" · واکنشی"," · یکپارچه"].map(x=>x.trim()));
    await expect(stage.locator(".battle-difference-panel")).toContainText("واحد درصد");
    const plot=stage.getByRole("img",{name:"Measured coverage over comparison time"});
    await expect(plot.locator("polyline")).toHaveCount(2);
    expect(benchmarkResponses).toHaveLength(1);
    const experiment=await benchmarkResponses[0];
    const maxCoverage=Math.max(...experiment.frames.flatMap(frame=>frame.snapshots.map(s=>s.metrics.coverage_percent)));
    expect(maxCoverage).toBeGreaterThan(5);
    expect(maxCoverage).toBeLessThanOrEqual(10);
    await expect(plot).toHaveAttribute("data-axis-max","10");
    await expect(plot.locator("text")).toHaveText(["0%","2.5%","5%","7.5%","10%","Reactive","Integrated","0 s","20 s"]);
    const final=experiment.frames.at(-1)!;
    await expect(stage.getByLabel("Measured cleaned cells")).toHaveText(final.snapshots.map(s=>s.coverage.cleaned_cell_count+" / "+s.coverage.cleanable_cell_count));
    const [a,b]=final.snapshots.map(s=>s.metrics);
    await expect(stage.getByLabel("Energy difference")).toHaveText((b.energy_used_percent-a.energy_used_percent).toFixed(3)+" pp");
    await expect(stage.getByLabel("Distance difference")).toHaveText((b.distance_travelled_m-a.distance_travelled_m).toFixed(2)+" m");
    for(const i of [0,1]){
      const points=experiment.frames.map(frame=>(64+388*frame.time_s/experiment.duration_s)+","+(144-frame.snapshots[i].metrics.coverage_percent/10*108)).join(" ");
      await expect(plot.locator('[data-coverage-series="'+i+'"]')).toHaveAttribute("points",points);
    }
    readings.battleEvidence={maxCoverage,axisMax:10,cleaned:final.snapshots.map(s=>s.coverage.cleaned_cell_count),cleanable:final.snapshots.map(s=>s.coverage.cleanable_cell_count),energyDifference:b.energy_used_percent-a.energy_used_percent,distanceDifference:b.distance_travelled_m-a.distance_travelled_m};
    const readability=await stage.evaluate(el=>{
      const deck=el.closest(".guided-deck")!;
      const scale=deck.getBoundingClientRect().width/deck.clientWidth;
      const chart=el.querySelector<SVGSVGElement>(".battle-chart")!;
      const axis=chart.querySelector<SVGTextElement>("text")!;
      const matrix=axis.getScreenCTM()!;
      return {
        chartHeight:chart.getBoundingClientRect().height,
        axisPx:parseFloat(getComputedStyle(axis).fontSize)*Math.hypot(matrix.a,matrix.b),
        chartTextPx:Array.from(chart.querySelectorAll("text"),node=>{const matrix=node.getScreenCTM()!;return parseFloat(getComputedStyle(node).fontSize)*Math.hypot(matrix.a,matrix.b);}),
        labels:Array.from(el.querySelectorAll(".battle-metrics dt,.battle-metrics dd"),node=>({
          px:parseFloat(getComputedStyle(node).fontSize)*scale,
          overflow:node.scrollWidth-node.clientWidth,
        })),
      };
    });
    expect(readability.chartHeight).toBeGreaterThanOrEqual(130);
    expect(readability.axisPx).toBeGreaterThanOrEqual(12);
    expect(readability.chartTextPx).toHaveLength(9);
    for(const px of readability.chartTextPx)expect(px).toBeGreaterThanOrEqual(12);
    expect(readability.labels).toHaveLength(32);
    for(const label of readability.labels){
      expect(label.px).toBeGreaterThanOrEqual(12);
      expect(label.overflow).toBeLessThanOrEqual(1);
    }
    readings.battleReadability=readability;
    await page.screenshot({path:info.outputPath("guided-compact-algorithm-battle.png"),animations:"disabled"});
   }
  }
  if(name==="Final live simulation"){
   labPass++;
   await expect(stage.getByRole("status")).toHaveText("PYTHON CONNECTED");
   await stage.getByLabel("Live room").selectOption("iranian-home");
   await expect(stage.getByRole("status")).toHaveText("PYTHON CONNECTED");
   await stage.getByLabel("Live algorithm").selectOption("astar");
   await expect(stage.getByRole("status")).toHaveText("PYTHON CONNECTED");
   if(webgl)await expect(stage.locator('canvas[data-live-vacuum-rendered]')).toHaveAttribute("data-live-vacuum-rendered","true");
   else await expect(stage.getByRole("img",{name:"Actual Python room state in two dimensions"})).toBeVisible();
   const step=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="single_step");
   await stage.getByLabel("Step live run").press("Space");
   const state=await (await step).json();
   expect(state.tick).toBe(1);
   expect(state.room_layout).toBe("iranian-home");
   expect(state.active_behaviour).toBe("astar_navigation");
   readings.lab={tick:state.tick,room:state.room_layout,scenario:state.active_behaviour};
   await expect(stage.getByLabel("Live simulation tick")).toHaveText("1");
   await page.screenshot({path:info.outputPath("guided-compact-lab-iranian-room.png"),animations:"disabled"});
  }
  if(name==="References"){
   refs++;
   await expect(stage.getByLabel("Bibliography entries").locator("li")).toHaveCount(5);
   if(refs===4){
    const bibliography=stage.getByLabel("Bibliography entries");
    await expect(bibliography).toContainText("S7 MaxV");
    await expect(bibliography).toContainText("deep neural network");
    await expect(bibliography).toContainText("reinforcement-learning training");
   }
   await expect(stage.getByLabel("Bibliography entries")).toHaveCSS("direction","ltr");
   if(refs===4)await page.screenshot({path:info.outputPath("guided-compact-reference-last.png"),animations:"disabled"});
  }
  await expect(stage.locator("a[href]")).toHaveCount(0);
  // Verify content readiness before recording fit and the frame. The old
  // counter-only capture could show an empty stage while Python or WebGL loaded.
  const sceneEvidence:Record<string,string|number>={};
  const industryConcept=name==="Real-world evolution"&&n<=6;
  if(captureAll&&industryConcept){
   const concept=stage.getByRole("img",{name:"Conceptual industry technology"});
   await expect(concept).toBeVisible();
   sceneEvidence.industryConcept=await concept.getAttribute("data-concept")??"";
  }
  if(captureAll&&name==="Real-world evolution"&&!industryConcept){
   const pipeline=stage.getByLabel("Conceptual learning technology pipeline");
   await expect(pipeline).toBeVisible();
   await expect(pipeline.locator(".industry-ai-step")).toHaveCount(3);
   await expect(stage.locator(".industry-model")).toHaveCount(0);
   sceneEvidence.industry="three-stage conceptual learning diagram";
  }
  if(captureAll&&(name==="Opening"||name==="Robot anatomy"||name==="Conclusion")){
   const robot=stage.locator(name==="Conclusion"?".industry-model":".robot-reveal");
   await expect(robot).toBeVisible();
   if(webgl){
    const drawn=robot.locator("canvas[data-robot-anatomy-camera]");
    await expect(drawn).toBeVisible();
    const activePart=name==="Robot anatomy"?await stage.locator(".anatomy-sequence [aria-current=step]").getAttribute("data-part"):null;
    await expect(drawn).toHaveAttribute("data-robot-anatomy-view",activePart==="drive"?"underside":"overview");
    sceneEvidence.robot="rendered WebGL camera";
   }else{
    const diagram=robot.getByRole("img",{name:"Simplified vacuum component diagram"});
    await expect(diagram).toBeVisible();
    await expect(robot.locator("canvas")).toHaveCount(0);
    if(name==="Conclusion"){
     await expect(diagram.locator("svg")).toHaveAttribute("data-pose","assembled");
     await expect(diagram.locator("[data-component]")).toHaveCount(8);
    }
    sceneEvidence.robot="visible 2D component diagram";
   }
  }
  if(captureAll&&name==="Algorithm Battle"&&battlePass<3){
   await expect(stage.getByLabel("Benchmark protocol")).toBeVisible({timeout:55_000});
   expect(benchmarkResponses).toHaveLength(1);
   const measured=await benchmarkResponses[0];
   const index=battlePass===1?0:Math.floor((measured.frames.length-1)/2);
   const sample=measured.frames[index];
   await expect(stage.getByLabel("Comparison clock")).toHaveText(sample.time_s+" / "+measured.duration_s+" s");
   const runs=stage.locator(".battle-run");
   await expect(runs).toHaveCount(2);
   for(let controller=0;controller<2;controller++){
    const run=runs.nth(controller);
    const {x,y}=sample.snapshots[controller].robot.pose;
    if(webgl){
     const canvas=run.locator("canvas");
     await expect(canvas).toBeVisible();
     await expect(canvas).toHaveAttribute("data-room-fit-state","settled");
     await expect(canvas).toHaveAttribute("data-replay-sample-count",String(index+1));
     await expect(canvas).toHaveAttribute("data-replay-last-sample",[x,y].join(","));
    }else{
     await expect(run.locator('[data-comparison-view="plan"]')).toBeVisible();
     const samples=run.locator("[data-replay-sample]");
     await expect(samples).toHaveCount(index+1);
     await expect(samples.last()).toHaveAttribute("cx",String(x));
     await expect(samples.last()).toHaveAttribute("cy",String(y));
    }
   }
   sceneEvidence.comparison=webgl?"matched WebGL":"matched 2D";
   sceneEvidence.measuredTime=sample.time_s;
  }
  if(captureAll&&["Perception experiment","Simulation guide","Occupancy Grid Mapping"].includes(name)){
   // A numeric reading or a map may arrive before the adjacent room draws.
   // Require the visible renderer, not merely a mounted canvas or container.
   if(name==="Perception experiment"){
    await expect(stage.getByLabel("Measured range reading")).toBeVisible();
   }else if(name==="Simulation guide"){
    await expect(stage.getByRole("img",{name:"Actual inferred map"})).toBeVisible();
   }else{
    await expect(stage.getByRole("region",{name:"Python occupancy map evidence"})).toBeVisible();
   }
   if(webgl){
    await expect(stage.locator("canvas[data-live-vacuum-rendered=true]")).toBeVisible();
   }else{
    const plan=stage.getByRole("img",{name:"Actual Python room state in two dimensions"});
    await expect(plan).toBeVisible();
    await expect(plan.locator("[data-room-floor-outline=true]")).toHaveCount(1);
    await expect(plan.locator("[data-robot-footprint=true]")).toHaveCount(1);
   }
   await expect(stage.locator("[data-python-visual]")).toHaveCount(0);
   sceneEvidence.localRoom=webgl?"rendered WebGL robot and room":"visible Python plan with floor and robot";
  }
  const dimensions=await stage.evaluate(e=>({contentWidth:e.scrollWidth-e.clientWidth,contentHeight:e.scrollHeight-e.clientHeight,stageBottom:e.getBoundingClientRect().bottom,footer:document.querySelector(".deck-footer")?.getBoundingClientRect().top??innerHeight,scrollY:window.scrollY}));
  try{
   expect(dimensions.contentWidth).toBeLessThanOrEqual(1);
   expect(dimensions.contentHeight).toBeLessThanOrEqual(1);
   expect(dimensions.stageBottom-dimensions.footer).toBeLessThanOrEqual(1);
   expect(dimensions.scrollY).toBe(0);
  }catch(e){await page.screenshot({path:info.outputPath("guided-compact-overflow-"+n+".png"),animations:"disabled"});throw new Error(JSON.stringify({n,name,dimensions}),{cause:e});}
  // Check real navigation affordances, physical RTL placement and the visible page index.
  if(n===1)await expect(previous).toBeDisabled();else await expect(previous).toBeEnabled();
  if(n===54)await expect(next).toBeDisabled();else await expect(next).toBeEnabled();
  const navigation=await page.locator(".deck-footer").evaluate(footer=>{
   const buttons=footer.querySelectorAll<HTMLButtonElement>(":scope > button");
   const first=buttons[0].getBoundingClientRect();
   const last=buttons[buttons.length-1].getBoundingClientRect();
   const number=footer.querySelector("[data-slide-number]")!;
   return {previousX:first.x,nextX:last.x,visibleNumber:number.textContent??""};
  });
  expect(navigation.previousX).toBeGreaterThan(navigation.nextX);
  expect(navigation.visibleNumber).toBe("اسلاید "+n.toLocaleString("fa-IR",{useGrouping:false})+" از "+(54).toLocaleString("fa-IR",{useGrouping:false}));
  let screenshot:string|null=null;
  if(captureAll){
   // In the selected scenes, frame markers above establish observed content.
   // A still cannot verify physical legibility or full motion quality.
   await page.evaluate(async()=>{await document.fonts.ready;});
   screenshot=`guided-reveal-${String(n).padStart(2,"0")}.png`;
   await page.screenshot({path:info.outputPath(screenshot),animations:"disabled",timeout:10000});
  }
  revealEvidence.push({slide:n,chapter:name,dimensions,navigation,screenshot,sceneEvidence});
  if(name==="Thank you"){
   await expect(stage.getByLabel("Public project source")).toContainText("github.com/mohammadrezamie/cleanmind-ai-lab");
   await expect(stage.getByLabel("Public project source")).toBeVisible();
   await expect(next).toBeDisabled();
   await page.keyboard.press("PageDown");
   await expect(slide).toHaveAttribute("data-slide-number",String(n));
   break;
  }
  await page.keyboard.press("PageDown");
 }
 console.log(JSON.stringify({size:page.viewportSize(),steps:seen.length,chapters:unique.size,arenaPass,battlePass,labPass,refs,readings,errors,egress},null,2));
 expect(seen).toHaveLength(54);expect(unique.size).toBe(18);
 expect(seen.slice(-7)).toEqual(["Conclusion","References","References","References","References","Final live simulation","Thank you"]);expect(arenaPass).toBe(4);expect(battlePass).toBe(3);expect(labPass).toBe(1);expect(refs).toBe(4);
 expect(sockets.length).toBeGreaterThan(0);
 expect(sockets.every(url=>new URL(url).host===new URL(local).host)).toBe(true);
 expect(egress).toEqual([]);expect(errors).toEqual([]);
 expect(revealEvidence.map(record=>record.slide)).toEqual(Array.from({length:54},(_,i)=>i+1));
 expect(revealEvidence.filter(record=>record.screenshot!==null)).toHaveLength(captureAll?54:0);
 expect(revealEvidence.filter(record=>record.sceneEvidence.robot).map(record=>record.slide)).toEqual(captureAll?[1,11,12,13,14,15,16,48]:[]);
 expect(revealEvidence.filter(record=>record.sceneEvidence.industryConcept).map(record=>record.slide)).toEqual(captureAll?[3,4,5,6]:[]);
 expect(revealEvidence.filter(record=>record.sceneEvidence.industry).map(record=>record.slide)).toEqual(captureAll?[7,8,9,10]:[]);
 expect(revealEvidence.filter(record=>record.sceneEvidence.localRoom).map(record=>record.slide)).toEqual(captureAll?[17,18,23,24,25]:[]);
 await writeFile(info.outputPath("guided-reveal-evidence.json"),JSON.stringify({
  schemaVersion:1,sourceCommit:process.env.GITHUB_SHA??null,viewport:{width,height},webgl,motion,
  captureAll,reveals:revealEvidence,readings,errors,egress,localSocketCount:sockets.length,
  limitations:["Observed still frames; no moving-image or photorealism certification","No physical Windows/projector or subjective score certification"],
 },null,2)+"\n","utf8");
});
}
