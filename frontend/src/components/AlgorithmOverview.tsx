import "./algorithmOverview.css";

// Visual keys explain each method's role; they are not simulated results.
const methods=[
  {id:"sense",name:"Occupancy Grid",fa:"نقشه‌سازی",detail:"پرتو سنسور → احتمال اشغال",rule:"L′ = clip(L + ΔL, −4, 4)"},
  {id:"react",name:"Reactive",fa:"حرکت واکنشی",detail:"فاصله کم → چرخش",rule:"d_front < 0.72 m"},
  {id:"cover",name:"Coverage",fa:"پوشش نظافت",detail:"انتخاب سلول آزادِ نظافت‌نشده",rule:"U = R ∖ S"},
  {id:"path",name:"A*",fa:"مسیریابی",detail:"هزینه مسیر + تخمین تا هدف",rule:"f(n) = g(n) + h(n)"},
  {id:"dwa",name:"DWA",fa:"کنترل محلی",detail:"ارزیابی سرعت خطی و زاویه‌ای مجاز",rule:"u* = argmax J(u), u ∈ A"},
  {id:"battery",name:"Battery Mission",fa:"مدیریت انرژی",detail:"مسیر معلوم و ذخیره کافی؛ بازگشت",rule:"0 < B ≤ 20%, B ≥ E_return"},
  {id:"mission",name:"Integrated Mission",fa:"مأموریت خودمختار",detail:"هماهنگی نقشه، مسیر و انرژی",rule:"No admissible u → (0, 0)"}
] as const;

function MethodDiagram({id}:{id:string}){
  return <svg viewBox="0 0 160 76" aria-hidden="true" focusable="false" className="algorithm-mini-diagram">
    {id==="sense"?<g>{Array.from({length:24},(_,i)=><rect key={i} x={17+i%8*16} y={14+Math.floor(i/8)*16} width={14} height={14} rx={2} fill={i===5||i===13||i===14?"#efb16e":i<10?"#304353":"#3f827a"}/>)}<circle cx="58" cy="51" r="6" fill="#ecf7f3"/></g>
    :id==="react"?<g><rect x="111" y="12" width="17" height="52" rx="3" fill="#efb16e"/><circle cx="61" cy="39" r="13" fill="#6cc9b5"/><path d="M75 39 H100 M83 39 Q95 16 73 13 L80 7 M73 13 L83 18" fill="none" stroke="#bce9df" strokeWidth="3" strokeLinecap="round"/></g>
    :id==="cover"?<g><rect x="23" y="9" width="114" height="58" rx="5" fill="#203849" stroke="#3b6373"/><path d="M33 19 H126 V31 H33 V43 H126 V55 H33" fill="none" stroke="#7ee0c3" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/><circle cx="33" cy="55" r="5" fill="#fff"/></g>
    :id==="path"?<g><rect x="63" y="13" width="36" height="37" rx="3" fill="#efb16e"/><path d="M23 27 H48 V61 H120 V27 H138" stroke="#9cdcf0" strokeWidth="4" fill="none" strokeLinejoin="round"/><circle cx="23" cy="27" r="5" fill="#6cc9b5"/><circle cx="138" cy="27" r="6" fill="#f3d87a"/></g>
    :id==="dwa"?<g><circle cx="37" cy="38" r="9" fill="#6cc9b5"/>{[10,24,38,52,66].map((y,i)=><path key={y} d={`M46 38 Q85 38 132 ${y}`} stroke={i===1?"#7ee0c3":"#587185"} strokeWidth={i===1?4:2} fill="none"/>)}<rect x="116" y="39" width="19" height="22" rx="3" fill="#efb16e"/></g>
    :id==="battery"?<g><rect x="112" y="17" width="30" height="43" rx="4" fill="#30536a" stroke="#78bcd5"/><path d="M130 23 L121 39 H129 L124 52 L136 35 H128Z" fill="#f3d87a"/><circle cx="27" cy="49" r="11" fill="#6cc9b5"/><path d="M40 49 Q69 16 101 38" stroke="#7ee0c3" strokeWidth="3" fill="none" strokeDasharray="5 4"/><path d="M95 31 L103 38 L93 40" fill="none" stroke="#7ee0c3" strokeWidth="3"/></g>
    :<g>{[22,80,138].map((x,i)=><g key={x}><circle cx={x} cy="38" r="15" fill={i===1?"#47768a":"#3f827a"}/><path d={i===0?"M15 38 h14 M22 31 v14":i===1?"M73 44 l14 -12 M80 32 h7 v7":"M132 38 l4 4 8 -9"} stroke="#f4faf8" strokeWidth="2.5" fill="none" strokeLinecap="round"/></g>)}<path d="M38 38 H64 M96 38 H122" stroke="#8bbecb" strokeWidth="2" strokeDasharray="4 3"/></g>}
  </svg>;
}

export default function AlgorithmOverview(){
  return <main className="deck-stage algorithm-overview-stage" aria-label="Algorithm overview" lang="fa" dir="rtl">
    <h1>الگوریتم‌های ربات هوشمند</h1>
    <div className="algorithm-overview-grid" aria-label="Seven algorithm roles">
      {methods.map(method=><article key={method.id} className="algorithm-overview-item" data-method={method.id}>
        <MethodDiagram id={method.id}/><div><h2>{method.fa}</h2><bdi className="algorithm-method-name" dir="ltr">{method.name}</bdi><p>{method.detail}</p><bdi dir="ltr" className="algorithm-rule" aria-label="Key algorithm relation">{method.rule}</bdi></div>
      </article>)}
    </div>
    <p className="algorithm-overview-note">هوش مصنوعی کلاسیک: جست‌وجو، تخمین و کنترل · روابط منتخب مدل؛ A مجموعه فرمان‌های مجاز است</p>
  </main>;
}
