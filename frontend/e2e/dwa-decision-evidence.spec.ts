import {expect,test} from "@playwright/test";
import type {SimulationSnapshot} from "../src/types";

function decisionCounts(snapshot:SimulationSnapshot){
  const decision=snapshot.local_planner.decision;
  if(!decision)return null;
  const rejected=decision.candidates.filter(candidate=>candidate.score===null).length;
  const selected=decision.selected===null?0:1;
  return [String(rejected),String(decision.candidates.length-rejected-selected),String(selected)];
}

test("guided DWA evidence matches actual Python decision snapshots",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  const frames=new Map<number,SimulationSnapshot>();
  page.on("websocket",socket=>{
    if(!new URL(socket.url()).pathname.endsWith("/stream"))return;
    socket.on("framereceived",({payload})=>{
      const frame=JSON.parse(payload.toString()) as SimulationSnapshot;
      frames.set(frame.sequence,frame);
      if(frames.size>128)frames.delete(frames.keys().next().value!);
    });
  });
  await page.goto("/?view=study");
  const paused=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="pause");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:/Dynamic Window Approach/}).click();
  const slide=page.getByRole("main",{name:"Dynamic Window Approach"});
  const evidence=slide.getByRole("region",{name:"Python DWA decision evidence"});
  const snapshot=await (await paused).json() as SimulationSnapshot;
  expect(snapshot.running).toBe(false);

  const readEvidence=()=>evidence.evaluate(el=>({
    sequence:Number(el.dataset.sequence),
    tick:el.querySelector(".dwa-evidence-heading bdi")?.textContent,
    counts:Array.from(el.querySelectorAll(".dwa-evidence-counts bdi"),node=>node.textContent),
  }));
  // A paused stream keeps sending heartbeats with fresh sequence numbers.
  // Wait for a later real frame at the same tick, not an already superseded
  // HTTP sequence. Read the DOM together so a render cannot mix two ticks.
  await expect.poll(async()=>{
    const ui=await readEvidence();
    const frame=frames.get(ui.sequence);
    if(ui.sequence<=snapshot.sequence||!frame||frame.running||frame.tick!==snapshot.tick)return null;
    return {tick:ui.tick,counts:ui.counts};
  }).toEqual({tick:`Tick ${snapshot.tick}`,counts:decisionCounts(snapshot)??[]});
  if(!snapshot.local_planner.decision)await expect(evidence).toContainText("هنوز تصمیمی");

  await page.getByRole("button",{name:"بعدی",exact:true}).click();
  await expect(evidence.getByRole("img",{name:/Candidates:/})).toBeVisible();
  await expect.poll(async()=>{
    const ui=await readEvidence();
    const frame=frames.get(ui.sequence);
    const counts=frame&&decisionCounts(frame);
    return Boolean(frame?.running&&frame.tick>snapshot.tick&&counts&&
      ui.tick===`Tick ${frame.tick}`&&ui.counts.length===counts.length&&
      ui.counts.every((count,index)=>count===counts[index]));
  }).toBe(true);
  await expect.poll(()=>slide.evaluate(el=>Math.max(el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth))).toBeLessThanOrEqual(1);
  await page.screenshot({path:testInfo.outputPath("guided-dwa-decision-evidence.png"),animations:"disabled"});
});
