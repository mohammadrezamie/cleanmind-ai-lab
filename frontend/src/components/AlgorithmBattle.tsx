import PersianText from "./PersianText";
import { useEffect, useRef, useState } from "react";
import RoomScene from "./RoomScene";
import { runBenchmark } from "../api";
import type { BenchmarkResult, SimulationSnapshot } from "../types";

const names = ["Reactive baseline", "Integrated mission"] as const;
const colors = ["#e8b780", "#8dd9ca"] as const;

function CoverageChart({ result, index }: { result: BenchmarkResult; index: number }) {
  const shown = result.frames.slice(0, index + 1);
  const x = (t: number) => 38 + 420 * t / result.duration_s;
  const y = (p: number) => 144 - p * 1.24;
  return <svg className="battle-chart" viewBox="0 0 480 174" role="img" aria-label="Measured coverage over comparison time">
    {[0,25,50,75,100].map(p => <g key={p}><line x1="38" x2="458" y1={y(p)} y2={y(p)} stroke="#698186" strokeOpacity=".3"/><text x="31" y={y(p)+4} textAnchor="end" fill="#a9c1c3" fontSize="11">{p}%</text></g>)}
    {[0,1].map(i => <polyline key={i} points={shown.map(frame => x(frame.time_s)+","+y(frame.snapshots[i].metrics.coverage_percent)).join(" ")} fill="none" stroke={colors[i]} strokeWidth="2.5"/>)}
    {[0,1].map(i => <circle key={i} cx={x(shown[index].time_s)} cy={y(shown[index].snapshots[i].metrics.coverage_percent)} r="3.5" fill={colors[i]}/>)}
    <text x="38" y="162" fill="#a9c1c3" fontSize="11">0 s</text>
    <text x="458" y="162" textAnchor="end" fill="#a9c1c3" fontSize="11">{result.duration_s} s</text>
  </svg>;
}

function RunPanel({ snapshot, index, frameTime, timeBudget, resultsOnly = false, guidedReplay = false }: {
  snapshot: SimulationSnapshot; index: 0 | 1; frameTime: number; timeBudget: number;
  resultsOnly?: boolean; guidedReplay?: boolean;
}) {
  const m = snapshot.metrics;
  // The replay clock can continue after Python stops a controller, or reach
  // its budget while the final recorded Python state is still running.
  const outcome = snapshot.running
    ? frameTime >= timeBudget ? "Time budget reached" : "Active in replay"
    : snapshot.battery_mission.phase === "complete" ? "Known region complete"
      : m.elapsed_time_s + 0.001 < frameTime ? "Stopped early" : "Stopped";
  return <section className="battle-run" aria-label={names[index]}>
    <header><h2 style={{color:colors[index]}}>{names[index]}</h2><span role="note" aria-label="Controller outcome">{outcome}</span></header>
    {!resultsOnly && <div className="battle-scene"><RoomScene snapshot={snapshot}/></div>}
    <div className="battle-coverage"><span>Coverage</span><strong>{m.coverage_percent.toFixed(2)}%</strong></div>
    <div className="battle-track"><i style={{width:m.coverage_percent+"%",background:colors[index]}}/></div>
    <dl className="battle-metrics">
      <div><dt>Distance</dt><dd>{m.distance_travelled_m.toFixed(2)} m</dd></div>
      <div><dt>Energy used</dt><dd>{m.energy_used_percent.toFixed(3)} pp</dd></div>
      <div><dt>Active time</dt><dd>{m.elapsed_time_s.toFixed(1)} s</dd></div>
      <div><dt>Battery</dt><dd>{snapshot.robot.battery_percent.toFixed(1)}%</dd></div>
      <div><dt>Motion guards</dt><dd>{m.blocked_motion_events}</dd></div>
      {!guidedReplay && <><div><dt>Cart yields</dt><dd>{snapshot.dynamic_environment.cart_yields}</dd></div>
      <div><dt>Charge cycles</dt><dd>{snapshot.battery_mission.charge_cycles}</dd></div>
      <div><dt>Recovery ticks</dt><dd>{snapshot.local_supervisor.recovery_ticks}</dd></div></>}
    </dl>
    <p className="lesson-detail">{index === 0 ? "Reactive controller" : snapshot.battery_mission.phase+" · "+snapshot.local_supervisor.mode}{snapshot.battery_mission.reason && " · "+snapshot.battery_mission.reason}</p>
  </section>;
}

