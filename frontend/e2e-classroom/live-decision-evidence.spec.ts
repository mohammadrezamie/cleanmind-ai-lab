import {expect,test} from "@playwright/test";
import {decisionEvidence,decisionInspectionKey} from "../src/components/decisionEvidence";
import type {SimulationSnapshot} from "../src/types";

test("the summary never invents a winner for null, invalid or rejected selected indexes",()=>{
  const candidate={linear:.1,angular:0,points:[[0,0]] as [number,number][],clearance:.3,progress:.1,heading:1,speed:.1,score:0};
  const candidates=[candidate,{...candidate,score:null}];
  expect(decisionEvidence(null)).toMatchObject({accepted:0,rejected:0,selected:null,index:null});
  for(const selected of [null,-1,1,2,.5])expect(decisionEvidence({candidates,selected})).toMatchObject({accepted:1,rejected:1,selected:null,index:null});
  expect(decisionEvidence({candidates,selected:0})).toMatchObject({accepted:1,rejected:1,selected:candidate,index:0});
});

test("inspection ignores transport heartbeats but invalidates changed physical evidence",()=>{
  const candidate={linear:.1,angular:0,points:[[0,0]],clearance:.3,progress:.1,heading:1,speed:.1,score:0,required_clearance:.05,rejection_reasons:[]};
  const paused={sequence:3,seed:7,scenario:"baseline-room",room_layout:"baseline",
    active_behaviour:"dwa",tick:1,simulation_time_s:.1,running:false,
    robot:{pose:{x:1,y:2,heading:0},battery_percent:99},
    local_planner:{status:"ready",goal:[3,4],decision:{candidates:[candidate],selected:0}}} as unknown as SimulationSnapshot;
  const key=decisionInspectionKey(paused);
  expect(key).not.toBeNull();
  expect(decisionInspectionKey({...paused,sequence:40})).toBe(key);
  expect(decisionInspectionKey({...paused,tick:2})).not.toBe(key);
  expect(decisionInspectionKey({...paused,active_behaviour:"baseline"})).not.toBe(key);
  expect(decisionInspectionKey({...paused,running:true})).toBeNull();
  expect(decisionInspectionKey({...paused,local_planner:{...paused.local_planner,decision:null}})).toBeNull();
  const changed=JSON.parse(JSON.stringify(paused)) as SimulationSnapshot;
  changed.local_planner.decision!.candidates[0].required_clearance=.08;
  expect(decisionInspectionKey(changed)).not.toBe(key);
});

