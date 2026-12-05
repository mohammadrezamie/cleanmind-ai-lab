import PersianText from "./PersianText";
import { useState } from "react";
import RobotReveal, { type PartId } from "./RobotReveal";

const examples: {name:string; label:string; fact:string; connection:string; source:string; url:string; part:PartId|null}[] = [
  {name:"iRobot Roomba",label:"2002 / Early domestic robot",fact:"نسل نخست Roomba در سال ۲۰۰۲ وارد بازار شد و نمونه‌ای شناخته‌شده از ربات‌های خانگی نظافت بود.",connection:"نقطه شروع داستان: چگونه حرکت خودکار و نظافت را در یک دستگاه ترکیب کنیم؟",source:"Smithsonian · National Museum of American History",url:"https://americanhistory.si.edu/collections/object/nmah_1448432",part:"drive"},
  {name:"Roborock Q5 Pro",label:"LiDAR-based navigation",fact:"سازنده استفاده از PreciSense LiDAR برای ساخت نقشه و مسیریابی را اعلام کرده است.",connection:"اندازه‌گیری فاصله و ساخت نقشه؛ مفاهیمی که در آزمایش Python بررسی می‌کنیم.",source:"Roborock · official product documentation",url:"https://global.roborock.com/pages/roborock-q5-pro",part:"lidar"},
  {name:"Dyson 360 Vis Nav",label:"Visual SLAM / Dust sensing",fact:"طبق توضیح سازنده، سیستم دید ۳۶۰ درجه و SLAM برای نقشه‌سازی و سنسور Piezo برای تشخیص گردوغبار به کار می‌روند.",connection:"موقعیت‌یابی بصری و تشخیص آلودگی فراتر از مدل ساده سنسور فاصله CleanMind هستند.",source:"Dyson · official technology introduction",url:"https://www.dyson.com/discover/innovation/new-machines/dyson-launches-most-powerful-robot-vacuum",part:"board"},
  {name:"ECOVACS DEEBOT X2 OMNI",label:"Multiple sensing modalities",fact:"سازنده Dual-Laser LiDAR و AIVI 3D 2.0 را برای مسیریابی و اجتناب از موانع معرفی می‌کند.",connection:"ترکیب اطلاعات سنسورها و تصمیم‌گیری در محیط پیچیده؛ پیاده‌سازی داخلی این محصول را بازسازی نکرده‌ایم.",source:"ECOVACS · official X2 OMNI technology page",url:"https://www.ecovacs.com/us/campaign/deebot-x2",part:"lidar"}
];
export default function IndustryChapter({guidedStep}:{guidedStep?:number} = {}){
  const [manualIndex,setIndex]=useState(0);
  const index=guidedStep??manualIndex;
  const item=examples[index];
  return <main className="deck-stage industry-stage" aria-label="Real-world evolution">
    <p className="deck-kicker">INDUSTRY / SOURCED EXAMPLES</p>
    <h1 lang="en" dir="ltr">From cleaning to <em>intelligence.</em></h1>
    <div className="industry-layout">
      <section>
        <div className="industry-tabs" aria-label="Commercial robot examples">{examples.map((entry,i)=><button key={entry.name} className="deck-button" aria-pressed={i===index} onClick={()=>setIndex(i)}>{entry.name}</button>)}</div>
        <article className="industry-fact" aria-label="Documented product capability">
          <p className="deck-kicker">{item.label}</p><h2>{item.name}</h2>
          <p lang="fa" dir="rtl"><PersianText text={item.fact}/></p>
          <h3>Connection to CleanMind</h3><p lang="fa" dir="rtl"><PersianText text={item.connection}/></p>
          <a href={item.url} target="_blank" rel="noreferrer">{item.source} ↗</a>
        </article>
      </section>
      <section><div className="industry-model"><RobotReveal guided={guidedStep!==undefined} progress={0.75} selected={item.part}/></div>
        <p className="lesson-detail" lang="fa" dir="rtl"><PersianText text={"مدل سه‌بعدی عمومی و مفهومی است؛ شکل واقعی محصول انتخاب‌شده یا کالبدشکافی آن نیست."}/></p></section>
    </div>
    <p className="lesson-limit" lang="fa" dir="rtl"><PersianText text={"این نمونه‌ها برای شناخت فناوری انتخاب شده‌اند، نه رتبه‌بندی بازار. ادعاهای سازنده را از الگوریتم‌های واقعی Python پروژه جدا نگه می‌داریم؛ جزئیات اختصاصی محصولات معلوم نیست. منابع برای مطالعه اختیاری‌اند و محتوا بدون اینترنت قابل مشاهده است."}/></p>
  </main>;
}
