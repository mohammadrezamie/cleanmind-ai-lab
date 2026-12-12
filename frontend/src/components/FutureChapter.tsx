import { useState } from "react";
import PersianText from "./PersianText";

const stages = [
  {title:"ربات‌های امروز",lead:"از نظافت خودکار تا خدمات هوشمند خانه",items:[
    ["یادگیری عمیق","شناخت نوع مانع از تصویر، نه فقط فاصله"],
    ["زبان طبیعی","فرمان کاربر به وظیفه مشخص نظافت"],
    ["رباتیک","نمونه صنعتی: جابه‌جایی اشیای مشخص"]
  ]},
  {title:"مسیر توسعه CleanMind",lead:"قابلیت‌های پیشنهادی · هنوز پیاده نشده",items:[
    ["یادگیری ماشین","یادگیری الگوی آلودگی از داده‌های قبلی"],
    ["یادگیری عمیق","شناخت موانع با شبکه چندلایه بینایی"],
    ["یادگیری تقویتی","آموزش سیاست عمل با پاداش در شبیه‌ساز"]
  ]},
  {title:"اعتماد پیش از خودمختاری",lead:"تحول دیجیتال: داده، تصمیم، خدمت و بازخورد",items:[
    ["حریم خصوصی","پردازش محلی نقشه و تصویر خانه"],
    ["عدم قطعیت","توقف یا درخواست تأیید کاربر"],
    ["پایداری","اعتبارسنجی فرمان پیش از حرکت"]
  ]}
] as const;

export default function FutureChapter({guidedStep}:{guidedStep?:number}={}){
  const [manual,setManual]=useState(0);
  const index=guidedStep??manual;
  const item=stages[index];
  return <main className="deck-stage future-stage" aria-label="Future of embodied AI">
    <p className="deck-kicker">FUTURE / EMBODIED INTELLIGENCE</p>
    <h1 lang="fa">{item.title}</h1>
    <p className="future-lead"><PersianText text={item.lead}/></p>
    {guidedStep===undefined&&<div className="future-tabs">{stages.map((s,i)=><button className="deck-button" key={s.title} aria-pressed={i===index} onClick={()=>setManual(i)}>{s.title}</button>)}</div>}
    <div className="future-flow" aria-label="AI future concept">
      {item.items.map(([title,detail],i)=><section key={title} className="future-node"><bdi dir="ltr">0{i+1}</bdi><h2>{title}</h2><p><PersianText text={detail}/></p></section>)}
    </div>
    <p className="future-limit"><PersianText text={index===0?"نمونه‌های سازندگان؛ نه آزمون مستقل.":index===1?"موتور فعلی: هوش مصنوعی کلاسیک؛ بدون مدل آموزش‌دیده، شبکه عصبی یا مدل زبانی.":"هدف: خدمت قابل‌اندازه‌گیری؛ یادگیری جایگزین کنترل ایمنی نیست."}/></p>
    {guidedStep===undefined&&<div className="future-sources" dir="ltr" lang="en" aria-label="Future research references">
      {index===0?<><a href="https://news.samsung.com/global/editorial-the-evolving-era-of-home-appliances-meets-ai-and-software" target="_blank" rel="noreferrer">Samsung</a><a href="https://global.roborock.com/pages/roborock-saros-z70" target="_blank" rel="noreferrer">Roborock</a></>:<a href="https://deepmind.google/blog/gemini-robotics-brings-ai-into-the-physical-world/" target="_blank" rel="noreferrer">Google DeepMind · Gemini Robotics</a>}
    </div>}
  </main>;
}
