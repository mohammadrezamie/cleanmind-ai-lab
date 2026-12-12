import { useEffect, useRef, useState } from "react";
import "./routeTournament.css";
import routeRecording from "../routeComparisonRecording.json";

import {isRouteComparison,type Comparison,type Scenario,type SearchResult} from "../routeComparison";

const names={astar:"A*",dijkstra:"Dijkstra"} as const;
const colors={astar:"#7dd3fc",dijkstra:"#efbd7c"} as const;
const ROUTE_COMPARISON_DEADLINE_MS = 8_000;

function SearchGrid({data,result,index}:{data:Comparison;result:SearchResult;index:number}){
  const n=Math.min(index,result.expanded_count);
  const complete=index>=result.expanded_count;
  const color=colors[result.algorithm];
  return <section className="route-run" aria-label={names[result.algorithm]+" search"}>
    <header><h2 dir="ltr" style={{color}}>{names[result.algorithm]}</h2><bdi className="route-function" dir="ltr">{result.algorithm==="astar"?"f(n) = g(n) + h(n)":"f(n) = g(n)"}</bdi></header>
    <svg viewBox={`0 0 ${data.columns} ${data.rows}`} role="img" aria-label={names[result.algorithm]+" measured search grid"} style={{direction:"ltr"}}>
      <rect width={data.columns} height={data.rows} fill="#172337"/>
      {data.blocked.map(([x,y])=><rect key={x+":"+y} x={x} y={y} width={1} height={1} fill="#69768b"/>)}
      {result.explored.slice(0,n).map(([x,y])=><rect key={x+":"+y} x={x+.07} y={y+.07} width={.86} height={.86} rx={.08} fill={color} opacity={.49}/>)}
      {Array.from({length:data.columns-1},(_,i)=><path key={"x"+i} d={`M${i+1} 0V${data.rows}`} stroke="#a9bbd4" strokeOpacity=".2" strokeWidth=".035"/>)}
      {Array.from({length:data.rows-1},(_,i)=><path key={"y"+i} d={`M0 ${i+1}H${data.columns}`} stroke="#a9bbd4" strokeOpacity=".2" strokeWidth=".035"/>)}
      {complete&&result.path.length>0&&<polyline aria-label="Computed route" points={result.path.map(([x,y])=>`${x+.5},${y+.5}`).join(" ")} fill="none" stroke="#fff4b0" strokeWidth=".22" strokeLinecap="round" strokeLinejoin="round"/>}
      {[data.start,data.goal].map((cell,i)=><g key={i}><circle cx={cell[0]+.5} cy={cell[1]+.5} r={.37} fill={i?"#fff4b0":"#f6f3eb"} stroke="#101827" strokeWidth=".08"/><text x={cell[0]+.5} y={cell[1]+.63} fontSize=".43" fontWeight="bold" fill="#101827" textAnchor="middle">{i?"G":"S"}</text></g>)}
    </svg>
    <div className="route-readout"><div><span>گره‌های بررسی‌شده</span><strong aria-label="Expanded nodes">{n}</strong></div><div><span>هزینه مسیر (سلول)</span><strong aria-label="Route cost">{complete?result.cost??"—":"…"}</strong></div><div><span>نتیجه</span><strong className="route-outcome" aria-label="Route result">{complete?(result.status==="found"?"مسیر یافت شد":"مسیر وجود ندارد"):"جست‌وجو"}</strong></div></div>
  </section>;
}
export default function RouteTournament({guidedStep,immersive=false,reducedMotion=false}:{guidedStep?:number;immersive?:boolean;reducedMotion?:boolean}={}){
  const [manualScenario,setManualScenario]=useState<Scenario>("furnished");
  const scenario=guidedStep===3?"blocked":guidedStep===undefined?manualScenario:"furnished";
  const [data,setData]=useState<Comparison|null>(null);
  const [attempt,setAttempt]=useState(0);
  const [failure,setFailure]=useState<{scenario:Scenario;attempt:number;reason:"timeout"|"unavailable"}|null>(null);
  const [index,setIndex]=useState(0);
  const [playing,setPlaying]=useState(false);
  const [recording,setRecording]=useState<{attempt:number;data:Comparison}|null>(null);
  const statusRef=useRef<HTMLSpanElement>(null);
  const live=data?.scenario===scenario?data:null;
  const unavailable=failure?.scenario===scenario&&failure.attempt===attempt;
  const recorded=unavailable&&recording?.attempt===attempt&&recording.data.scenario===scenario?recording.data:null;
  const current=live??recorded;
  const max=current?Math.max(...current.results.map(r=>r.expanded_count)):0;
  function showRecording(){
    const snapshot:unknown=routeRecording.comparisons[scenario];
    if(unavailable&&isRouteComparison(snapshot,scenario))setRecording({attempt,data:snapshot});
  }
  useEffect(()=>{
    if(recorded)statusRef.current?.focus();
  },[recorded]);
  useEffect(()=>{
    const abort=new AbortController();
    setData(null);setFailure(null);setRecording(null);setPlaying(false);setIndex(0);
    const deadline=window.setTimeout(()=>{
      abort.abort();
      setFailure({scenario,attempt,reason:"timeout"});
    }, ROUTE_COMPARISON_DEADLINE_MS);
    void (async()=>{
      try{
        const response=await fetch("/api/route-comparison",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({scenario}),signal:abort.signal});
        if(!response.ok)throw Error("Python comparison failed");
        const result:unknown=await response.json();
        if(!isRouteComparison(result,scenario))throw Error("Unexpected route comparison");
        if(!abort.signal.aborted)setData(result);
      }catch{
        if(!abort.signal.aborted)setFailure({scenario,attempt,reason:"unavailable"});
      }finally{window.clearTimeout(deadline);}
    })();
    return ()=>{window.clearTimeout(deadline);abort.abort();};
  },[scenario,attempt]);
  useEffect(()=>{
    if(!current)return;
    if(recorded){setIndex(max);setPlaying(false);return;}
    if(guidedStep===undefined)return;
    const stillFrame=guidedStep===1&&reducedMotion;
    setIndex(guidedStep>=2?max:stillFrame?Math.floor(max/2):0);
    setPlaying(guidedStep===1&&!reducedMotion);
  },[guidedStep,current,max,recorded,reducedMotion]);
  useEffect(()=>{
    if(!playing||!current)return;
    if(index>=max){setPlaying(false);return;}
    let active=true;
    const timer=window.setTimeout(()=>{if(active)setIndex(i=>Math.min(max,i+3));},75);
    return ()=>{active=false;window.clearTimeout(timer);};
  },[playing,current,max,index]);
  const final=!!current&&index>=max;
  const sameCost=!!current&&current.results[0].cost!==null&&current.results[0].cost===current.results[1].cost;
  const fewer=!!current&&current.results[0].expanded_count<current.results[1].expanded_count;
  const stillFrame=guidedStep===1&&reducedMotion&&!playing&&index===Math.floor(max/2);
  return <main className="deck-stage route-stage" aria-label="Route planning tournament">
    <div className="route-heading"><div><p className="deck-kicker">MATCHED SEARCH / PYTHON</p><h1 lang="fa">رقابت مسیریابی</h1><p>محاسبه واقعی Python؛ شبکه و موانع یکسان، دو روش جست‌وجو</p></div><div className="route-engine-actions">
      <span ref={statusRef} tabIndex={recorded?-1:undefined}
        className={"route-engine"+(unavailable?" route-engine-unavailable":"")} role="status">
        {live?"PYTHON RESULTS READY":recorded?"نتیجهٔ ثبت‌شدهٔ پایتون · اجرای زنده نیست":unavailable?"نتایج پایتون در دسترس نیست":"COMPUTING…"}
      </span>
      {recorded&&<button type="button" aria-label="Retry route comparison" className="deck-button"
        onClick={()=>setAttempt(value=>value+1)}>محاسبهٔ زنده</button>}
    </div></div>
    {(guidedStep===undefined||immersive)&&<div className="route-controls">{guidedStep===undefined&&<select aria-label="Route scenario" value={scenario} onChange={e=>setManualScenario(e.target.value as Scenario)}><option value="furnished">موانع</option><option value="open">محیط باز</option><option value="blocked">مسیر مسدود</option></select>}<button aria-label="Toggle route replay" className="deck-primary" disabled={!current} onClick={()=>{if(index>=max)setIndex(0);setPlaying(!playing);}}>{playing?"توقف":"بازپخش"}</button><button aria-label="Show route results" className="deck-button" disabled={!current} onClick={()=>{setPlaying(false);setIndex(max);}}>نتایج</button></div>}
    {unavailable&&!recorded&&<div className="route-recovery">
      <p role="alert">{failure?.reason==="timeout"?"زمان دریافت نتیجهٔ پایتون تمام شد. هنوز نتیجه‌ای برای مقایسه نداریم.":"محاسبهٔ این سناریو انجام نشد. هنوز نتیجه‌ای برای مقایسه نداریم."}</p>
      <button type="button" aria-label="Retry route comparison" className="deck-primary" onClick={()=>setAttempt(value=>value+1)}>محاسبهٔ دوبارهٔ همین سناریو</button>
      <button type="button" aria-label="Show recorded comparison" className="deck-button" onClick={showRecording}>نمایش نتیجهٔ ثبت‌شده</button>
    </div>}
    {current&&<><div className="route-arenas">{current.results.map(result=><SearchGrid key={result.algorithm} data={current} result={result} index={index}/>)}</div>
    <div className="route-legend"><span>■ مانع</span><span>■ سلول بررسی‌شده</span><span>● شروع / مقصد</span><span>━ مسیر نهایی</span><bdi dir="ltr" aria-label="Shared expansion index">{index} / {max}</bdi></div>
    <p className="route-result" aria-label="Comparison conclusion">{final?(current.results[0].cost===null&&current.results[1].cost===null?"هر دو روش نبود مسیر را تشخیص دادند.":`هزینه مسیر: ${current.results[0].cost??"—"} در برابر ${current.results[1].cost??"—"}؛ اختلاف تعداد بررسی گره‌ها: ${current.results[1].expanded_count-current.results[0].expanded_count}.`):stillFrame?"نمای ثابت از میانهٔ بازپخش واقعی پایتون.":"ترتیب واقعی بررسی گره‌ها در دو جست‌وجوی پایتون."}{final&&sameCost&&fewer&&<span className="route-interpretation" aria-label="Measured search interpretation"> · هزینه برابر، A* گره‌های کمتری بررسی کرد.</span>}</p></>}
    <p className="route-limit">بازپخش ترتیب جست‌وجو، نه زمان اجرای پردازنده یا حرکت فیزیکی ربات. حرکت چهارجهته؛ سلول‌های مانع از پیش ممنوع‌اند.</p>
  </main>;
}
