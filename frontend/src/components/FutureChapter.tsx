import { useState } from "react";
import PersianText from "./PersianText";

const stages = [
  {title:"ربات‌های امروز",lead:"بینایی، زبان و عمل در حال نزدیک‌شدن به یکدیگرند.",items:[
    ["بینایی ماشین","تشخیص برخی اشیا و موانع با مدل‌های یادگیری‌شده؛ توانایی‌ها وابسته به محصول هستند."],
    ["فرمان زبان طبیعی","تبدیل خواسته کاربر به وظیفه نظافت؛ نمونه معرفی‌شده توسط Samsung."],
    ["دست‌کاری اشیا","بازوی مکانیکی جمع‌شونده در Roborock Saros Z70، برای برخی اشیای مشخص."]
  ]},
  {title:"ربات‌های فردا",lead:"یک درخواست انسانی، یک مأموریت قابل بررسی.",items:[
    ["۱. فهم درخواست","[[LLM / VLM]]: آشپزخانه را تمیز کن و از ظرف غذای حیوان دور بمان."],
    ["۲. اعتبارسنجی مأموریت","اتاق، محدوده ممنوعه، زمان و مجوز؛ درخواست مبهم نیاز به توضیح دارد."],
    ["۳. کنترل کلاسیک","نقشه، مسیر، نظافت و کنترل ایمنی مستقل؛ سپس گزارش نتیجه."]
  ]},
  {title:"اعتماد پیش از خودمختاری",lead:"هوش بیشتر بدون کنترل معتبر، لزوماً ایمنی بیشتر نیست.",items:[
    ["حریم خصوصی","حداقل‌سازی داده‌های دوربین و نقشه خانه؛ پردازش محلی در صورت امکان."],
    ["عدم قطعیت","بررسی تشخیص و خروجی مدل؛ توقف یا سؤال در صورت ابهام."],
    ["پایداری","کنترل مستقل موتور، محدودیت انرژی و رفتار ایمن هنگام قطع ارتباط."]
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
    <p className="future-limit"><PersianText text={index===0?"نمونه‌های معرفی‌شده توسط سازندگان؛ نه آزمون مستقل.":index===1?"معماری پیشنهادی مفهومی؛ هیچ مدل زبانی در موتور فعلی اجرا نمی‌شود.":"پژوهش رباتیک تجسم‌یافته به معنای تضمین ایمنی یا موفقیت همه ربات‌ها نیست."}/></p>
    <div className="future-sources" dir="ltr" lang="en" aria-label="Future research references">
      {index===0?<><a href="https://news.samsung.com/global/editorial-the-evolving-era-of-home-appliances-meets-ai-and-software" target="_blank" rel="noreferrer">Samsung</a><a href="https://global.roborock.com/pages/roborock-saros-z70" target="_blank" rel="noreferrer">Roborock</a></>:<a href="https://deepmind.google/blog/gemini-robotics-brings-ai-into-the-physical-world/" target="_blank" rel="noreferrer">Google DeepMind · Gemini Robotics</a>}
    </div>
  </main>;
}
