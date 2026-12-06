import type { SimulationSnapshot } from "../types";

type Reading = {label:string; value:string; unit?:string};
const fixed=(n:number|null,digits=2)=>n===null?"—":n.toFixed(digits);
const phases:Record<string,string>={idle:"آماده",cleaning:"نظافت",returning:"بازگشت",charging:"شارژ",complete:"پایان ناحیه",blocked:"توقف"};
const routes:Record<string,string>={idle:"آماده",found:"یافت شد",arrived:"رسید",no_path:"بدون مسیر",invalid_endpoint:"مقصد نامعتبر",no_reachable_goal:"بدون مقصد",blocked:"مسدود"};
function readings(id:string,s:SimulationSnapshot):Reading[]{
  const b=s.battery_mission;
  const n=s.navigation;
  const c=s.coverage;
  const decision=s.local_planner.decision;
  const winner=decision?.selected!=null?decision.candidates[decision.selected]:undefined;
  switch(id){
    case "astar":return [{label:"وضعیت مسیر",value:routes[n.status]??n.status},{label:"هزینه برنامه",value:fixed(n.cost_m),unit:n.cost_m===null?undefined:"m"}];
    case "occupancy-grid":return [{label:"اسکن",value:String(s.occupancy.scan_count)},{label:"آزاد / اشغال",value:s.occupancy.counts.free+" / "+s.occupancy.counts.occupied}];
    case "systematic-coverage":return [{label:"سلول تمیز / قابل نظافت",value:c.cleaned_cell_count+" / "+c.cleanable_cell_count},{label:"پوشش شبیه‌ساز",value:s.metrics.coverage_percent.toFixed(1),unit:"%"}];
    case "battery-mission":return [{label:"باتری",value:fixed(s.robot.battery_percent),unit:"%"},{label:"مرحله",value:phases[b.phase]??b.phase},{label:"ذخیره بازگشت",value:fixed(b.return_estimate),unit:b.return_estimate===null?undefined:"pp"},{label:"شارژ افزوده",value:fixed(b.charged_percent),unit:"pp"}];
    case "integrated-mission":return [{label:"کنترل محلی",value:s.local_supervisor.mode},{label:"تیک بازیابی",value:String(s.local_supervisor.recovery_ticks)},{label:"مسیر",value:routes[n.status]??n.status},{label:"باتری",value:fixed(s.robot.battery_percent),unit:"%"}];
    case "dwa":return winner&&winner.score!==null?[{label:"P / H",value:fixed(winner.progress,3)+" / "+fixed(winner.heading,3)},{label:"C",value:fixed(winner.clearance,3),unit:"m"},{label:"S",value:fixed(winner.speed,3)},{label:"J",value:fixed(winner.score,3)}]:[{label:"گزینه منتخب",value:"ندارد"}];
    default:return [{label:"سرعت خطی",value:fixed(s.robot.linear_velocity_mps,3),unit:"m/s"},{label:"سرعت زاویه‌ای",value:fixed(s.robot.angular_velocity_rps,3),unit:"rad/s"}];
  }
}

/** Read-only projection of the current Python snapshot. pp = percentage points. */
export default function GuidedMathEvidence({id,snapshot}:{id:string;snapshot:SimulationSnapshot}){
  return <dl className="guided-math-readings" dir="rtl" lang="fa" data-tick={snapshot.tick} data-sequence={snapshot.sequence}>
    {readings(id,snapshot).map(r=>{
      const persian=/\p{Script=Arabic}/u.test(r.value);
      return <div key={r.label}><dt>{r.label}</dt><dd><bdi lang={persian?"fa":undefined} dir={persian?"rtl":undefined}>{r.value}{r.unit?" "+r.unit:""}</bdi></dd></div>;
    })}
  </dl>;
}
