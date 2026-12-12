import PythonVisualState from "./PythonVisualState";
import PersianText from "./PersianText";
import { useCallback, useEffect, useRef, useState } from "react";
import RoomScene,{type ComparisonView} from "./RoomScene";
import { runBenchmark } from "../api";
import type { BenchmarkResult, SimulationSnapshot } from "../types";
import {battleDifferences,coverageAxis,replaySamples,hasBenchmarkEvidence,type BenchmarkOptions} from "./battleEvidence";
const BENCHMARK_DEADLINE_MS=45_000;

const names = ["Reactive baseline", "Integrated mission"] as const;
const labelsFa=["واکنشی","یکپارچه"] as const;
const colors = ["#e8b780", "#8dd9ca"] as const;

function CoverageChart({ result, index }: { result: BenchmarkResult; index: number }) {
  const shown = result.frames.slice(0, index + 1);
  const {upper,ticks}=coverageAxis(result.frames);
  const x = (t: number) => 64 + 388 * t / result.duration_s;
  const y = (p: number) => 144 - p / upper * 108;
  const current=shown.at(-1)!;
  return <svg className="battle-chart" viewBox="0 0 480 174" role="img" aria-label="Measured coverage over comparison time" data-axis-max={upper}>
    <title>Measured coverage over comparison time; shared zero-based scale</title>
    <desc>Reactive baseline uses a dashed line and square marker. Integrated mission uses a solid line and circle. Scale is 0 to {upper} percent for both runs.</desc>
    {ticks.map(p => <g key={p}><line x1="64" x2="452" y1={y(p)} y2={y(p)} stroke="#698186" strokeOpacity=".42"/><text x="56" y={y(p)+5} textAnchor="end" fill="#d2e0e6" fontSize="16">{Number(p.toFixed(2))}%</text></g>)}
    <line x1="64" x2="452" y1="144" y2="144" stroke="#a9c1c3"/>
    <g fontSize="16"><line x1="65" x2="86" y1="13" y2="13" stroke={colors[0]} strokeWidth="3" strokeDasharray="6 4"/><text x="91" y="18" fill={colors[0]}>Reactive</text>
      <line x1="221" x2="242" y1="13" y2="13" stroke={colors[1]} strokeWidth="3"/><text x="247" y="18" fill={colors[1]}>Integrated</text></g>
    {[0,1].map(i => <polyline key={i} data-coverage-series={i} points={shown.map(frame => x(frame.time_s)+","+y(frame.snapshots[i].metrics.coverage_percent)).join(" ")} fill="none" stroke={colors[i]} strokeWidth="3" strokeDasharray={i===0?"6 4":undefined}/>)}
    <line x1={x(current.time_s)} x2={x(current.time_s)} y1="36" y2="144" stroke="#d2e0e6" strokeDasharray="2 4" opacity=".5"/>
    <rect data-coverage-marker="0" x={x(current.time_s)-4} y={y(current.snapshots[0].metrics.coverage_percent)-4} width="8" height="8" fill={colors[0]}/>
    <circle data-coverage-marker="1" cx={x(current.time_s)} cy={y(current.snapshots[1].metrics.coverage_percent)} r="4" fill={colors[1]}/>
    <text x="64" y="167" fill="#d2e0e6" fontSize="16">0 s</text>
    <text x="452" y="167" textAnchor="end" fill="#d2e0e6" fontSize="16">{result.duration_s} s</text>
  </svg>;
}

