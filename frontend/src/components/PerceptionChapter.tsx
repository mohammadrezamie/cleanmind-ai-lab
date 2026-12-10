import PythonVisualState from "./PythonVisualState";
import PersianText from "./PersianText";
import { useEffect, useState } from "react";
import RoomScene from "./RoomScene";
import PythonEditor from "./PythonEditor";
import { fetchAlgorithmSource, fetchPerception } from "../api";
import type { AlgorithmSource, PerceptionResult } from "../types";

const sensorSteps = [
  {anchor:"relative_angle = 2.0 * math.pi * beam_index / self.config.beam_count",label:"زاویه",detail:"زاویهٔ نسبی هر پرتو از شمارهٔ آن و تعداد پرتوها محاسبه می‌شود."},
  {anchor:"distance, hit = raycast_distance(",label:"فاصله",detail:"پرتو در هندسهٔ محیط دنبال می‌شود تا فاصله و وضعیت برخورد به دست آید."},
  {anchor:"distance += rng.gauss(0.0, self.config.noise_std_m)",label:"نویز",detail:"در صورت فعال بودن نویز، خطای گاوسی با مولد تصادفی دارای بذر ثابت اضافه می‌شود."},
  {anchor:"distance = min(self.config.max_range_m, max(0.0, distance))",label:"محدوده",detail:"فاصلهٔ نهایی بین صفر و حداکثر برد سنسور محدود می‌شود."},
] as const;

