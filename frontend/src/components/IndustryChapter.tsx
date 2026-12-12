import PersianText from "./PersianText";
import { useState } from "react";
import "./industryLearning.css";
import RobotReveal, { type PartId } from "./RobotReveal";
import IndustryConceptVisual from "./IndustryConceptVisual";
import { ScanLine, Cpu, Route, Camera, Network, Boxes, MonitorPlay, Trophy, ShieldCheck, Database, Sparkles, Hand } from "lucide-react";
const learningVisuals=[[ScanLine,Cpu,Route],[Camera,Network,Boxes],[MonitorPlay,Trophy,ShieldCheck],[Database,Sparkles,Hand]] as const;
const referenceIds=["R6 · R7","R8","R9 · R19","R10","R16","R17","R18","R14"] as const;

const examples: {name:string; label:string; fact:string; connection:string; source:string; url:string; part:PartId|null; flow?:readonly string[]}[] = [
  {name:"iRobot Roomba",label:"2002 / Early domestic robot",fact:"پس از عرضه Trilobite در ۲۰۰۱، نسل نخست Roomba در ۲۰۰۲ نمونه‌ای شناخته‌شده از نظافت خودکار خانگی شد.",connection:"چالش آغازین: حرکت بدون نظارت مستقیم، برخورد کمتر و پوشش بیشتر کف.",source:"Smithsonian · National Museum of American History",url:"https://americanhistory.si.edu/collections/object/nmah_1448432",part:"drive"},
  {name:"Roborock Q5 Pro",label:"LiDAR-based navigation",fact:"سازنده استفاده از PreciSense LiDAR برای ساخت نقشه و مسیریابی را اعلام کرده است.",connection:"گذر از حرکت واکنشی به مسیریابی نقشه‌محور؛ در CleanMind فاصله به نقشه احتمالی تبدیل می‌شود.",source:"Roborock · official product documentation",url:"https://global.roborock.com/pages/roborock-q5-pro",part:"lidar"},
  {name:"Dyson 360 Vis Nav",label:"Visual SLAM / Dust sensing",fact:"طبق توضیح سازنده، سیستم دید ۳۶۰ درجه و SLAM برای نقشه‌سازی و سنسور Piezo برای تشخیص گردوغبار به کار می‌روند.",connection:"گام بعد: شناخت موقعیت و آلودگی. CleanMind فقط نقشه‌سازی با موقعیت معلوم را اجرا می‌کند.",source:"Dyson · official technology introduction",url:"https://www.dyson.com/discover/innovation/new-machines/dyson-launches-most-powerful-robot-vacuum",part:"board"},
  {name:"ECOVACS DEEBOT X2 OMNI",label:"Multiple sensing modalities",fact:"سازنده Dual-Laser LiDAR و AIVI 3D 2.0 را برای مسیریابی و اجتناب از موانع معرفی می‌کند.",connection:"ترکیب حسگرها برای شناخت بهتر موانع؛ جزئیات الگوریتم اختصاصی سازنده را نمی‌دانیم.",source:"ECOVACS · official X2 OMNI technology page",url:"https://www.ecovacs.com/us/campaign/deebot-x2",part:"lidar"},
  {"name":"Roborock S7 MaxV","label":"Machine Learning","fact":"طبق اعلام سازنده، اسکن سه‌بعدی و مدل یادگیری ماشین روی NPU برای شناخت مانع استفاده می‌شوند.","connection":"الگوی آموخته‌شده به تشخیص کمک می‌کند؛ با قواعد دستی یکسان نیست.","source":"Roborock · official technology","url":"https://global.roborock.com/pages/roborock-s7-maxv","part":"board","flow":["نور ساختاریافته","ML / NPU","اجتناب از مانع"]},
  {"name":"Samsung Bespoke Jet Bot Combo AI","label":"Deep Learning","fact":"طبق اعلام سازنده، تصویر دوربین و شبکه عصبی عمیق برای تشخیص اشیا به کار می‌روند.","connection":"یادگیری عمیق: استخراج ویژگی‌های تصویر با لایه‌های شبکه عصبی.","source":"Samsung · official launch","url":"https://news.samsung.com/global/samsung-introduces-latest-home-appliance-lineup-featuring-enhanced-connectivity-and-ai-capabilities-at-the-welcome-to-bespoke-ai-global-launch-event","part":"board","flow":["تصویر دوربین","DNN","تشخیص اشیا"]},
  {"name":"Dreame Aqua10 Ultra Roller","label":"Reinforcement Learning","fact":"سازنده از آموزش تقویتی در NVIDIA Isaac Sim برای اجتناب از موانع متحرک یاد می‌کند.","connection":"سیاست با پاداش آموزش می‌بیند؛ یادگیری آنلاین دستگاه اثبات نشده است.","source":"Dreame · official product","url":"https://global.dreametech.com/products/aqua10-ultra-roller-complete","part":"board","flow":["شبیه‌ساز آموزش","RL","سیاست اجتناب"]},
  {"name":"Roborock Saros Z70","label":"AI recognition + robotics","fact":"طبق اعلام سازنده، تشخیص اشیا و SmartPlan از اطلاعات محیط برای تنظیم برنامه نظافت بهره می‌برند.","connection":"بازوی رباتیک برای جابه‌جایی اشیای مشخص؛ نه توانایی دست‌کاری هر شیء.","source":"Roborock · official launch","url":"https://newsroom.roborock.com/gl/news/roborock-saros-z70-world-s-first-robotic-home-assistant-with-omnigrip-launched-at-ces-2025","part":"drive","flow":["داده محیط","AI / SmartPlan","نظافت و جابه‌جایی"]}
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
          <div className="industry-evidence-heading"><p className="deck-kicker">{item.label}</p><bdi dir="ltr" aria-label="Projected source references">{referenceIds[index]}</bdi></div><h2>{item.name}</h2>
          <p lang="fa" dir="rtl"><PersianText text={item.fact}/></p>
          {!item.flow&&guidedStep===undefined&&<h3>Connection to CleanMind</h3>}<p lang="fa" dir="rtl"><PersianText text={item.connection}/></p>
          {guidedStep===undefined&&<><a href={item.url} target="_blank" rel="noreferrer">{item.source} ↗</a>{index===0&&<> · <a href="https://www.electroluxgroup.com/en/design-timeline-12568/" target="_blank" rel="noreferrer">Electrolux · design timeline ↗</a></>}</>}
        </article>
      </section>
      <section>{item.flow?<div className="industry-ai-flow" lang="fa" dir="rtl" aria-label="Conceptual learning technology pipeline">{item.flow.map((label,i)=>{const Visual=learningVisuals[index-4][i];return <div className="industry-ai-step" key={label}><bdi dir="ltr">0{i+1}</bdi><strong><bdi>{label}</bdi></strong><Visual aria-hidden="true" focusable="false" strokeWidth={1.6}/></div>})}<small>نمای مفهومی · نه معماری اختصاصی محصول</small></div>:guidedStep!==undefined?<IndustryConceptVisual index={index}/>:<><div className="industry-model"><RobotReveal guided={guidedStep!==undefined} progress={0.75} selected={item.part}/></div><p className="lesson-detail" lang="fa" dir="rtl">مدل سه‌بعدی مفهومی؛ نه محصول واقعی.</p></>}</section>
    </div>
    <p className="lesson-limit" lang="fa" dir="rtl"><PersianText text={"نمونه‌های صنعتی، نه آزمون مستقل؛ مدل‌های یادگیری در موتور فعلی CleanMind اجرا نمی‌شوند."}/></p>
  </main>;
}
