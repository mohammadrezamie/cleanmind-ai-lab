import PersianText from "./PersianText";

// Original, deliberately schematic illustrations. No product likeness,
// measured sensor output or reverse-engineered proprietary architecture.
const concepts=[
 {id:"history",title:"از نمونه اولیه تا خانه",notes:[["۱۹۹۶","نمایش نمونه اولیه"],["۲۰۰۱","عرضه Trilobite"],["۲۰۰۲","عرضه Roomba"]]},
 {id:"range",title:"فاصله به نقشه تبدیل می‌شود",notes:[["۱","پرتوهای فاصله"],["۲","شواهد فضای آزاد و مانع"],["۳","نقشه برای مسیریابی"]]},
 {id:"vision",title:"دو نوع مشاهده، دو هدف",notes:[["۱","تصویر و نشانه‌های محیط"],["۲","برآورد موقعیت و نقشه"],["۳","تشخیص آلودگی با حسگر جداگانه"]]},
 {id:"fusion",title:"شناخت محیط از چند حسگر",notes:[["۱","فاصله و هندسه"],["۲","اطلاعات ادراکی دیگر"],["۳","تصمیم درباره حرکت"]]}
] as const;
const c={ink:"#e8eff4",muted:"#7891aa",blue:"#7dcdf0",green:"#84dfc5",amber:"#f0bc79",panel:"#18283c"};
function Bot({x,y}:{x:number;y:number}){
 return <g transform={`translate(${x} ${y})`}><circle r="33" fill="#243b52" stroke={c.ink} strokeWidth="2"/><circle r="22" fill="#142335" stroke={c.blue} strokeWidth="2"/><path d="M0 -15 L-7 -3 H7Z" fill={c.green}/><rect x="-37" y="-12" width="7" height="24" rx="3" fill={c.muted}/><rect x="30" y="-12" width="7" height="24" rx="3" fill={c.muted}/></g>
}
export default function IndustryConceptVisual({index}:{index:number}){
 const item=concepts[index];
 return <figure className="industry-concept" aria-label="Industry teaching illustration" lang="fa" dir="rtl">
  <h2>{item.title}</h2>
  <svg role="img" aria-label="Conceptual industry technology" data-concept={item.id} viewBox="0 0 640 290" style={{direction:"ltr"}}>
   <rect x="1" y="1" width="638" height="288" rx="16" fill="#101d2e" stroke="#34506a"/>
   {index===0?<g data-diagram-feature="timeline">
    <path d="M100 178 H540" stroke={c.muted} strokeWidth="3" strokeDasharray="7 7"/>
    {[100,320,540].map((x,i)=><g key={x} transform={`translate(${x} 178)`}><circle r="9" fill={i===2?c.green:c.blue}/><path d="M0 -12V-48" stroke={c.muted} strokeWidth="2"/><rect x="-63" y="-121" width="126" height="74" rx="12" fill={c.panel} stroke="#42607a"/>{i===0?<g><path d="M-39 -68H39L27 -97H-25Z" fill="#657f97"/><circle cx="-24" cy="-66" r="8" fill={c.ink}/><circle cx="24" cy="-66" r="8" fill={c.ink}/><path d="M-15 -102V-111H14" stroke={c.blue} strokeWidth="3" fill="none"/></g>:<g><ellipse cy="-84" rx="42" ry="23" fill={i===1?"#62798d":"#365c6a"} stroke={c.ink} strokeWidth="2"/><ellipse cy="-87" rx="26" ry="13" fill="#142335"/><path d="M-30 -67H30" stroke={c.green} strokeWidth="3"/></g>}<text y="42" textAnchor="middle" fill={c.ink} fontSize="25" fontWeight="600">{[1996,2001,2002][i]}</text></g>)}
   </g>:index===1?<g data-diagram-feature="range-map">
    <rect x="30" y="29" width="273" height="232" rx="10" fill={c.panel} stroke={c.muted} strokeWidth="2"/>
    <rect x="205" y="49" width="77" height="55" rx="5" fill="#8a725e"/><rect x="38" y="201" width="95" height="49" rx="5" fill="#8a725e"/>
    {[[-86,-85],[-100,-25],[-102,24],[-40,-110],[45,-97],[100,-65],[117,30],[68,102],[-10,110]].map(([x,y],i)=><path key={i} d={`M149 143l${x} ${y}`} stroke={c.blue} strokeWidth="2" opacity=".8"/>)}
    <Bot x={149} y={143}/><path d="M318 145h36m-12 -10l12 10l-12 10" fill="none" stroke={c.green} strokeWidth="4"/>
    {Array.from({length:80},(_,i)=>{const x=i%10,y=Math.floor(i/10);return <rect key={i} x={370+x*23} y={50+y*23} width="21" height="21" rx="2" fill={x>=7&&y<3?c.amber:x<3&&y>=6?c.amber:Math.abs(x-4)+Math.abs(y-4)<6?"#38796e":"#2a4057"}/>})}
   </g>:index===2?<g data-diagram-feature="vision-dust">
    <rect x="30" y="35" width="280" height="219" rx="12" fill={c.panel} stroke={c.muted}/>
    <path d="M170 214 L58 69H282Z" fill="#7dcdf022" stroke={c.blue} strokeWidth="2"/>
    <rect x="83" y="80" width="45" height="33" stroke={c.green} strokeWidth="3" fill="#26465c"/><circle cx="240" cy="112" r="17" stroke={c.green} strokeWidth="3" fill="#26465c"/>
    {[[84,80],[128,113],[240,95],[257,112]].map(([x,y],i)=><circle key={i} cx={x} cy={y} r="4" fill={c.amber}/>)}
    <Bot x={170} y={214}/><rect x="339" y="35" width="270" height="219" rx="12" fill={c.panel} stroke={c.muted}/>
    <path d="M357 182H591" stroke={c.muted} strokeWidth="2"/>
    <path d="M357 182l25 -3 13 -25 12 28 24 -4 13 -60 15 64 24 -9 14 -36 15 45 34 -4 17 -18 13 22h15" stroke={c.amber} strokeWidth="4" fill="none"/>
    <g fill={c.amber}>{[0,1,2,3,4,5,6].map((i)=><circle key={i} cx={377+i*31} cy={77+(i%3)*15} r={3+i%3}/>)}</g>
    <text x="474" y="227" fill={c.ink} textAnchor="middle" fontSize="19">Piezo · concept</text>
   </g>:<g data-diagram-feature="sensor-fusion">
    <rect x="30" y="32" width="205" height="98" rx="11" fill={c.panel} stroke={c.blue}/>
    <path d="M53 105L108 54L160 105L201 62" fill="none" stroke={c.blue} strokeWidth="3"/>{[53,108,160,201].map((x,i)=><circle key={i} cx={x} cy={[105,54,105,62][i]} r="5" fill={c.ink}/>)}
    <rect x="30" y="160" width="205" height="98" rx="11" fill={c.panel} stroke={c.amber}/><rect x="72" y="179" width="55" height="55" fill="none" stroke={c.amber} strokeWidth="3"/><circle cx="176" cy="209" r="25" fill="none" stroke={c.amber} strokeWidth="3"/>
    <path d="M235 81L315 133M235 209L315 157" stroke={c.muted} strokeWidth="3" fill="none"/>
    <rect x="315" y="100" width="113" height="90" rx="18" fill="#284c55" stroke={c.green} strokeWidth="2"/>{[0,1,2].map(i=><path key={i} d={`M335 ${122+i*23}H408`} stroke={c.green} strokeWidth="3"/>)}
    <path d="M428 145H478m-12 -10l12 10l-12 10" stroke={c.green} strokeWidth="3" fill="none"/><Bot x={545} y={145}/>
   </g>}
  </svg>
  <div className="industry-concept-notes" aria-label="Illustration explanation">{item.notes.map(([marker,label])=><div key={marker}><bdi>{marker}</bdi><span><PersianText text={label}/></span></div>)}</div>
  <figcaption>تصویر آموزشی مفهومی؛ نه عکس یا بازسازی محصول تجاری و نه داده اندازه‌گیری‌شده.</figcaption>
 </figure>
}
