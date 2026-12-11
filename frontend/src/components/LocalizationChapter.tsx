import PersianText from "./PersianText";
import {useState} from "react";
import "./localizationChapter.css";

type SymbolId="x"|"m"|"z"|"u";
const meanings:Record<SymbolId,string>={x:"موقعیت و جهت ربات",m:"نقشه محیط",z:"مشاهدات سنسورها",u:"فرمان‌های حرکت"};
const topics=[
  {name:"Mapping",title:"نقشه‌سازی با موقعیت معلوم",formula:"p(m | z₁:ₜ, x₁:ₜ)",description:"موقعیت ربات و مشاهدات سنسور معلوم‌اند؛ از این داده‌ها نقشه محیط تخمین زده می‌شود.",inputs:["x","z"],outputs:["m"],implemented:true,detail:"در این پروژه، سلول‌های آزاد و اشغال‌شده از پرتوهای سنسور محاسبه می‌شوند."},
  {name:"Localization",title:"موقعیت‌یابی با نقشه معلوم",formula:"p(xₜ | z₁:ₜ, u₁:ₜ, m)",description:"با نقشه، داده سنسورها و فرمان‌های حرکت، موقعیت و جهت ربات تخمین زده می‌شود.",inputs:["m","z","u"],outputs:["x"],implemented:false,detail:"این مدل از موقعیت معلوم شبیه‌ساز استفاده می‌کند؛ تخمین‌گر موقعیت مستقل ندارد."},
  {name:"SLAM",title:"نقشه‌سازی و موقعیت‌یابی هم‌زمان",formula:"p(x₁:ₜ, m | z₁:ₜ, u₁:ₜ)",description:"نقشه و مسیر موقعیت‌های ربات با هم تخمین زده می‌شوند؛ خطای یکی بر دیگری اثر دارد.",inputs:["z","u"],outputs:["x","m"],implemented:false,detail:"SLAM در این پروژه یک مفهوم پژوهشی است، نه الگوریتم اجراشده یا نتیجه آزمایش."}
] as const;

function SymbolTile({id,output=false}:{id:SymbolId;output?:boolean}){
  return <div className="estimate-tile" data-estimate-symbol={id} data-estimate-role={output?"output":"input"}>
    <bdi dir="ltr">{id}</bdi><span>{meanings[id]}</span>
  </div>;
}
export default function LocalizationChapter({guidedStep}:{guidedStep?:number}={}){
 const [manualIndex,setIndex]=useState(0),index=guidedStep??manualIndex,topic=topics[index];
 return <main className="deck-stage localization-stage estimation-editorial" aria-label="Mapping localization and SLAM">
  <p className="deck-kicker">ROBOTICS / ESTIMATION CONCEPTS</p>
  <h1 lang="fa" dir="rtl">{topic.title}</h1>
  <div className="industry-tabs" aria-label="Estimation topics">{topics.map((entry,i)=>guidedStep===undefined
    ?<button className="deck-button" key={entry.name} aria-pressed={index===i} onClick={()=>setIndex(i)}>{entry.name}</button>
    :<span className="estimate-tab" key={entry.name} aria-current={index===i?"step":undefined}>{entry.name}</span>)}</div>
  <div className="localization-grid">
   <div className="localization-diagram estimate-flow" role="img" aria-label="Conceptual estimation dependencies" lang="fa" dir="rtl" data-estimation={topic.name}>
    <div className="estimate-band"><span className="estimate-label">ورودی‌های معلوم</span><div className="estimate-tiles">{topic.inputs.map(id=><SymbolTile key={id} id={id}/>)}</div></div>
    <div className="estimate-process"><svg viewBox="0 0 32 28" aria-hidden="true"><path d="M16 1v23m-8-8 8 8 8-8" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg><strong>تخمین احتمالاتی</strong><svg viewBox="0 0 32 28" aria-hidden="true"><path d="M16 1v23m-8-8 8 8 8-8" stroke="currentColor" strokeWidth="2.5" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg></div>
    <div className="estimate-band estimate-output"><span className="estimate-label">خروجی تخمین</span><div className="estimate-tiles">{topic.outputs.map(id=><SymbolTile key={id} id={id} output/>)}</div></div>
    <small>نمای مفهومی · نه داده اندازه‌گیری‌شده</small>
   </div>
   <section lang="fa" dir="rtl" className="estimate-explanation">
     <h2 dir="ltr">{topic.name}</h2>
     <p className="lesson-takeaway"><PersianText text={topic.description}/></p>
     <div className="math-formula" dir="ltr" aria-label="Estimation formula">{topic.formula}</div>
     <div className="estimate-status" data-implemented={String(topic.implemented)} aria-label="Implementation status">
       <strong>{topic.implemented?"پیاده‌سازی شده در CleanMind":"مفهوم پژوهشی · پیاده‌سازی نشده"}</strong>
       <p><PersianText text={topic.detail}/></p>
     </div>
   </section>
  </div>
  <p className="lesson-limit" lang="fa" dir="rtl">موقعیت ربات از شبیه‌ساز دریافت می‌شود؛ این فرض با SLAM واقعی متفاوت است.</p>
  {guidedStep===undefined&&<a className="lesson-detail" href="https://doi.org/10.1109/MRA.2006.1638022" target="_blank" rel="noreferrer">Durrant-Whyte & Bailey · IEEE Robotics & Automation Magazine, 2006 ↗</a>}
 </main>;
}
