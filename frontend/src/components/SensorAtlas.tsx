import { useState } from "react";
import "./sensorAtlas.css";

type Sensor = {name:string; location:string; signal:string; use:string; limit:string; point:[number,number]; color:string};
type Stage = {title:string;era:string;lead:string; sensors:Sensor[]; evidence:string; scope:string};
const stages:Stage[]=[
  {title:"نسل‌های اولیه",era:"2002 / REACTIVE",lead:"تماس و فاصله نزدیک؛ واکنش بدون نقشه دقیق.",sensors:[
    {name:"Bumper",location:"لبه جلو",signal:"تماس / ۰ یا ۱",use:"تغییر جهت پس از تماس",limit:"پیش از برخورد هشدار نمی‌دهد",point:[250,53],color:"#efbd7c"},
    {name:"Cliff / IR",location:"زیر بدنه",signal:"بازتاب نور مادون قرمز",use:"تشخیص لبه و جلوگیری از سقوط",limit:"بازتاب سطح بر اندازه‌گیری اثر دارد",point:[143,117],color:"#f87171"},
    {name:"Wall proximity",location:"کنار بدنه",signal:"نزدیکی به دیوار",use:"حفظ فاصله برای نظافت کناره",limit:"دید محدود",point:[385,177],color:"#a8c9ff"},
  ],evidence:"Roomba 2002: حسگر برخورد، دنبال‌کردن دیوار و پرتگاه [R7].",scope:"نمونه‌های تاریخی و اصول عمومی؛ سنسور تماس و پرتگاه مستقل در CleanMind پیاده‌سازی نشده‌اند."},
  {title:"ادراک و ناوبری امروز",era:"CURRENT / MAP & POSE",lead:"فاصله، تصویر و حرکت؛ ورودی‌های مکمل برای تخمین محیط.",sensors:[
    {name:"LiDAR / range",location:"بالای بدنه",signal:"فاصله (m)، زاویه (rad)",use:"نقشه اشغال و برنامه‌ریزی",limit:"مدل دوبعدی اجسام کوتاه را نمی‌بیند",point:[250,151],color:"#7dd3fc"},
    {name:"RGB / depth / ToF",location:"جلو یا بالای بدنه",signal:"پیکسل، عمق یا فاصله (m)",use:"تشخیص اشیا و اجتناب",limit:"نور، انسداد و خطای تشخیص",point:[250,83],color:"#c4b5fd"},
    {name:"Encoder / optical odometry",location:"چرخ محرک",signal:"پالس چرخ یا جابه‌جایی نوری",use:"تخمین جابه‌جایی",limit:"لغزش چرخ خطای تجمعی ایجاد می‌کند",point:[130,226],color:"#efbd7c"},
    {name:"IMU",location:"برد داخلی",signal:"شتاب (m/s²)، سرعت زاویه‌ای (rad/s)",use:"کمک به تخمین وضعیت",limit:"بایاس و رانش",point:[268,240],color:"#85e0b3"},
  ],evidence:"S7 MaxV: LiDAR، نور ساختاریافته و RGB [R16]. انکودر و IMU اصول عمومی تخمین حرکت‌اند.",scope:"CleanMind فاصله‌سنج دوبعدی را در Python شبیه‌سازی می‌کند؛ موقعیت از شبیه‌ساز معلوم است، نه IMU یا SLAM."},
  {title:"ایمنی و کیفیت نظافت",era:"CURRENT / CLEAN & PROTECT",lead:"همه حسگرها برای مسیریابی نیستند.",sensors:[
    {name:"Piezo dust",location:"مسیر ورود گردوغبار",signal:"ضربه ذرات / سیگنال الکتریکی",use:"تنظیم مکش بر اساس آلودگی",limit:"کالیبراسیون و جنس ذرات",point:[250,322],color:"#efbd7c"},
    {name:"Floor / ultrasonic carpet",location:"زیر بدنه",signal:"بازتاب صوت یا پاسخ سطح",use:"انتخاب حالت نظافت",limit:"طبقه‌بندی نامطمئن سطوح",point:[175,285],color:"#c4b5fd"},
    {name:"Wheel drop / cliff",location:"چرخ و لبه زیرین",signal:"قطع تماس / بازتاب",use:"توقف ایمن",limit:"پوشش محدود حسگر",point:[368,226],color:"#f87171"},
    {name:"Battery / dock / motor",location:"برد تغذیه و محل اتصال",signal:"ولتاژ، جریان، اتصال شارژ؛ پایش بار موتور",use:"بازگشت و شارژ",limit:"تخمین شارژ وابسته به مدل باتری",point:[250,402],color:"#85e0b3"},
  ],evidence:"Dyson: حسگر گردوغبار [R9]؛ S7: تشخیص فراصوت فرش [R19]. سایر موارد بسته به مدل‌اند.",scope:"انرژی و بازگشت در Python مدل شده‌اند؛ اندازه‌گیری فیزیکی باتری، گردوغبار، فرش و سقوط شبیه‌سازی نشده‌اند."},
  {title:"مسیر پژوهش آینده",era:"RESEARCH / MULTIMODAL",lead:"ادراک معنایی و ترکیب داده‌ها؛ نه صرفاً افزودن حسگر.",sensors:[
    {name:"RGB-D / ToF fusion",location:"سامانه ادراک",signal:"رنگ + عمق + هندسه",use:"تشخیص شیء و فاصله قابل اتکا",limit:"هم‌زمان‌سازی و کالیبراسیون",point:[250,83],color:"#c4b5fd"},
    {name:"Event vision / radar",location:"دوربین پیشنهادی",signal:"رخداد نوری یا بازتاب موج",use:"ادراک حرکت و موانع با داده مکمل",limit:"محدودیت داده، تفکیک و هزینه",point:[340,108],color:"#efbd7c"},
    {name:"Sensor fusion + AI",location:"پردازنده",signal:"داده‌های چندوجهی",use:"نقشه معنایی و تصمیم مقید",limit:"عدم قطعیت، توان و حریم خصوصی",point:[268,240],color:"#85e0b3"},
  ],evidence:"مرور پژوهش حسگرها و ترکیب چندوجهی برای مدل‌های VLA [R20]؛ نه ادعای کاربرد تجاری در همه جاروبرقی‌ها.",scope:"مسیرهای پیشنهادی پژوهشی؛ دوربین رویدادمحور، رادار و مدل VLA در موتور فعلی اجرا نمی‌شود."},
];
function RobotDiagram({stage}:{stage:Stage}){
  return <svg className="sensor-diagram" viewBox="0 0 500 460" role="img" aria-label="Conceptual sensor locations on a generic robot">
    <defs><radialGradient id="sensorShell"><stop offset="0" stopColor="#edf1f8"/><stop offset="1" stopColor="#9aabbe"/></radialGradient></defs>
    <circle cx="250" cy="228" r="180" fill="#162238" stroke="#394c6b" strokeWidth="2"/>
    <circle cx="250" cy="228" r="165" fill="url(#sensorShell)" stroke="#dce4ef" strokeWidth="2"/>
    <path d="M94 167A166 166 0 0 1 406 167" fill="none" stroke="#27364b" strokeWidth="17"/>
    <rect x="212" y="71" width="76" height="22" rx="8" fill="#25364b"/>
    <circle cx="250" cy="151" r="32" fill="#304963" stroke="#7b96b4" strokeWidth="5"/>
    <circle cx="250" cy="151" r="23" fill="#111e30"/>
    <rect x="115" y="188" width="31" height="76" rx="10" fill="#354358"/>
    <rect x="354" y="188" width="31" height="76" rx="10" fill="#354358"/>
    <rect x="202" y="205" width="95" height="68" rx="5" fill="#718f83" stroke="#55756a" strokeDasharray="4 4"/>
    <rect x="190" y="306" width="120" height="30" rx="8" fill="#536176"/>
    <path d="M213 387H287L275 407H225Z" fill="#36475a"/>
    {stage.sensors.map((s,i)=><g key={s.name}><circle cx={s.point[0]} cy={s.point[1]} r="24" fill={s.color} opacity=".22"/><circle cx={s.point[0]} cy={s.point[1]} r="13" fill={s.color} stroke="#101827" strokeWidth="2"/><text x={s.point[0]} y={s.point[1]+5} fill="#101827" textAnchor="middle" fontSize="14" fontWeight="bold">{i+1}</text></g>)}
    <text x="250" y="451" textAnchor="middle" fontSize="14" fill="#b8c5d8">CONCEPTUAL / NOT A COMMERCIAL TEARDOWN</text>
  </svg>;
}
export default function SensorAtlas({guidedStep}:{guidedStep?:number}={}){
  const [manual,setManual]=useState(0);
  const stage=stages[guidedStep??manual];
  return <main className="deck-stage sensor-atlas-stage" aria-label="Sensor evolution">
    <header className="sensor-atlas-heading"><div><p className="deck-kicker">SENSOR ATLAS</p><h1 lang="fa">{stage.title}</h1><p>{stage.lead}</p></div><bdi dir="ltr">{stage.era}</bdi></header>
    {guidedStep===undefined&&<div className="future-tabs">{stages.map((s,i)=><button className="deck-button" key={s.era} aria-pressed={i===manual} onClick={()=>setManual(i)}>{s.title}</button>)}</div>}
    <div className="sensor-atlas-layout">
      <section className="sensor-atlas-list" aria-label="Sensor specifications">{stage.sensors.map((s,i)=><article key={s.name}>
        <span className="sensor-number" style={{background:s.color}}>{i+1}</span><div><h2 dir="ltr" lang="en">{s.name}</h2><p>{s.location} · {s.signal}</p><p><strong>{s.use}</strong> · {s.limit}</p></div>
      </article>)}</section>
      <section className="sensor-atlas-visual"><RobotDiagram stage={stage}/><p>شماتیک آموزشی؛ محل واقعی قطعات بسته به مدل متفاوت است.</p></section>
    </div>
    <p className="sensor-evidence">{stage.evidence}</p><p className="sensor-scope" aria-label="Simulation boundary">{stage.scope}</p>
  </main>;
}
