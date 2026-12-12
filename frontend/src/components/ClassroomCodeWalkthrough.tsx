import {useEffect,useState} from "react";
import {fetchAlgorithmSource} from "../api";
import type {AlgorithmSource} from "../types";
import PersianText from "./PersianText";
import PythonEditor from "./PythonEditor";
import "./classroomCodeWalkthrough.css";

// A selected teaching sequence, not a debugger or a second implementation.
// Every excerpt is a contiguous range of the actual local Python source.
export const classroomCodeSteps=[
 {id:"occupancy-grid",anchor:"self._odds[cell] = max(-4.0",title:"نقشه‌سازی · فضای آزاد",formula:"L′ = max(−4, L − 0.7)",detail:"پرتو از سلول عبور کرده؛ شواهد آزاد بودن بیشتر می‌شود. کاهش امتیاز تا منفی ۴ محدود است.",meaning:"L: لگاریتم نسبت شانس اشغال؛ مقدار اولیه صفر."},
 {id:"occupancy-grid",anchor:"self._odds[cell] = min(4.0",title:"نقشه‌سازی · برخورد",formula:"L′ = min(4, L + 1.4)",detail:"اگر پرتو با مانع برخورد کند، امتیاز اشغال سلول انتهایی افزایش می‌یابد. سقف امتیاز مثبت ۴ است.",meaning:"برخورد در یک اسکن بر شاهد فضای آزاد اولویت دارد."},
 {id:"systematic-coverage",anchor:"remaining = reachable - swept",title:"پوشش نظافت · هدف بعدی",formula:"U = R ∖ S",detail:"سلول‌های پیموده‌شده از مجموعه قابل‌دسترسی حذف می‌شوند؛ هدف بعدی از باقی‌مانده انتخاب می‌شود.",meaning:"R: سلول‌های قابل‌دسترسی؛ S: ردپای نظافت در حافظه."},
 {id:"astar",anchor:"new_cost = current_cost + step_cost",title:"مسیریابی A* · هزینه مسیر",formula:"g(n′) = g(n) + c(n,n′)",detail:"هزینه رسیدن به همسایه از هزینه مسیر فعلی و هزینه یک گام به دست می‌آید.",meaning:"g: هزینه طی‌شده؛ c: هزینه یال؛ واحد در شبکه، سلول است."},
 {id:"astar",anchor:"heapq.heappush(queue, (new_cost + heuristic(neighbour)",title:"مسیریابی A* · اولویت",formula:"f(n) = g(n) + h(n)",detail:"صف اولویت، هزینه طی‌شده را با تخمین فاصله تا مقصد ترکیب می‌کند تا جست‌وجو هدایت شود.",meaning:"h: تخمین فاصله؛ در حرکت چهارجهته از فاصله منهتن استفاده می‌شود."},
 {id:"dwa",anchor:"reserve = linear ** 2",title:"کنترل محلی DWA · حاشیه توقف",formula:"B(v) = v²/(2aᵥ) + 0.1v + 0.03",detail:"برای هر سرعت، فضای لازم برای توقف و حاشیه ایمنی تخمین زده می‌شود؛ مسیر فاقد فاصله کافی پذیرفته نمی‌شود.",meaning:"v: متر بر ثانیه؛ aᵥ: متر بر مجذور ثانیه؛ B: متر."},
 {id:"dwa",anchor:"if score is not None and score > best:",title:"کنترل محلی DWA · انتخاب فرمان",formula:"u* = argmax J(u), u ∈ A",detail:"از میان گزینه‌های معتبر، فرمانی با امتیاز بیشتر جایگزین انتخاب قبلی می‌شود؛ گزینه نامعتبر حذف می‌شود.",meaning:"u: سرعت خطی و زاویه‌ای؛ A: مجموعه فرمان‌های مجاز؛ J: امتیاز."},
 {id:"battery-mission",anchor:"if battery < return_estimate:",title:"مدیریت انرژی · بازگشت",formula:"B ≥ E_return",detail:"در باتری کم، اگر انرژی باقی‌مانده برای مسیر بازگشت کافی نباشد، بازگشت آغاز نمی‌شود.",meaning:"آستانه ۲۰٪؛ وجود مسیر معلوم و ذخیره کافی ضروری است."}
] as const;
export const classroomCodeStepCount=classroomCodeSteps.length;
export default function ClassroomCodeWalkthrough({index}:{index:number}){
 const entry=classroomCodeSteps[index];
 const [source,setSource]=useState<AlgorithmSource|null>(null);
 const [failed,setFailed]=useState(false);
 const [attempt,setAttempt]=useState(0);
 useEffect(()=>{
  const controller=new AbortController();
  setSource(null);setFailed(false);
  fetchAlgorithmSource(entry.id,controller.signal).then(result=>{
   if(controller.signal.aborted)return;
   if(result.id!==entry.id||result.language!=="python"||typeof result.code!=="string"||!result.code.trim()||typeof result.path!=="string"||!Number.isInteger(result.line_start)||result.line_start<1)throw Error("Invalid source");
   setSource(result);
  }).catch(()=>{if(!controller.signal.aborted)setFailed(true);});
  return()=>controller.abort();
 },[entry.id,attempt]);
 const current=source?.id===entry.id?source:null;
 const lines=current?.code.trimEnd().split("\n")??[];
 const matches=lines.flatMap((line,i)=>line.includes(entry.anchor)?[i]:[]);
 const matched=matches.length===1?matches[0]:-1;
 const start=Math.max(0,matched-2),end=Math.min(lines.length,matched+4);
 const excerpt=current&&matched>=0?{...current,code:lines.slice(start,end).join("\n"),line_start:current.line_start+start,line_end:current.line_start+end-1}:null;
 return <main className="deck-stage classroom-code-stage" lang="fa" dir="rtl" aria-label="Algorithm code walkthrough" data-code-step={index+1} data-algorithm={entry.id}>
  <header className="classroom-code-heading"><div><p className="deck-kicker">PYTHON / SELECTED SOURCE</p><h1>{entry.title}</h1></div><bdi dir="ltr" aria-label="Code walkthrough progress">{index+1} / {classroomCodeStepCount}</bdi></header>
  <div className="classroom-code-layout">
   <section className="classroom-code-explanation">
    <h2>این خط چه می‌کند؟</h2>
    <p aria-label="Code line explanation"><PersianText text={entry.detail}/></p>
    <div className="classroom-code-relation"><span>رابطه یا شرط کلیدی</span><bdi dir="ltr" aria-label="Code teaching formula">{entry.formula}</bdi></div>
    <p className="classroom-code-meaning"><PersianText text={entry.meaning}/></p>
   </section>
   <section className="classroom-code-source" aria-label="Selected Python source">
    {excerpt?<><div className="classroom-code-line"><span>خط انتخاب‌شده از کد واقعی</span><bdi dir="ltr" aria-label="Selected source line">Ln {current!.line_start+matched}</bdi></div><PythonEditor source={excerpt} activeLine={matched-start} label="Actual classroom Python excerpt" guided/></>:<div className="classroom-code-unavailable">
     <p role={failed||current?"alert":"status"}>{failed?"کد از موتور محلی دریافت نشد.":current?"خط یکتای مورد انتظار در کد پیدا نشد؛ هایلایت نمایش داده نمی‌شود.":"در حال دریافت کد واقعی از موتور محلی…"}</p>
     {(failed||current)&&<button className="deck-button" onClick={()=>setAttempt(n=>n+1)}>دریافت دوباره کد</button>}
    </div>}
   </section>
  </div>
  <p className="classroom-code-boundary">هایلایت آموزشی است، نه اجرای خط‌به‌خط؛ کد کامل در بخش مطالعه و آزمایشگاه موجود است.</p>
 </main>
}
