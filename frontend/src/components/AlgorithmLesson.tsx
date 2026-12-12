import PersianText from "./PersianText";
import { useEffect, useRef, useState } from "react";
import RoomScene from "./RoomScene";
import PythonEditor from "./PythonEditor";
import MathExplorer, { formulaNote } from "./MathExplorer";
import DwaDecisionEvidence from "./DwaDecisionEvidence";
import AstarSearchEvidence from "./AstarSearchEvidence";
import OccupancyMapEvidence from "./OccupancyMapEvidence";
import "./technicalLesson.css";
import { connectSessionStream, createSession, disposeSession, fetchAlgorithmSource, sendCommand } from "../api";
import type { AlgorithmSource, SimulationCommand, SimulationSnapshot } from "../types";
import type { Lesson } from "../algorithmChapters";

type Cell = [number, number];

const mappingSourceSteps = [
  {anchor:"for reading in readings:",label:"ورودی اسکن",detail:"پرتوهای نامعتبر رد می‌شوند. زاویهٔ نسبی با جهت فعلی ربات ترکیب می‌شود تا پرتو در نقشه قرار بگیرد."},
  {anchor:"free.update(",label:"مسیر آزاد",detail:"سلول‌های داخل نقشه که پرتو از آن‌ها عبور کرده، شاهد فضای آزاد می‌گیرند."},
  {anchor:"if reading.hit:",label:"تشخیص مانع",detail:"فقط در صورت برخورد، سلول انتهایی شاهد مانع می‌گیرد. جابه‌جایی بسیار کوچک، سمت درست مرز سلول را مشخص می‌کند."},
  {anchor:"for cell in free - occupied:",label:"ثبت شواهد",detail:"شاهد مانع در همان اسکن اولویت دارد. امتیاز فضای آزاد ۰٫۷ کم و امتیاز مانع ۱٫۴ زیاد می‌شود؛ امتیاز بین منفی ۴ و مثبت ۴ می‌ماند."},
] as const;


function MapView({ snapshot, target, onTarget, showTarget = true }: { snapshot: SimulationSnapshot; target: Cell; onTarget: (cell: Cell) => void; showTarget?: boolean }) {
  const m = snapshot.occupancy;
  const colors = { unknown: "#34434d", free: "#247b74", occupied: "#f5a65b" };
  // Match RoomScene: +x is right and +y is down in the fixed floor-plan view.
  const path = snapshot.navigation.path.map(([x, y]) => (x + .5) + "," + (y + .5)).join(" ");
  return <svg className="lesson-map" role="img" aria-label="Live inferred map" viewBox={`0 0 ${m.columns} ${m.rows}`}>
    {m.states.map((state, i) => <rect key={i} x={i % m.columns} y={Math.floor(i / m.columns)} width={1} height={1}
      fill={colors[state]} onClick={() => onTarget([i % m.columns, Math.floor(i / m.columns)])} />)}
    <g pointerEvents="none">
      {snapshot.coverage_mission.enabled && snapshot.coverage_mission.estimated_swept_cells.map(([x,y]) => <rect key={x+":"+y} x={x+.1} y={y+.1} width={.8} height={.8} fill="#b5f5ca" opacity={.5}/>)}
      {snapshot.navigation.explored.map(([x,y]) => <rect key={x+":"+y} x={x} y={y} width={1} height={1} fill="#60a5fa" opacity={.6}/>)}
      {snapshot.navigation.frontier.map(([x,y]) => <rect key={x+":"+y} x={x} y={y} width={1} height={1} fill="#a78bfa" opacity={.55}/>)}
      {path && <polyline points={path} fill="none" stroke="#fff4b0" strokeWidth={.35}/>}
      {showTarget && <rect x={target[0]+.05} y={target[1]+.05} width={.9} height={.9} fill="none" stroke="white" strokeWidth={.12}/>}
      <circle cx={snapshot.robot.pose.x/m.resolution_m} cy={snapshot.robot.pose.y/m.resolution_m} r={.65} fill="white"/>
    </g>
  </svg>;
}

