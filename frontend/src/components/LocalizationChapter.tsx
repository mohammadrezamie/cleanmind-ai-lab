import PersianText from "./PersianText";
import { useState } from "react";
const topics=[
  {name:"Mapping",formula:"p(m | z₁:ₜ, x₁:ₜ)",description:"با داشتن موقعیت ربات و مشاهدات سنسور، نقشه محیط تخمین زده می‌شود.",status:"Implemented in CleanMind: known-pose occupancy mapping"},
  {name:"Localization",formula:"p(xₜ | z₁:ₜ, u₁:ₜ, m)",description:"با داشتن نقشه، داده سنسورها و فرمان‌های حرکت، موقعیت و جهت ربات تخمین زده می‌شود.",status:"Concept only · no pose estimator implemented"},
  {name:"SLAM",formula:"p(x₁:ₜ, m | z₁:ₜ, u₁:ₜ)",description:"نقشه و مسیر موقعیت‌های ربات با هم تخمین زده می‌شوند؛ خطای موقعیت و خطای نقشه به یکدیگر وابسته‌اند.",status:"Concept only · not implemented"}
];
export default function LocalizationChapter({guidedStep}:{guidedStep?:number} = {}){
 const [manualIndex,setIndex]=useState(0);const index=guidedStep??manualIndex;const topic=topics[index];
 return <main className="deck-stage localization-stage" aria-label="Mapping localization and SLAM">
  <p className="deck-kicker">ROBOTICS / ESTIMATION CONCEPTS</p><h1 lang="en" dir="ltr">Where <em>am I?</em></h1>
  <div className="industry-tabs">{topics.map((entry,i)=><button className="deck-button" key={entry.name} aria-pressed={index===i} onClick={()=>setIndex(i)}>{entry.name}</button>)}</div>
  <div className="localization-grid">
   <div className="localization-diagram" role="img" aria-label="Conceptual estimation dependencies">
    <div className={index===0?"known":"estimated"}>Pose <strong>x</strong><small>{index===0?"Known":"Estimate"}</small></div>
    <div className="observation-node">Sensor observations <strong>z</strong><small>{index===0?"Input":"and controls u"}</small></div>
    <div className={index===1?"known":"estimated"}>Map <strong>m</strong><small>{index===1?"Known":"Estimate"}</small></div>
   </div>
   <section><h2>{topic.name}</h2><p className="lesson-takeaway" lang="fa" dir="rtl"><PersianText text={topic.description}/></p><div className="math-formula" dir="ltr">{topic.formula}</div><p className="lesson-result">{topic.status}</p><p lang="fa" dir="rtl" className="lesson-detail"><PersianText text={"نمادها: x موقعیت و جهت ربات، m نقشه، z مشاهدات سنسورها و u فرمان‌های حرکت. این روابط صورت‌بندی مفهومی احتمالاتی‌اند، نه خروجی یک تخمین‌گر اجراشده."}/></p></section>
  </div>
  <p className="lesson-limit" lang="fa" dir="rtl"><PersianText text={"در CleanMind موقعیت از موتور شبیه‌ساز دریافت می‌شود. این فرض با SLAM واقعی متفاوت است؛ هیچ دقت موقعیت‌یابی یا کاهش خطای ساختگی نمایش داده نمی‌شود."}/></p>
  {guidedStep===undefined&&<a className="lesson-detail" href="https://doi.org/10.1109/MRA.2006.1638022" target="_blank" rel="noreferrer">Durrant-Whyte & Bailey · IEEE Robotics & Automation Magazine, 2006 ↗</a>}
 </main>;
}