function RunPanel({ snapshot, index, resultsOnly = false, guidedReplay = false,view,samples,onFallback }: { snapshot: SimulationSnapshot; index: 0 | 1; resultsOnly?: boolean; guidedReplay?: boolean;view:ComparisonView;samples:[number,number][];onFallback:()=>void }) {
  const m = snapshot.metrics;
  return <section className="battle-run" aria-label={names[index]}>
    <header><h2 style={{color:colors[index]}}>{names[index]}{resultsOnly&&<small className="battle-controller-fa" lang="fa" dir="rtl"> · {labelsFa[index]}</small>}</h2><span>{snapshot.running ? "Active" : "Stopped"}</span></header>
    {!resultsOnly && <div className="battle-scene"><RoomScene snapshot={snapshot} comparison={{view,color:colors[index],samples,onFallback}} showFirstFrameStatus={guidedReplay}/></div>}
    <div className="battle-coverage"><span>Coverage <bdi className="battle-cell-count" aria-label="Measured cleaned cells" dir="ltr">{snapshot.coverage.cleaned_cell_count} / {snapshot.coverage.cleanable_cell_count}</bdi></span><strong>{m.coverage_percent.toFixed(2)}%</strong></div>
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

export default function AlgorithmBattle({guidedStep,reducedMotion=false,labMode=false}:{guidedStep?:number;reducedMotion?:boolean;labMode?:boolean} = {}) {
  const [duration, setDuration] = useState(20);
  const [moving, setMoving] = useState(false);
  const [battery, setBattery] = useState(100);
  const [result, setResult] = useState<BenchmarkResult | null>(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [comparisonView,setComparisonView]=useState<ComparisonView>("orbit");
  const [comparisonFallback,setComparisonFallback]=useState(false);
  const pairedFallback=useCallback(()=>{setComparisonFallback(true);setComparisonView("plan");},[]);
  const selectComparisonView=(v:ComparisonView)=>{setComparisonFallback(false);setComparisonView(v);};
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<"timeout"|"unavailable"|"invalid"|null>(null);
  const request = useRef<AbortController | null>(null);
  const lastOptions=useRef<BenchmarkOptions|null>(null);
  useEffect(() => () => {request.current?.abort();request.current=null;}, []);
  useEffect(() => {
    if (!playing || !result) return;
    const lastFrame = result.frames.length - 1;
    if (index >= lastFrame) {setPlaying(false);return;}
    let active = true;
    const timer = window.setTimeout(() => {
      // A tick can already be queued when the presenter leaves the replay.
      if (active) setIndex(i => Math.min(i + 1, lastFrame));
    }, result.sample_interval_s*1000);
    return () => {active = false;window.clearTimeout(timer);};
  }, [playing, result, index]);
  async function run(options:BenchmarkOptions={duration_s:duration,moving_cart:moving,initial_battery_percent:battery}) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    lastOptions.current=options;
    setBusy(true);setError(null);setPlaying(false);setResult(null);setIndex(0);
    const deadline=window.setTimeout(()=>{
      if(request.current!==controller)return;
      request.current=null;controller.abort();setBusy(false);setError("timeout");
    },BENCHMARK_DEADLINE_MS);
    try {
      const next = await runBenchmark(options,controller.signal);
      if (request.current===controller&&!controller.signal.aborted){
        if(hasBenchmarkEvidence(next,options))setResult(next);
        else setError("invalid");
      }
    } catch {
      if(request.current===controller&&!controller.signal.aborted)setError("unavailable");
    } finally {
      window.clearTimeout(deadline);
      if(request.current===controller){request.current=null;setBusy(false);}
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
    else if(guidedStep===1){setIndex(reducedMotion?Math.floor((result.frames.length-1)/2):0);setPlaying(!reducedMotion);}
    else {setPlaying(false);setIndex(0);}
  },[guidedStep,result,reducedMotion]);
  const frame = result?.frames[index];
  const differences=frame?battleDifferences(frame.snapshots):null;
  const stillFrame=!!result&&guidedStep===1&&reducedMotion&&!playing&&index===Math.floor((result.frames.length-1)/2);
  return <main className={"deck-stage battle-stage"+(guidedStep===2?" guided-battle-results":"")+(labMode?" lab-comparison-stage":"")} aria-label="Algorithm Battle">
    <p className="deck-kicker">CONTROLLED EXPERIMENT / PYTHON</p>
    <h1 lang="en" dir="ltr">Algorithm <em>Battle.</em></h1>
    <p className="lesson-subtitle" lang="fa" dir="rtl"><PersianText text={"دو کنترلر، شرایط اولیه یکسان؛ مقایسه براساس داده واقعی."}/></p>
    <div className="battle-settings">
      <label>Scenario<select aria-label="Benchmark scenario" disabled={busy} value={moving?"moving":"static"} onChange={e=>setMoving(e.target.value==="moving")}><option value="static">Static room</option><option value="moving">Moving cart</option></select></label>
      <label>Time budget<select aria-label="Benchmark duration" disabled={busy} value={duration} onChange={e=>setDuration(Number(e.target.value))}>{[5,10,20,30].map(t=><option key={t} value={t}>{t} s</option>)}</select></label>
      <label>Initial battery<select aria-label="Benchmark battery" disabled={busy} value={battery} onChange={e=>setBattery(Number(e.target.value))}><option value={100}>100%</option><option value={19}>19%</option></select></label>
      <button className="deck-primary" disabled={busy} onClick={()=>void run()}>{busy?"Running Python…":"Run comparison"}</button>
    </div>
    <p className="lesson-detail" lang="fa" dir="rtl"><PersianText text={guidedStep===undefined?"نتایج ابتدا با گام زمانی ۰٫۱ ثانیه در Python محاسبه و سپس با نمونه‌های یک‌ثانیه‌ای بازپخش می‌شوند. این بازپخش است، نه اجرای زنده هم‌زمان دو موتور.":stillFrame?"نمای ثابت از میانهٔ بازپخش داده‌های واقعی Python.":"محاسبه با موتور Python؛ بازپخش نتیجه‌ها با ساعت مشترک."}/></p>
    {guidedStep!==undefined&&!result&&!error?<PythonVisualState subject="آزمایش مقایسهٔ دو کنترلر" failed={false} comparison/>:busy&&<p role="status">Computing measured trajectories in Python…</p>}
    {error&&<div className="battle-recovery" data-python-visual="failed" lang="fa" dir="rtl"><p role="alert">{error==="timeout"?"مهلت دریافت نتیجه پایتون تمام شد.":error==="invalid"?"داده مقایسه با شرایط درخواست سازگار نیست.":"محاسبه پایتون در دسترس نیست."} هنوز نتیجه‌ای برای مقایسه نداریم.</p><button className="deck-primary" type="button" aria-label="Retry benchmark" onClick={()=>{if(lastOptions.current)void run(lastOptions.current);}}>محاسبه دوباره همین آزمایش</button></div>}
    {result && frame && <>
      <p className="battle-protocol" aria-label="Benchmark protocol">Seed {result.seed} · {result.beam_count} beams · noise {result.noise_std_m} m · {result.scenario} · {result.initial_battery_percent}% initial · {result.duration_s} s budget</p>
      <div className="battle-grid"><RunPanel snapshot={frame.snapshots[0]} index={0} resultsOnly={guidedStep===2} guidedReplay={labMode||guidedStep!==undefined&&guidedStep!==2} view={comparisonView} samples={replaySamples(result.frames,index,0)} onFallback={pairedFallback}/><RunPanel snapshot={frame.snapshots[1]} index={1} resultsOnly={guidedStep===2} guidedReplay={labMode||guidedStep!==undefined&&guidedStep!==2} view={comparisonView} samples={replaySamples(result.frames,index,1)} onFallback={pairedFallback}/></div>
      <div className="battle-playback">
        {guidedStep!==2&&<><span className="battle-sample-key" lang="fa" dir="rtl">○ موقعیت ثبت‌شده هر ثانیه{comparisonFallback&&<span aria-label="Matched fallback notice"> · نمای مشترک 2D (WebGL)</span>}</span><div className="battle-shared-views" role="group" aria-label="Matched comparison view">{(["orbit","top","plan"] as const).map(v=><button type="button" className="deck-button" key={v} aria-pressed={comparisonView===v} onClick={()=>selectComparisonView(v)}>{v==="orbit"?"3D":v==="top"?"Top":"2D"}</button>)}</div></>}
        <button className="deck-button" onClick={()=>{if(index===result.frames.length-1)setIndex(0);setPlaying(!playing);}}>{playing?"Pause replay":"Play replay"}</button>
        <input type="range" dir="ltr" min="0" max={result.frames.length-1} step="1" value={index} aria-label="Comparison time" onChange={e=>{setPlaying(false);setIndex(Number(e.target.value));}}/>
        <output aria-label="Comparison clock">{frame.time_s} / {result.duration_s} s</output>
        <button className="deck-button" onClick={()=>{setPlaying(false);setIndex(result.frames.length-1);}}>Final results</button>
      </div>
      {(guidedStep===undefined||guidedStep===2) && <div className="battle-summary">
        <div><h2 lang="fa" dir="rtl">پوشش نظافت در طول زمان</h2><CoverageChart result={result} index={index}/></div>
        <div className="battle-difference-panel"><h2 lang="fa" dir="rtl">اختلاف عملکرد دو کنترلر</h2><div className="battle-coverage-difference"><span lang="fa">پوشش نظافت</span><strong className="battle-delta" aria-label="Coverage difference">{differences!.coverage.toFixed(2)} pp</strong></div><div className="battle-extra-differences" aria-label="Measured metric differences">
          <span>انرژی مصرفی <bdi dir="ltr" aria-label="Energy difference">{differences!.energy.toFixed(3)} pp</bdi></span>
          <span>مسافت <bdi dir="ltr" aria-label="Distance difference">{differences!.distance.toFixed(2)} m</bdi></span>
        </div><p lang="fa" dir="rtl" className="lesson-detail"><PersianText text={"یکپارچه منهای واکنشی؛ pp واحد درصد است. هیچ‌کدام امتیاز کلی برتری نیستند."}/></p></div>
      </div>}
    </>}
    <p className="lesson-limit" lang="fa" dir="rtl"><PersianText text={guidedStep===undefined?"این مقایسه محدود به یک اتاق و بودجه زمانی انتخاب‌شده است؛ وضعیت توقف حفظ می‌شود، مداخله محافظ شبیه‌ساز جداگانه ثبت می‌شود و حرکت مانع ممکن است به علت واکنش به هر ربات متفاوت شود. نتایج اثبات برتری عمومی نیستند.":"نتیجه محدود به همین اتاق و زمان آزمایش است؛ مداخله محافظ شبیه‌ساز معادل اجتناب مستقل نیست."}/></p>
  </main>;
}
