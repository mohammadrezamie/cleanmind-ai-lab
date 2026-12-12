import {useEffect,useState} from "react";
import {fetchAlgorithmSource} from "../api";
import type {AlgorithmSource} from "../types";
import PersianText from "./PersianText";
import PythonEditor from "./PythonEditor";
import "./classroomCodeWalkthrough.css";

// A selected teaching sequence, not a debugger or a second implementation.
// Every highlighted block is a contiguous range of the actual local Python source.
export const classroomCodeSteps=[
 {id:"occupancy-grid",first:"for cell in free - occupied:",last:"self._odds[cell] = max(-4.0",tail:0,title:"نقشه‌سازی · فضای آزاد",formula:"L′ = max(−4, L − 0.7)",detail:"در هر اسکن، سلول‌های آزادِ بدون شاهد مانع انتخاب می‌شوند؛ امتیاز اشغال ۰٫۷ کم می‌شود و از منفی ۴ پایین‌تر نمی‌رود.",meaning:"L: لگاریتم نسبت شانس اشغال؛ مقدار اولیه صفر."},
 {id:"occupancy-grid",first:"for cell in occupied:",last:"self.scan_count += 1",tail:0,title:"نقشه‌سازی · برخورد",formula:"L′ = min(4, L + 1.4)",detail:"شواهد برخورد، امتیاز اشغال را ۱٫۴ افزایش می‌دهد و سقف ۴ را رعایت می‌کند؛ شمار اسکن نیز یک واحد زیاد می‌شود.",meaning:"برخورد در یک اسکن بر شاهد فضای آزاد اولویت دارد."},
 {id:"systematic-coverage",first:"remaining = reachable - swept",last:"return CoverageChoice(goal, len(reachable), len(remaining))",tail:0,title:"پوشش نظافت · هدف بعدی",formula:"U = R ∖ S",detail:"از سلول‌های قابل‌دسترسی، ردپای نظافت کم می‌شود. اگر چیزی نماند، هدفی وجود ندارد؛ در غیر این صورت، جهت ردیف‌ها یکی در میان عوض می‌شود.",meaning:"R: سلول‌های قابل‌دسترسی؛ S: ردپای نظافت در حافظه."},
 {id:"astar",first:"step_cost = math.sqrt(2.0) if dx and dy else 1.0",last:"costs[neighbour] = new_cost",tail:0,title:"مسیریابی A* · هزینه مسیر",formula:"g(n′) = g(n) + c(n,n′)",detail:"هزینه گام مستقیم یا قطری به مسیر افزوده می‌شود. تنها اگر مسیر تازه ارزان‌تر باشد، هزینه همسایه به‌روز می‌شود.",meaning:"g: هزینه طی‌شده؛ c: هزینه یال؛ واحد در شبکه، سلول است."},
 {id:"astar",first:"parents[neighbour] = current",last:"heapq.heappush(queue, (new_cost + heuristic(neighbour)",tail:0,title:"مسیریابی A* · اولویت",formula:"f(n) = g(n) + h(n)",detail:"گره والد ثبت می‌شود تا مسیر بازسازی شود. صف اولویت هزینه طی‌شده و تخمین تا هدف را برای انتخاب گره بعدی جمع می‌کند.",meaning:"h: تخمین فاصله؛ در حرکت چهارجهته از فاصله منهتن استفاده می‌شود."},
 {id:"dwa",first:"reserve = linear ** 2",last:"if clearance >= reserve else None",tail:1,title:"کنترل محلی DWA · حاشیه توقف",formula:"B(v) = v²/(2aᵥ) + 0.1v + 0.03",detail:"فضای توقف با سرعت محاسبه می‌شود. امتیاز ترکیبی پیشرفت، جهت، فاصله و سرعت فقط وقتی معتبر است که فاصله کافی باشد.",meaning:"v: متر بر ثانیه؛ aᵥ: متر بر مجذور ثانیه؛ B: متر."},
 {id:"dwa",first:"if score is not None and score > best:",last:"selected = len(candidates) - 1",tail:0,title:"کنترل محلی DWA · انتخاب فرمان",formula:"u* = argmax J(u), u ∈ A",detail:"اگر امتیاز معتبر و از بهترین مقدار فعلی بزرگ‌تر باشد، امتیاز و شماره فرمان برگزیده هر دو ذخیره می‌شوند.",meaning:"u: سرعت خطی و زاویه‌ای؛ A: مجموعه فرمان‌های مجاز؛ J: امتیاز."},
 {id:"battery-mission",first:"if return_estimate is None:",last:"return \"returning\"",tail:0,title:"مدیریت انرژی · بازگشت",formula:"B ≥ E_return",detail:"اگر مسیر شارژر معلوم نباشد یا انرژی کافی نباشد، بازگشت مجاز نیست. در غیر این صورت، حالت بازگشت انتخاب می‌شود.",meaning:"آستانه ۲۰٪؛ وجود مسیر معلوم و ذخیره کافی ضروری است."}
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
  const deadline=window.setTimeout(()=>{controller.abort();setFailed(true);},8_000);
  fetchAlgorithmSource(entry.id,controller.signal).then(result=>{
   if(controller.signal.aborted)return;
   if(result.id!==entry.id||result.language!=="python"||typeof result.code!=="string"||!result.code.trim()||typeof result.path!=="string"||!Number.isInteger(result.line_start)||result.line_start<1)throw Error("Invalid source");
   setSource(result);
  }).catch(()=>{if(!controller.signal.aborted)setFailed(true);}).finally(()=>window.clearTimeout(deadline));
  return()=>{window.clearTimeout(deadline);controller.abort();};
 },[entry.id,attempt]);
 const current=source?.id===entry.id?source:null;
 const lines=current?.code.trimEnd().split("\n")??[];
 const findUnique=(anchor:string)=>{const matches=lines.flatMap((line,i)=>line.includes(anchor)?[i]:[]);return matches.length===1?matches[0]:-1;};
 const first=findUnique(entry.first),last=findUnique(entry.last);
 const end=last+entry.tail+1;
 const valid=first>=0&&last>=first&&end<=lines.length&&end-first>=2&&end-first<=8;
 const excerpt=current&&valid?{...current,code:lines.slice(first,end).join("\n"),line_start:current.line_start+first,line_end:current.line_start+end-1}:null;
 return <main className="deck-stage classroom-code-stage" lang="fa" dir="rtl" aria-label="Algorithm code walkthrough" data-code-step={index+1} data-algorithm={entry.id}>
  <header className="classroom-code-heading"><div><p className="deck-kicker">PYTHON / SELECTED SOURCE</p><h1>{entry.title}</h1></div><bdi dir="ltr" aria-label="Code walkthrough progress">{index+1} / {classroomCodeStepCount}</bdi></header>
  <div className="classroom-code-layout">
   <section className="classroom-code-explanation">
    <h2>این بلوک چه می‌کند؟</h2>
    <p aria-label="Code line explanation"><PersianText text={entry.detail}/></p>
    <div className="classroom-code-relation"><span>رابطه یا شرط کلیدی</span><bdi dir="ltr" aria-label="Code teaching formula">{entry.formula}</bdi></div>
    <p className="classroom-code-meaning"><PersianText text={entry.meaning}/></p>
   </section>
   <section className="classroom-code-source" aria-label="Selected Python source">
    {excerpt?<><div className="classroom-code-line"><span>بخش انتخاب‌شده از کد واقعی</span><bdi dir="ltr" aria-label="Selected source range">Ln {excerpt.line_start}–{excerpt.line_end}</bdi></div><PythonEditor source={excerpt} activeRange={[0,excerpt.line_end-excerpt.line_start]} label="Actual classroom Python excerpt" guided/></>:<div className="classroom-code-unavailable">
     <p role={failed||current?"alert":"status"}>{failed?"کد از موتور محلی دریافت نشد.":current?"بلوک مورد انتظار در کد پیدا نشد؛ هایلایت نمایش داده نمی‌شود.":"در حال دریافت کد واقعی از موتور محلی…"}</p>
     {(failed||current)&&<button className="deck-button" onClick={()=>setAttempt(n=>n+1)}>دریافت دوباره کد</button>}
    </div>}
   </section>
  </div>
  <p className="classroom-code-boundary">هایلایت برای آموزش منطق کد است؛ تصمیم‌گیری واقعی در موتور Python انجام می‌شود.</p>
 </main>
}
