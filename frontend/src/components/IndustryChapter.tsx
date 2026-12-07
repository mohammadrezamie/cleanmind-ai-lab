import PersianText from "./PersianText";
import { useState } from "react";
import "./industryLearning.css";
import RobotReveal, { type PartId } from "./RobotReveal";

const examples: {name:string; label:string; fact:string; connection:string; source:string; url:string; part:PartId|null; flow?:readonly string[]}[] = [
  {name:"iRobot Roomba",label:"2002 / Early domestic robot",fact:"نسل نخست Roomba در سال ۲۰۰۲ وارد بازار شد و نمونه‌ای شناخته‌شده از ربات‌های خانگی نظافت بود.",connection:"نقطه شروع داستان: چگونه حرکت خودکار و نظافت را در یک دستگاه ترکیب کنیم؟",source:"Smithsonian · National Museum of American History",url:"https://americanhistory.si.edu/collections/object/nmah_1448432",part:"drive"},
  {name:"Roborock Q5 Pro",label:"LiDAR-based navigation",fact:"سازنده استفاده از PreciSense LiDAR برای ساخت نقشه و مسیریابی را اعلام کرده است.",connection:"اندازه‌گیری فاصله و ساخت نقشه؛ مفاهیمی که در آزمایش Python بررسی می‌کنیم.",source:"Roborock · official product documentation",url:"https://global.roborock.com/pages/roborock-q5-pro",part:"lidar"},
  {name:"Dyson 360 Vis Nav",label:"Visual SLAM / Dust sensing",fact:"طبق توضیح سازنده، سیستم دید ۳۶۰ درجه و SLAM برای نقشه‌سازی و سنسور Piezo برای تشخیص گردوغبار به کار می‌روند.",connection:"موقعیت‌یابی بصری و تشخیص آلودگی فراتر از مدل ساده سنسور فاصله CleanMind هستند.",source:"Dyson · official technology introduction",url:"https://www.dyson.com/discover/innovation/new-machines/dyson-launches-most-powerful-robot-vacuum",part:"board"},
  {name:"ECOVACS DEEBOT X2 OMNI",label:"Multiple sensing modalities",fact:"سازنده Dual-Laser LiDAR و AIVI 3D 2.0 را برای مسیریابی و اجتناب از موانع معرفی می‌کند.",connection:"ترکیب اطلاعات سنسورها و تصمیم‌گیری در محیط پیچیده؛ پیاده‌سازی داخلی این محصول را بازسازی نکرده‌ایم.",source:"ECOVACS · official X2 OMNI technology page",url:"https://www.ecovacs.com/us/campaign/deebot-x2",part:"lidar"},
  {"name":"Roborock S7 MaxV","label":"Machine Learning","fact":"یادگیری ماشین + اسکن سه‌بعدی","connection":"تشخیص مانع و اصلاح حرکت","source":"Roborock · official technology","url":"https://global.roborock.com/pages/roborock-s7-maxv","part":"board","flow":["نور ساختاریافته","ML / NPU","اجتناب از مانع"]},
  {"name":"Samsung Bespoke Jet Bot Combo AI","label":"Deep Learning","fact":"دوربین + شبکه عصبی عمیق","connection":"تشخیص انسان، حیوان و کابل","source":"Samsung · official launch","url":"https://news.samsung.com/global/samsung-introduces-latest-home-appliance-lineup-featuring-enhanced-connectivity-and-ai-capabilities-at-the-welcome-to-bespoke-ai-global-launch-event","part":"board","flow":["تصویر دوربین","DNN","تشخیص اشیا"]},
  {"name":"Dreame Aqua10 Ultra Roller","label":"Reinforcement Learning","fact":"آموزش تقویتی در NVIDIA Isaac Sim","connection":"اجتناب از موانع متحرک، طبق اعلام سازنده","source":"Dreame · official product","url":"https://global.dreametech.com/products/aqua10-ultra-roller-complete","part":"board","flow":["شبیه‌ساز آموزش","RL","سیاست اجتناب"]},
  {"name":"Roborock Saros Z70","label":"AI recognition + robotics","fact":"تشخیص اشیا + تنظیم برنامه نظافت","connection":"بازوی رباتیک برای اشیای مشخص","source":"Roborock · official launch","url":"https://newsroom.roborock.com/gl/news/roborock-saros-z70-world-s-first-robotic-home-assistant-with-omnigrip-launched-at-ces-2025","part":"drive","flow":["داده محیط","AI / SmartPlan","نظافت و جابه‌جایی"]}
];
export const industryStepCount=examples.length;

export default function IndustryChapter({guidedStep}:{guidedStep?:number} = {}){
  const [manualIndex,setIndex]=useState(0);
  const index=guidedStep??manualIndex;
  const item=examples[index];
  return <main className="deck-stage industry-stage" aria-label="Real-world evolution">
    <p className="deck-kicker">INDUSTRY / SOURCED EXAMPLES</p>
    <h1 lang="fa" dir="rtl">از نظافت تا <em>هوش مصنوعی.</em></h1>
    <div className="industry-layout">
      <section>
        <div className="industry-tabs" aria-label="Commercial robot examples">{examples.map((entry,i)=><button key={entry.name} className="deck-button" aria-pressed={i===index} onClick={()=>setIndex(i)}>{entry.name}</button>)}</div>
        <article className="industry-fact" aria-label="Documented product capability">
          <p className="deck-kicker">{item.label}</p><h2>{item.name}</h2>
          <p lang="fa" dir="rtl"><PersianText text={item.fact}/></p>
          {!item.flow&&guidedStep===undefined&&<h3>Connection to CleanMind</h3>}<p lang="fa" dir="rtl"><PersianText text={item.connection}/></p>
          {guidedStep===undefined&&<a href={item.url} target="_blank" rel="noreferrer">{item.source} ↗</a>}
        </article>
      </section>
      <section>{item.flow?<div className="industry-ai-flow" lang="fa" dir="rtl" aria-label="Conceptual learning technology pipeline">{item.flow.map((label,i)=><div className="industry-ai-step" key={label}><bdi dir="ltr">0{i+1}</bdi><strong><bdi>{label}</bdi></strong></div>)}<small>نمای مفهومی · نه معماری اختصاصی محصول</small></div>:<><div className="industry-model"><RobotReveal guided={guidedStep!==undefined} progress={0.75} selected={item.part}/></div><p className="lesson-detail" lang="fa" dir="rtl">مدل سه‌بعدی مفهومی؛ نه محصول واقعی.</p></>}</section>
    </div>
    <p className="lesson-limit" lang="fa" dir="rtl"><PersianText text={"طبق اعلام سازندگان؛ مدل‌های یادگیری در موتور فعلی CleanMind اجرا نمی‌شوند."}/></p>
  </main>;
}