export default function AlgorithmLesson({ lesson, guidedStep }: { lesson: Lesson; number: number; guidedStep?: number }) {
  const [snapshot, setSnapshot] = useState<SimulationSnapshot | null>(null);
  const [source, setSource] = useState<AlgorithmSource | null>(null);
  const [sourceFailed,setSourceFailed] = useState(false);
  const [sourceAttempt,setSourceAttempt] = useState(0);
  const [showMappingSource,setShowMappingSource] = useState(false);
  const [mappingSourceIndex,setMappingSourceIndex] = useState(0);
  const [session, setSession] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [target, setTarget] = useState<Cell>([10, 5]);
  const [manualTab, setTab] = useState<"map" | "source" | "math">("map");
  const guided = guidedStep !== undefined;
  const guidedFormula = Math.max(0, (guidedStep ?? 0) - 2);
  const mappingGuide=guided && lesson.id==="occupancy-grid" && (guidedStep ?? 0)<2;
  const mappingSource=mappingGuide && showMappingSource;
  const tab = mappingSource ? "source" : guided ? ((guidedStep ?? 0) >= 2 ? "math" : "map") : manualTab;
  useEffect(()=>{setShowMappingSource(false);},[guidedStep]);
  const [noteIndex, setNoteIndex] = useState(0);
  const [formulaIndex, setFormulaIndex] = useState(0);
  const lock = useRef(false);
  const accept = (next: SimulationSnapshot) => setSnapshot(prev => !prev || next.sequence > prev.sequence ? next : prev);
  const sourceId=lesson.id;
  // Source is optional teaching material, never a dependency of the live lesson.
  useEffect(()=>{
    let disposed=false;
    const controller=new AbortController();
    setSource(null);setSourceFailed(false);
    const deadline=window.setTimeout(()=>{
      if(disposed)return;
      controller.abort();
      setSourceFailed(true);
    },8_000);
    fetchAlgorithmSource(sourceId,controller.signal).then(code=>{
      if(disposed||controller.signal.aborted)return;
      if(!code || code.id!==sourceId || typeof code.code!=="string" || !code.code.trim() ||
        typeof code.path!=="string" || !Number.isInteger(code.line_start) || code.line_start<1){
        setSourceFailed(true);return;
      }
      setSource(code);
    }).catch(()=>{if(!disposed&&!controller.signal.aborted)setSourceFailed(true);})
      .finally(()=>window.clearTimeout(deadline));
    return ()=>{disposed=true;window.clearTimeout(deadline);controller.abort();};
  },[sourceId,sourceAttempt]);
  useEffect(() => {
    let disposed = false;
    let socket: WebSocket | null = null;
    let id: string | null = null;
    async function init() {
      try {
        const created = await createSession(
          7, lesson.initialBattery ?? 100, lesson.movingCart ?? false, "baseline",
          lesson.id === "battery-mission" ? "battery-lesson" : undefined,
        );
        id = created.session_id;
        if (disposed) { void disposeSession(id).catch(() => undefined); return; }
        const state = await sendCommand(id, lesson.prepare, { target: [10, 5] });
        if (disposed) return;
        setSession(id); accept(state);
        socket = connectSessionStream(id, next => { if (!disposed) accept(next); }, () => { if (!disposed) setConnected(false); });
        socket.onopen = () => { if (!disposed) setConnected(true); };
        socket.onclose = () => { if (!disposed) setConnected(false); };
      } catch (reason) { if (id) void disposeSession(id).catch(() => undefined); if (!disposed) setError(reason instanceof Error ? reason.message : "Could not load Python"); }
    }
    void init();
    return () => {
      disposed = true;
      socket?.close();
      if (id) void disposeSession(id).catch(() => undefined);
    };
  }, [lesson]);
  async function command(name: SimulationCommand) {
    if (!session || lock.current || !connected) return;
    lock.current = true; setBusy(true); setError("");
    try {
      const next = await sendCommand(session, name, { target });
      accept(next);
      if (name === "reset") accept(await sendCommand(session, lesson.prepare, { target }));
    } catch (reason) { setError(reason instanceof Error ? reason.message : "Command failed"); }
    finally { lock.current = false; setBusy(false); }
  }
  const appliedPhase = useRef<number | null>(null);
  useEffect(() => {
    if (!guided || !connected || busy || appliedPhase.current === guidedStep) return;
    appliedPhase.current = guidedStep ?? 0;
    void command(guidedStep === 1 ? "start" : "pause");
  }, [guided, guidedStep, connected, busy]);
  const lines = source?.code.trimEnd().split("\n") ?? [];
  const note = lesson.notes[guided && tab === "math" ? formulaNote(lesson.id, guidedFormula) : noteIndex];
  const matched = lines.findIndex(line => line.includes(note.anchor));
  const mappingNote=mappingSourceSteps[mappingSourceIndex];
  const mappingMatch=lines.findIndex(line=>line.trim()===mappingNote.anchor);
  const decision = snapshot?.local_planner.decision;
  const winner = decision && decision.selected !== null ? decision.candidates[decision.selected] : null;
  const selectable = lesson.prepare === "navigate" || lesson.prepare === "dwa";
  return <main className={"deck-stage algorithm-lesson"+(mappingSource?" guided-mapping-source":"")+(guided&&tab==="math"?" guided-theory":"")+(guided&&(lesson.id==="battery-mission"||lesson.id==="integrated-mission")?" guided-mission":"")} aria-label={lesson.title}>
    <header className="lesson-heading">
      <div><p className="deck-kicker">LIVE PYTHON EXPERIMENT</p><h1 lang="en" dir="ltr">{lesson.title}</h1></div>
      <div className="lesson-controls">
        <span className="lesson-engine" role="status">{connected ? "PYTHON CONNECTED" : "CONNECTING…"}</span>
        {mappingGuide&&<button type="button" className="deck-button" lang="fa"
          aria-expanded={mappingSource} onClick={()=>setShowMappingSource(value=>!value)}>توضیح کد نقشه‌سازی</button>}
      </div>
    </header>
    <p className="lesson-subtitle" lang="fa" dir="rtl"><PersianText text={lesson.subtitle}/></p>
    <div className="lesson-grid">
      <section className="lesson-inspector">
        <p className="lesson-takeaway" lang="fa" dir="rtl"><PersianText text={lesson.takeaway}/></p>
        <div className="lesson-tabs"><button className="deck-button" aria-pressed={tab === "map"} onClick={() => setTab("map")}>Live map</button><button className="deck-button" aria-pressed={tab === "source"} onClick={() => setTab("source")}>Python source</button><button className="deck-button" aria-pressed={tab === "math"} onClick={() => setTab("math")}>Mathematics</button></div>
        {mappingSource ? <section className="mapping-source-guide" aria-label="توضیح کد نقشه‌سازی" lang="fa" dir="rtl">
          {sourceFailed?<><p role="alert">کد نقشه‌سازی دریافت نشد؛ شبیه‌سازی فعال می‌ماند.</p>
            <button type="button" className="deck-button" onClick={()=>setSourceAttempt(n=>n+1)}>دریافت دوبارهٔ کد</button></>:
          source?<><div className="mapping-source-steps" role="group" aria-label="گام‌های کد نقشه">
            {mappingSourceSteps.map((step,i)=><button type="button" className="deck-button" key={step.anchor}
              aria-pressed={i===mappingSourceIndex} onClick={()=>setMappingSourceIndex(i)}>{step.label}</button>)}
          </div>
          <p className="lesson-detail"><PersianText text={mappingMatch>=0?mappingNote.detail:"خط مربوط در سورس فعلی پیدا نشد."}/></p>
          <p className="lesson-detail">هایلایت برای توضیح کد است، نه نمایش اجرای خط‌به‌خط.</p></>:
          <p role="status">در حال دریافت کد نقشه‌سازی…</p>}
        </section> : tab === "map" ? <>
          {selectable && <div className="lesson-target"><label>Column<input aria-label="Lesson target column" type="number" min={0} max={(snapshot?.occupancy.columns ?? 1)-1} value={target[0]} onChange={e=>setTarget([Math.max(0,Math.min((snapshot?.occupancy.columns ?? 1)-1,Math.trunc(Number(e.target.value)||0))),target[1]])}/></label>
            <label>Row<input aria-label="Lesson target row" type="number" min={0} max={(snapshot?.occupancy.rows ?? 1)-1} value={target[1]} onChange={e=>setTarget([target[0],Math.max(0,Math.min((snapshot?.occupancy.rows ?? 1)-1,Math.trunc(Number(e.target.value)||0)))])}/></label></div>}
          {snapshot && <MapView snapshot={snapshot} target={target} showTarget={!guided || lesson.id!=="occupancy-grid"} onTarget={cell => { if (selectable && !guided) setTarget(cell); }}/>}
          <p className="lesson-detail" lang="fa" dir="rtl"><PersianText text={guided && lesson.id==="occupancy-grid" ? "نقشه استنباط‌شده از سنسورها با موقعیت معلوم ربات" : "خاکستری: ناشناخته · سبز: آزاد · نارنجی: مانع · آبی و بنفش: وضعیت جست‌وجو · زرد: مسیر"}/></p>
          {snapshot && (guided && lesson.id==="astar" ? <AstarSearchEvidence snapshot={snapshot}/> : guided && lesson.id==="occupancy-grid" ? <OccupancyMapEvidence snapshot={snapshot}/> : guided && lesson.id==="dwa" ? <DwaDecisionEvidence snapshot={snapshot}/> : <div className="lesson-result" aria-label="Lesson telemetry">
            {lesson.id === "integrated-mission" ? <>Mission: {snapshot.battery_mission.phase} · Route: {snapshot.navigation.status} · Local: {snapshot.local_supervisor.mode}</> :
             lesson.id === "battery-mission" ? <>Mission: {snapshot.battery_mission.phase} · Consumed: {snapshot.metrics.energy_used_percent.toFixed(3)} pp · Charged: {snapshot.battery_mission.charged_percent.toFixed(2)} pp</> :
             lesson.id === "occupancy-grid" ? <>Scans: {snapshot.occupancy.scan_count} · Unknown: {snapshot.occupancy.counts.unknown} · Free: {snapshot.occupancy.counts.free} · Occupied: {snapshot.occupancy.counts.occupied}</> :
             lesson.id === "astar" ? <>Route: {snapshot.navigation.status} · Expanded: {snapshot.navigation.explored.length} · Cost: {snapshot.navigation.cost_m?.toFixed(2) ?? "—"} m</> :
             lesson.id === "systematic-coverage" ? <>Targets: {snapshot.coverage_mission.targets_selected} · Remaining at plan: {snapshot.coverage_mission.remaining_at_plan}</> :
             lesson.id === "dwa" ? <>Status: {snapshot.local_planner.status} · Candidates: {decision?.candidates.length ?? 0} · Rejected: {decision?.candidates.filter(c => c.score === null).length ?? 0}{winner && <> · v: {winner.linear.toFixed(2)} m/s · score: {winner.score?.toFixed(2)}</>}</> :
             <>v: {snapshot.robot.linear_velocity_mps.toFixed(2)} m/s · ω: {snapshot.robot.angular_velocity_rps.toFixed(2)} rad/s</>}
          </div>)}
        </> : tab === "math" ? <MathExplorer id={lesson.id} snapshot={snapshot} index={guided ? guidedFormula : formulaIndex} guided={guided} onSelect={setFormulaIndex} onSource={note => { setNoteIndex(note); setTab("source"); }} /> : <>
          <div className="lesson-notes" aria-label="Code explanation steps">{lesson.notes.map((item, i) => <button key={item.anchor} className="deck-button" aria-pressed={noteIndex === i} onClick={() => setNoteIndex(i)}>{i+1}. {item.title}</button>)}</div>
          <p className="lesson-detail" lang="fa" dir="rtl"><PersianText text={matched >= 0 ? note.detail : "این بخش از کد تغییر کرده یا هنوز دریافت نشده است؛ توضیح به خطی نامعتبر متصل نمی‌شود."}/></p>
          <p className="lesson-detail" lang="fa" dir="rtl"><PersianText text={"هایلایت برای توضیح کد است؛ نشانگر اجرای زنده خط به خط نیست."}/></p>
        </>}
        {guided && tab==="math" && <div className="lesson-detail guided-code-note technical-source-note" lang="fa" dir="rtl" aria-label="Related Python explanation">
          <div className="technical-source-heading"><strong>پیوند رابطه به کد</strong>{source && matched>=0 && <bdi dir="ltr" aria-label="Related source line">Ln {source.line_start+matched}</bdi>}</div>
          <p><PersianText text={matched>=0 ? note.detail : "خط مرتبط هنوز دریافت نشده یا تغییر کرده است؛ توضیح به خط نامعتبر متصل نمی‌شود."}/></p>
        </div>}
        <p className="lesson-limit" lang="fa" dir="rtl"><PersianText text={lesson.limitation}/></p>
      </section>
      <section className="lesson-world">
        {mappingSource ? (source&&<PythonEditor source={source} activeLine={mappingMatch} guided
          label="Actual occupancy mapping source"/>) : tab === "source" || (guided && tab === "math") ? <PythonEditor source={source} activeLine={matched} guided={guided} sourceFailed={sourceFailed} onRetry={()=>setSourceAttempt(n=>n+1)}/> : <div className="lesson-scene"><RoomScene snapshot={snapshot} telemetry="optional" fitOverview={guided&&lesson.id==="battery-mission"}/></div>}
        <div className="lesson-toolbar">
          <button className="deck-primary" disabled={!connected || busy} onClick={() => void command(snapshot?.running ? "pause" : "start")}>{snapshot?.running ? "Pause" : "Run"}</button>
          <button className="deck-button" disabled={!connected || busy} onClick={() => void command("single_step")}>Step</button>
          <button className="deck-button" disabled={!connected || busy} onClick={() => void command("reset")}>Reset</button>
          {selectable && <button className="deck-button" disabled={!connected || busy} onClick={() => void command(lesson.prepare)}>Plan selected goal</button>}
          <span className="lesson-tick">Tick <b>{snapshot?.tick ?? "—"}</b></span>
        </div>
        {(lesson.id === "battery-mission" || lesson.id === "integrated-mission") && snapshot && <section className="lesson-battery" aria-label="Battery mission status"><div className="battery-phase">{["returning","charging","cleaning"].map(phase => <span key={phase} aria-current={snapshot.battery_mission.phase === phase ? "step" : undefined}>{phase}</span>)}</div><div className="battery-readout"><strong>{snapshot.robot.battery_percent.toFixed(1)}%</strong><span>Battery · {snapshot.battery_mission.phase} · cycles: {snapshot.battery_mission.charge_cycles}</span></div><div className="battery-meter" role="progressbar" aria-label="Remaining battery" aria-valuenow={snapshot.robot.battery_percent} aria-valuemin={0} aria-valuemax={100}><i style={{width:snapshot.robot.battery_percent+"%"}} /></div><p>{snapshot.battery_mission.reason || "Estimated return reserve: "+(snapshot.battery_mission.return_estimate?.toFixed(2) ?? "—")+" pp"} · charged: {snapshot.battery_mission.charged_percent.toFixed(2)} pp</p></section>}
        {lesson.id === "integrated-mission" && snapshot && <section className="lesson-battery" aria-label="Integrated controller">
          <div className="battery-phase">{["tracking","dwa_recovery","blocked"].map(mode => <span key={mode} aria-current={snapshot.local_supervisor.mode === mode ? "step" : undefined}>{mode.replace("_"," ")}</span>)}</div>
          <p>Controller: {snapshot.local_supervisor.mode} · DWA recovery ticks: {snapshot.local_supervisor.recovery_ticks}</p>
          <p>Cart yields: {snapshot.dynamic_environment.cart_yields} · Robot guard events: {snapshot.dynamic_environment.robot_guard_events}</p>
          {winner && <p>Selected DWA: {winner.linear.toFixed(3)} m/s · {winner.angular.toFixed(3)} rad/s</p>}
          <p lang="fa" dir="rtl"><PersianText text={"مداخله محافظ فیزیکی و تصمیم مستقل کنترلر جداگانه اندازه‌گیری می‌شوند."}/></p>
        </section>}
        <div className="lesson-metrics">
          <div><small>Coverage</small><strong>{snapshot ? snapshot.metrics.coverage_percent.toFixed(1)+"%" : "—"}</strong></div>
          <div><small>Distance</small><strong>{snapshot ? snapshot.metrics.distance_travelled_m.toFixed(2)+" m" : "—"}</strong></div>
          <div><small>Guard events</small><strong>{snapshot?.metrics.blocked_motion_events ?? "—"}</strong></div>
        </div>
      </section>
    </div>
    {error && <p role="alert" className="deck-notice">{error}</p>}
    {!guided && <p className="lesson-detail" lang="fa" dir="rtl"><PersianText text={"هر آزمایش با Seed ثابت و وضعیت مستقل آغاز می‌شود؛ خروج از صفحه آزمایش را متوقف می‌کند."}/></p>}
  </main>;
}