const BENCHMARK_DEADLINE_MS = 15_000;
const benchmarkTimeout = "Python benchmark timed out";

export default function AlgorithmBattle({guidedStep}:{guidedStep?:number} = {}) {
  const [duration, setDuration] = useState(20);
  const [moving, setMoving] = useState(false);
  const [battery, setBattery] = useState(100);
  const [result, setResult] = useState<BenchmarkResult | null>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const request = useRef<AbortController | null>(null);
  useEffect(() => () => {
    const abandoned = request.current;
    request.current = null;
    abandoned?.abort();
  }, []);
  useEffect(() => {
    if (!playing || !result) return;
    if (index >= result.frames.length - 1) {setPlaying(false);return;}
    const lastFrame = result.frames.length - 1;
    const timer = window.setTimeout(() => setIndex(i => Math.min(i + 1, lastFrame)), result.sample_interval_s*1000);
    return () => window.clearTimeout(timer);
  }, [playing, result, index]);
  async function run() {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setBusy(true);setError("");setPlaying(false);
    const deadline = window.setTimeout(() => {
      if (request.current !== controller) return;
      request.current = null;
      controller.abort();
      setBusy(false);
      setError(benchmarkTimeout);
    }, BENCHMARK_DEADLINE_MS);
    try {
      const next = await runBenchmark({duration_s:duration,moving_cart:moving,initial_battery_percent:battery},controller.signal);
      if (!controller.signal.aborted) {
        setPlaying(false);
        setIndex(0);
        setResult(next);
      }
    } catch (reason) {
      if (!controller.signal.aborted) setError(reason instanceof Error ? reason.message : "Benchmark failed");
    } finally {
      window.clearTimeout(deadline);
      if (request.current === controller) {
        request.current = null;
        if (!controller.signal.aborted) setBusy(false);
      }
    }
  }
  const started = useRef(false);
  useEffect(()=>{
    if(guidedStep===undefined || started.current)return;
    started.current=true;
    void run();
  },[guidedStep]);
  useEffect(()=>{
    if(guidedStep===undefined || !result)return;
    if(guidedStep===2){setPlaying(false);setIndex(result.frames.length-1);}
    else if(guidedStep===1){setIndex(0);setPlaying(true);}
    else {setPlaying(false);setIndex(0);}
  },[guidedStep,result]);
  const frame = result?.frames[index];
  return <main className={"deck-stage battle-stage"+(guidedStep===2?" guided-battle-results":"")} aria-label="Algorithm Battle">
    <p className="deck-kicker">CONTROLLED EXPERIMENT / PYTHON</p>
    <h1 lang="en" dir="ltr">Algorithm <em>Battle.</em></h1>
    <p className="lesson-subtitle" lang="fa" dir="rtl"><PersianText text={"دو کنترلر، شرایط اولیه یکسان؛ مقایسه براساس داده واقعی."}/></p>
    <div className="battle-settings">
      <label>Scenario<select aria-label="Benchmark scenario" disabled={busy} value={moving?"moving":"static"} onChange={e=>setMoving(e.target.value==="moving")}><option value="static">Static room</option><option value="moving">Moving cart</option></select></label>
      <label>Time budget<select aria-label="Benchmark duration" disabled={busy} value={duration} onChange={e=>setDuration(Number(e.target.value))}>{[5,10,20,30].map(t=><option key={t} value={t}>{t} s</option>)}</select></label>
      <label>Initial battery<select aria-label="Benchmark battery" disabled={busy} value={battery} onChange={e=>setBattery(Number(e.target.value))}><option value={100}>100%</option><option value={19}>19%</option></select></label>
      <button className="deck-primary" disabled={busy} onClick={()=>void run()}>{busy?"Running Python…":"Run comparison"}</button>
    </div>
    <p className="lesson-detail" lang="fa" dir="rtl"><PersianText text={guidedStep===undefined?"نتایج ابتدا با گام زمانی ۰٫۱ ثانیه در Python محاسبه و سپس با نمونه‌های یک‌ثانیه‌ای بازپخش می‌شوند. این بازپخش است، نه اجرای زنده هم‌زمان دو موتور.":"بازپخش داده‌های واقعی Python با زمان مشترک."}/></p>
    {busy && <p role="status" lang="fa" dir="rtl">در حال اجرای مقایسه…{result && " نتیجهٔ اجرای قبلی نمایش داده می‌شود."}</p>}
    {error && <>
      <p role="alert" lang="fa" dir="rtl">
        {guidedStep === undefined ? <bdi lang="en" dir="ltr">{error}.</bdi>
          : error === benchmarkTimeout ? "زمان دریافت نتیجهٔ مقایسه تمام شد." : "مقایسه انجام نشد."}
        {result && " نتیجهٔ اجرای قبلی نمایش داده می‌شود."}
      </p>
      {guidedStep !== undefined && !result && <button type="button" className="deck-primary"
        lang="fa" dir="rtl" onClick={() => void run()}>تلاش دوباره</button>}
    </>}
    {result && frame && <>
      <p className="battle-protocol" aria-label="Benchmark protocol">Seed {result.seed} · {result.beam_count} beams · noise {result.noise_std_m} m · {result.scenario} · {result.initial_battery_percent}% initial · {result.duration_s} s budget</p>
      <div className="battle-grid"><RunPanel snapshot={frame.snapshots[0]} index={0} frameTime={frame.time_s} timeBudget={result.duration_s} resultsOnly={guidedStep===2} guidedReplay={guidedStep!==undefined&&guidedStep!==2}/><RunPanel snapshot={frame.snapshots[1]} index={1} frameTime={frame.time_s} timeBudget={result.duration_s} resultsOnly={guidedStep===2} guidedReplay={guidedStep!==undefined&&guidedStep!==2}/></div>
      <div className="battle-playback">
        <button className="deck-button" onClick={()=>{if(index===result.frames.length-1)setIndex(0);setPlaying(!playing);}}>{playing?"Pause replay":"Play replay"}</button>
        <input type="range" dir="ltr" min="0" max={result.frames.length-1} step="1" value={index} aria-label="Comparison time" onChange={e=>{setPlaying(false);setIndex(Number(e.target.value));}}/>
        <output aria-label="Comparison clock">{frame.time_s} / {result.duration_s} s</output>
        <button className="deck-button" onClick={()=>{setPlaying(false);setIndex(result.frames.length-1);}}>Final results</button>
      </div>
      {(guidedStep===undefined||guidedStep===2) && <div className="battle-summary">
        <div><h2>Coverage over time</h2><CoverageChart result={result} index={index}/></div>
        <div><h2>Coverage difference</h2><strong className="battle-delta" aria-label="Coverage difference">{(frame.snapshots[1].metrics.coverage_percent-frame.snapshots[0].metrics.coverage_percent).toFixed(2)} pp</strong><p lang="fa" dir="rtl" className="lesson-detail"><PersianText text={"اختلاف درصد پوشش کنترلر یکپارچه منهای کنترلر واکنشی. نتیجه ممکن است مثبت یا منفی باشد."}/></p></div>
      </div>}
    </>}
    <p className="lesson-limit" lang="fa" dir="rtl"><PersianText text={guidedStep===undefined?"نتیجه محدود به همین اتاق و زمان آزمایش است؛ پایان زمان به معنی پایان نظافت یا برتری عمومی نیست. توقف و مداخلهٔ محافظ جداگانه ثبت می‌شوند؛ مانع ممکن است به هر ربات واکنش متفاوتی نشان دهد.":"نتیجه محدود به همین اتاق و زمان است؛ پایان زمان، پایان نظافت نیست. مداخلهٔ محافظ معادل اجتناب مستقل نیست."}/></p>
  </main>;
}