export default function PerceptionChapter({guidedStep}:{guidedStep?:number} = {}){
  const [beams,setBeams]=useState(180);
  const [noise,setNoise]=useState(0);
  const [steps,setSteps]=useState(0);
  const [selected,setSelected]=useState(0);
  const [result,setResult]=useState<PerceptionResult|null>(null);
  const [error,setError]=useState("");
  const [readingRequest,setReadingRequest]=useState(0);
  const [source,setSource]=useState<AlgorithmSource|null>(null);
  const [sourceStatus,setSourceStatus]=useState<"loading"|"ready"|"unavailable">("loading");
  const [sourceRequest,setSourceRequest]=useState(0);
  const [manualCode,setManualCode]=useState(false);
  const [guidedCode,setGuidedCode]=useState<{step:number;visible:boolean}|null>(null);
  const [sourceStep,setSourceStep]=useState(0);
  const showCode=guidedStep===undefined?manualCode:
    guidedCode&&guidedCode.step===guidedStep?guidedCode.visible:guidedStep===2;
  function toggleCode(){
    if(guidedStep===undefined)setManualCode(visible=>!visible);
    else setGuidedCode({step:guidedStep,visible:!showCode});
  }
  useEffect(()=>{
    setGuidedCode(null);setSourceStep(0);
    if(guidedStep===undefined)return;
    setNoise(guidedStep===0?0:0.05);setSelected(0);setSteps(0);
  },[guidedStep]);
  useEffect(()=>{
    const controller=new AbortController();
    setResult(null);setError("");
    fetchPerception({beam_count:beams,noise_std_m:noise,steps},controller.signal).then(data=>{
      if(!controller.signal.aborted)setResult(data);
    }).catch(reason=>{if(!controller.signal.aborted)setError(String(reason));});
    return ()=>controller.abort();
  },[beams,noise,steps,readingRequest]);
  useEffect(()=>{
    const controller=new AbortController();
    fetchAlgorithmSource("range-sensor",controller.signal).then(data=>{
      if(controller.signal.aborted)return;
      if(data?.id!=="range-sensor"||data.language!=="python"||typeof data.path!=="string"||!data.path.endsWith(".py")
        ||typeof data.code!=="string"||!data.code.trim()||!Number.isSafeInteger(data.line_start)||data.line_start<1
        ||!Number.isSafeInteger(data.line_end)||data.line_end<data.line_start)throw new Error("Invalid sensor source");
      setSource(data);setSourceStatus("ready");
    }).catch(()=>{if(!controller.signal.aborted)setSourceStatus("unavailable");});
    return ()=>controller.abort();
  },[sourceRequest]);
  function retrySource(){
    if(sourceStatus!=="unavailable")return;
    setSourceStatus("loading");setSourceRequest(n=>n+1);
  }
  const retryReading=()=>{setError("");setReadingRequest(n=>n+1);};
  const snapshot=result?.snapshot;
  const reading=snapshot?.sensors.range[selected];
  const sourceNote=sensorSteps[sourceStep];
  const sourceLine=source?.code.split("\n").findIndex(line=>line.trim()===sourceNote.anchor)??-1;
  return <main className={"deck-stage perception-stage"+(guidedStep!==undefined&&showCode?" guided-perception-source":"")} aria-label="Perception experiment">
    <p className="deck-kicker">LIVE PYTHON / SENSOR MODEL</p><h1 lang="en" dir="ltr">How does a robot <em>see?</em></h1>
    <p className="lesson-subtitle" lang="fa" dir="rtl"><PersianText text={"ربات با اندازه‌گیری فاصله در جهت‌های مختلف، اطلاعات محیط را دریافت می‌کند."}/></p>
    <div className="perception-layout">
      <section className="perception-inspector">
        <div className="battle-settings">
          <label>Beam count<select aria-label="Sensor beam count" value={beams} onChange={e=>{setBeams(Number(e.target.value));setSelected(0);setSteps(0);}}>{[24,90,180].map(n=><option key={n}>{n}</option>)}</select></label>
          <label>Noise σ (m)<select aria-label="Sensor noise" value={noise} onChange={e=>{setNoise(Number(e.target.value));setSteps(0);}}>{[0,0.02,0.05,0.1].map(n=><option key={n} value={n}>{n.toFixed(2)}</option>)}</select></label>
        </div>
        <label className="perception-slider">Selected beam <input type="range" dir="ltr" min={0} max={beams-1} value={selected} onChange={e=>setSelected(Number(e.target.value))} aria-label="Selected sensor beam"/></label>
        {reading&&result?<div className="perception-readout" aria-label="Measured range reading">
          <strong>{reading.distance_m.toFixed(3)} m</strong><span>Beam {selected} · {(reading.angle_rad*180/Math.PI).toFixed(1)}° · hit: {String(reading.hit)} · valid: {String(reading.valid)}</span>
          <small>{result.beam_count} beams · σ = {result.noise_std_m.toFixed(2)} m · range ≤ {result.max_range_m} m · seed {result.seed}</small>
        </div>:guidedStep===undefined?<p role="status">{error?"Unavailable":"Computing Python readings…"}</p>:
          showCode&&<div lang="fa" dir="rtl">{error ? <>
            <p role="alert">اندازه‌گیری سنسور در دسترس نیست.</p>
            <button type="button" className="deck-button" onClick={retryReading}>تلاش دوبارهٔ اندازه‌گیری</button>
          </> : <p role="status">در حال آماده‌سازی اندازه‌گیری در <bdi dir="ltr">Python</bdi>…</p>}</div>}
        <div className="math-formula" dir="ltr">αᵢ = 2πi/N{"\n"}dᵢ = clip(d_true + ε, 0, d_max){"\n"}ε ~ N(0, σ²)</div>
        <p className="lesson-detail" lang="fa" dir="rtl"><PersianText text={guidedStep===undefined?"زاویه نسبی پرتو با شماره آن و تعداد پرتوها مشخص می‌شود. در مدل Python نویز Gaussian با Seed ثابت به فاصله اضافه و نتیجه به بازه سنسور محدود می‌شود. تغییر تنظیمات، آزمایش را از موقعیت اولیه تکرار می‌کند.":"زاویه از شماره پرتو به دست می‌آید؛ نویز Gaussian با Seed ثابت به فاصله افزوده می‌شود."}/></p>
        <button type="button" className="deck-button" onClick={toggleCode} aria-expanded={showCode}>{showCode?"Hide Python source":"Show Python source"}</button>
        {showCode&&sourceStatus==="ready"&&<section className="sensor-source-guide" lang="fa" dir="rtl" aria-label="توضیح کد سنسور">
          <div className="sensor-source-steps" role="group" aria-label="گام‌های کد سنسور">{sensorSteps.map((step,i)=><button type="button" key={step.anchor} className="deck-button" aria-pressed={i===sourceStep} onClick={()=>setSourceStep(i)}>{step.label}</button>)}</div>
          <p className="lesson-detail">{sourceLine>=0?sourceNote.detail:"خط مربوط در سورس فعلی پیدا نشد."}</p>
          <p className="sensor-source-note">هایلایت آموزشی است، نه اجرای خط‌به‌خط.</p>
        </section>}
        <p className="lesson-limit" lang="fa" dir="rtl"><PersianText text={guidedStep===undefined?"این سنسور دوبعدی ایده‌آل است، نه مدل کامل LiDAR تجاری؛ [[hit=false]] لزوماً به معنی رسیدن به حداکثر برد نیست، زیرا مرز اتاق نیز می‌تواند پرتو را محدود کند.":"مدل دوبعدی ساده‌شده؛ [[hit=false]] ممکن است نشان‌دهنده مرز اتاق باشد."}/></p>
      </section>
      <section>
        {showCode ? (sourceStatus==="ready" ?
          <PythonEditor source={source} activeLine={sourceLine} label="Actual range sensor source" guided={guidedStep!==undefined}/> :
          <section aria-label="دریافت کد سنسور" className="sensor-source-status" lang="fa" dir="rtl">
            {sourceStatus==="unavailable"?<>
              <p role="alert">کد سنسور در دسترس نیست. اندازه‌گیری فعلی هنوز نمایش داده می‌شود.</p>
              <button type="button" className="deck-button" onClick={retrySource}>دریافت دوبارهٔ کد Python</button>
            </>:<p role="status">در حال دریافت کد سنسور از برنامهٔ محلی…</p>}
          </section>) : <div className="lesson-scene"><RoomScene snapshot={snapshot??null} selectedBeam={selected}
          telemetry="optional" showFirstFrameStatus={guidedStep!==undefined} pendingVisual={guidedStep===undefined?undefined:
            <PythonVisualState subject="اندازه‌گیری سنسور" failed={!!error} retry={retryReading}/>}/></div>}
        <p className="lesson-detail" lang="fa" dir="rtl"><PersianText text={guidedStep===undefined?"نمای سه‌بعدی محیط واقعی شبیه‌ساز است؛ پرتو زرد، اندازه‌گیری انتخاب‌شده است. سایر پرتوها برای خوانایی نمونه‌برداری نمایشی شده‌اند.":showCode?(sourceStatus==="ready"?"سورس واقعی سنسور در Python.":"اندازه‌گیری و دریافت کد از هم جدا هستند."):"پرتو زرد: اندازه‌گیری انتخاب‌شده؛ سایر پرتوها به‌صورت نمونه نمایش داده می‌شوند."}/></p>
        <div className="lesson-toolbar"><button className="deck-button" disabled={!result||steps>=30} onClick={()=>setSteps(n=>n+1)}>Step</button><button className="deck-button" onClick={()=>{setSteps(0);setSelected(0);}}>Reset</button><span aria-label="Perception tick">Tick {snapshot?.tick??"—"}</span></div>
      </section>
    </div>
    {error&&guidedStep===undefined&&<p role="alert">{error}</p>}
  </main>;
}
