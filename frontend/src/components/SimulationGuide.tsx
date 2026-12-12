import PythonVisualState from "./PythonVisualState";
import {useCallback,useEffect,useState} from "react";
import {createSession,disposeSession,sendCommand} from "../api";
import type {SimulationSnapshot} from "../types";
import RoomScene from "./RoomScene";
import "./simulationGuide.css";

const keys=[
  ["robot","ربات","بدنه و جهت حرکت","#eef0e9"],
  ["dock","شارژر","نقطه بازگشت","#8dd9ca"],
  ["obstacle","موانع","دیوار و وسایل خانه","#819697"],
  ["ray","پرتو سنسور","فاصله اندازه‌گیری‌شده","#38bdf8"],
  ["route","مسیر برنامه‌ریزی‌شده","هدف حرکت؛ نه مسیر طی‌شده","#fff4b0"],
  ["clean","سطح نظافت‌شده","ردپای واقعی شبیه‌سازی","#39c6aa"]
] as const;

export default function SimulationGuide(){
  const [snapshot,setSnapshot]=useState<SimulationSnapshot|null>(null);
  const [error,setError]=useState(false);
  const [sampleRequest,setSampleRequest]=useState(0);
  const [roomReady,setRoomReady]=useState(false);
  const markRoomReady=useCallback(()=>setRoomReady(true),[]);
  useEffect(()=>{
    let cancelled=false;
    async function prepare(){
      let id:string|null=null;
      try{
        const created=await createSession(7,100,false,"apartment");
        id=created.session_id;
        if(cancelled)return;
        // A paused, authentic Python plan; no illustrative geometry or autonomous animation.
        const state=await sendCommand(id,"navigate_auto");
        if(!cancelled)setSnapshot(state);
      }catch{if(!cancelled)setError(true);}
      finally{if(id)await disposeSession(id).catch(()=>undefined);}
    }
    void prepare();
    return ()=>{cancelled=true;};
  },[sampleRequest]);
  const m=snapshot?.occupancy;
  return <main className="deck-stage simulation-guide-stage" lang="fa" dir="rtl" aria-label="Simulation guide">
    <h1>شبیه‌سازی را چگونه بخوانیم؟</h1>
    <div className="simulation-guide-layout">
      <section className="simulation-guide-legend" aria-label="Simulation legend">
        {keys.map(([id,title,meaning,color])=><div key={id} className="simulation-guide-key" data-key={id}><i style={{background:color}}/><div><strong>{title}</strong><span>{meaning}</span></div></div>)}
        <div className="simulation-guide-controls"><strong>کنترل دوربین</strong><span>کشیدن موس: چرخش · اسکرول: زوم</span></div>
        <div className="simulation-guide-controls"><strong>نقشه و معیارها</strong><span>پوشش = نسبت سلول‌های تمیز به قابل‌نظافت</span></div>
      </section>
      <section className="simulation-guide-visual" aria-label="Paused Python demonstration" data-tick={snapshot?.tick} data-route={snapshot?.navigation.status}>
        <div className="simulation-guide-room">{snapshot ? <RoomScene snapshot={snapshot} telemetry="optional" fitOverview showFirstFrameStatus onFirstFrameReady={markRoomReady}/> :
          <PythonVisualState subject="نمونهٔ شبیه‌سازی" failed={error} retry={()=>{setError(false);setSampleRequest(n=>n+1);}}/>}</div>
        <div className="simulation-guide-map-row">
          {m&&<svg viewBox={`0 0 ${m.columns} ${m.rows}`} role="img" aria-label="Actual inferred map" className="simulation-guide-map">
            {m.states.map((state,i)=><rect key={i} x={i%m.columns} y={Math.floor(i/m.columns)} width={1} height={1} fill={state==="free"?"#247b74":state==="occupied"?"#f5a65b":"#34434d"}/>)}
          </svg>}
          <div className="simulation-guide-measured">
            <strong>نقشه استنباط‌شده</strong>
            <span>سبز: آزاد · نارنجی: مانع · خاکستری: ناشناخته</span>
            <p aria-label="Guide measured coverage"><bdi>{snapshot?snapshot.metrics.coverage_percent.toFixed(1)+"%":"—"}</bdi> پوشش فعلی</p>
            <small aria-label="Coverage denominator"><bdi dir="ltr">{snapshot?`${snapshot.coverage.cleaned_cell_count} / ${snapshot.coverage.cleanable_cell_count}`:"—"}</bdi> سلول</small>
            <small>{!snapshot?"پوشش و مسیر هنوز اندازه‌گیری نشده‌اند.":snapshot.navigation.status==="found"?"مسیر برنامه‌ریزی‌شده؛ ربات هنوز حرکت نکرده است.":"نمونه ثابت؛ مسیر ممکن است در دسترس نباشد."}</small>
          </div>
        </div>
      </section>
    </div>
    {snapshot&&roomReady&&<p className="simulation-guide-note" role="status">نمونه ثابت از وضعیت واقعی موتور پایتون</p>}
  </main>;
}