for(const viewport of [{width:1280,height:720},{width:1024,height:768}]){
test("actual Python DWA decision evidence and optional sensor lane at "+viewport.width+"×"+viewport.height,async({page,baseURL},info)=>{
  test.setTimeout(90000);
  const origin=new URL(baseURL!).origin,external:string[]=[],errors:string[]=[];
  let writes=0;
  const delivered:SimulationSnapshot[]=[];
  page.on("websocket",socket=>socket.on("framereceived",frame=>{
    if(!socket.url().endsWith("/stream"))return;
    try{const state=JSON.parse(String(frame.payload)) as SimulationSnapshot;if(typeof state.sequence==="number"&&state.local_planner)delivered.push(state);}catch{/* Ignore unrelated frames. */}
  }));
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol)||url.origin===origin){
      if(url.pathname.endsWith("/commands")&&route.request().method()==="POST")writes++;
      return route.continue();
    }
    external.push(url.href);return route.abort();
  });
  page.on("pageerror",error=>errors.push(error.message));
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize(viewport);
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await lab.getByLabel("Live room").selectOption("moving");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await lab.getByLabel("Live algorithm").selectOption("dwa");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await lab.getByRole("button",{name:"2D",exact:true}).click();
  const response=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="single_step");
  await lab.getByRole("button",{name:"Step live run"}).click();
  const state=await (await response).json() as SimulationSnapshot;
  await expect(lab.getByLabel("Live simulation tick")).toHaveText(String(state.tick));
  const before=writes;
  await lab.getByRole("button",{name:"Show decision console"}).click();
  const panel=lab.getByRole("complementary",{name:"Live Python decision console"});
  await expect(panel).toBeVisible();
  const decision=state.local_planner.decision!;
  expect(decision.candidates.length).toBeGreaterThan(0);
  await expect(panel.getByLabel("Python decision status")).toHaveAttribute("data-status",state.local_planner.status);
  const counts=panel.getByLabel("Python candidate counts").locator("b");
  await expect(counts).toHaveText([String(decision.candidates.filter(c=>c.score!==null).length),String(decision.candidates.filter(c=>c.score===null).length)]);
  await expect(panel.locator("[data-candidate-index]")).toHaveCount(decision.candidates.length);
  for(const [i,c] of decision.candidates.entries())await expect(panel.locator('[data-candidate-index="'+i+'"]')).toHaveAttribute("data-candidate-state",i===decision.selected?"selected":c.score===null?"rejected":"accepted");
  const selected=panel.getByRole("group",{name:"Python selected candidate",exact:true});
  await expect(selected).toHaveAttribute("data-index",String(decision.selected??"none"));
  if(decision.selected!==null){
    const c=decision.candidates[decision.selected];
    await expect(selected.locator('[data-value="linear"]')).toHaveText(c.linear.toFixed(2)+" m/s");
    await expect(selected.locator('[data-value="angular"]')).toHaveText(c.angular.toFixed(2)+" rad/s");
    await expect(selected.locator('[data-value="clearance"]')).toHaveText(c.clearance.toFixed(2)+" m");
    await expect(selected.locator('[data-value="score"]')).toHaveText("J = "+c.score!.toFixed(3));
  }
  await expect(panel.getByLabel("Actual Python velocity")).toHaveText("v = "+state.robot.linear_velocity_mps.toFixed(2)+" m/s · ω = "+state.robot.angular_velocity_rps.toFixed(2)+" rad/s");
  const index=Math.max(0,decision.candidates.findIndex(c=>c.score===null));
  const examined=decision.candidates[index];
  await panel.getByLabel("Inspect Python candidate").selectOption(String(index));
  const detail=panel.getByRole("group",{name:"Inspected Python candidate",exact:true});
  await expect(detail).toHaveAttribute("data-index",String(index));
  const deliveryCount=delivered.length;
  // Wait for real paused websocket deliveries after the user chose a sample.
  await expect.poll(()=>delivered.slice(deliveryCount).filter(s=>!s.running&&s.tick===state.tick&&decisionInspectionKey(s)===decisionInspectionKey(state)).length).toBeGreaterThanOrEqual(3);
  await expect(panel.getByLabel("Inspect Python candidate")).toHaveValue(String(index));
  await expect(detail).toHaveAttribute("data-index",String(index));
  await expect(detail.locator('[data-value="required-clearance"]')).toHaveText(examined.required_clearance!.toFixed(2)+" m");
  if(examined.score===null){
    const labels:Record<string,string>={scan_clearance:"فاصله کمتر از حد لازم",unknown_space:"خارج از فضای آزاد شناخته‌شده",waypoint_overshoot:"عبور از نقطه هدف",stationary_command:"فرمان بدون حرکت"};
    expect(examined.rejection_reasons?.length).toBeGreaterThan(0);
    await expect(detail.getByLabel("Python rejection reasons")).toHaveText(examined.rejection_reasons!.map(reason=>labels[reason]??reason).join(" · "));
  }
  const rollout=lab.locator('[data-inspected-candidate="true"]');
  await expect(rollout).toHaveAttribute("points",examined.points.map(([x,y])=>x+","+y).join(" "));
  await expect(rollout).toHaveAttribute("data-rollout-index",String(index));
  expect(writes).toBe(before);
  const detailFit=await detail.evaluate(el=>{
    const rect=el.getBoundingClientRect(),dock=el.closest(".room-telemetry-dock")!.getBoundingClientRect();
    return {top:rect.top-dock.top,bottom:dock.bottom-rect.bottom};
  });
  expect(Math.min(detailFit.top,detailFit.bottom)).toBeGreaterThanOrEqual(-1);
  await page.screenshot({path:info.outputPath("guided-python-inspected-candidate.png"),animations:"disabled"});
  await panel.getByLabel("Inspect Python candidate").selectOption("");
  await expect(rollout).toHaveCount(0);
  const geometry=await panel.evaluate(el=>{
    const box=el.getBoundingClientRect(),dock=el.closest(".room-telemetry-dock")!.getBoundingClientRect(),room=el.closest(".room-surface")!.querySelector(".room-viewport")!.getBoundingClientRect();
    return {top:box.top-dock.top,bottom:dock.bottom-box.bottom,gap:box.left-room.right};
  });
  expect(Math.min(geometry.top,geometry.bottom,geometry.gap)).toBeGreaterThanOrEqual(-1);
  await page.screenshot({path:info.outputPath("guided-python-decisions.png"),animations:"disabled"});
  await panel.getByRole("button",{name:"Show sensor console"}).click();
  await expect(lab.getByRole("complementary",{name:"Live sensor console"})).toBeVisible();
  await expect(lab.getByLabel("Live simulation tick")).toHaveText(String(state.tick));
  expect(writes).toBe(before);
  await lab.getByRole("button",{name:"Show decision console"}).click();
  await panel.getByLabel("Inspect Python candidate").selectOption(String(index));
  await expect(rollout).toHaveCount(1);
  const updated=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="single_step");
  await lab.getByRole("button",{name:"Step live run"}).click();
  const next=await (await updated).json() as SimulationSnapshot;
  await expect(lab.getByLabel("Live simulation tick")).toHaveText(String(next.tick));
  expect(next.sequence).toBeGreaterThan(state.sequence);
  await expect(panel.getByLabel("Inspect Python candidate")).toHaveValue("");
  await expect(rollout).toHaveCount(0);
  expect(writes).toBe(before+1);
  expect(external).toEqual([]);expect(errors).toEqual([]);
});
}
