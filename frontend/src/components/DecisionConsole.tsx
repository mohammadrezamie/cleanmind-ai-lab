import type {SimulationSnapshot} from "../types";
import {decisionEvidence} from "./decisionEvidence";

const modes:Record<string,string>={ready:"آماده",tracking:"تعقیب هدف",dwa_recovery:"بازیابی محلی",waiting_for_clearance:"انتظار برای فضای آزاد",dynamic_wait_timeout:"پایان مهلت انتظار",blocked:"انسداد",idle:"بدون ارزیابی محلی",arrived:"رسیدن به هدف",collision_guard:"محافظ برخورد",battery_empty:"باتری خالی",recovery_timeout:"پایان مهلت بازیابی"};
const f=(n:number|null,digits=2)=>n===null?"—":n.toFixed(digits);

const reasons:Record<string,string>={scan_clearance:"فاصله کمتر از حد لازم",unknown_space:"خارج از فضای آزاد شناخته‌شده",waypoint_overshoot:"عبور از نقطه هدف",stationary_command:"فرمان بدون حرکت"};

export default function DecisionConsole({snapshot,onSensors,inspected,onInspect}:{snapshot:SimulationSnapshot;onSensors:()=>void;inspected:number|null;onInspect:(index:number|null)=>void}){
  const {candidates,accepted,rejected,selected,index,maxLinear,maxAngular}=decisionEvidence(snapshot.local_planner.decision);
  const x=(w:number)=>90+70*w/maxAngular,y=(v:number)=>116-96*v/maxLinear;
  const status=snapshot.local_planner.status;
  const examined=inspected===null?selected:candidates[inspected];
  const shown=inspected??index;
  return <aside className="sensor-console decision-console" aria-label="Live Python decision console" dir="rtl" lang="fa">
    <div className="sensor-console-heading"><strong>تصمیم کنترل‌کننده</strong><button type="button" className="console-switch" aria-label="Show sensor console" onClick={onSensors}>LiDAR</button></div>
    <p className="decision-state" aria-label="Python decision status" data-status={status}>{modes[status]??status} <bdi dir="ltr">T{snapshot.tick}</bdi></p>
    <svg viewBox="0 0 180 140" role="img" aria-label="Python velocity candidates" style={{direction:"ltr"}}>
      <path d="M20 20V116H160 M90 20V116 M20 68H160" fill="none" stroke="#6989a9" strokeOpacity=".6" strokeDasharray="3 3"/>
      <text x="12" y="12" fill="#c6d6e8" fontSize="10">v (m/s)</text>
      <text x="90" y="136" textAnchor="middle" fill="#c6d6e8" fontSize="10">ω (rad/s)</text>
      <text x="20" y="126" textAnchor="middle" fill="#a7bacd" fontSize="8">{(-maxAngular).toFixed(2)}</text>
      <text x="160" y="126" textAnchor="middle" fill="#a7bacd" fontSize="8">{maxAngular.toFixed(2)}</text>
      <text x="17" y="22" textAnchor="end" fill="#a7bacd" fontSize="8">{maxLinear.toFixed(2)}</text>
      {candidates.map((c,i)=><circle key={i} data-candidate-index={i} data-candidate-state={i===index?"selected":c.score===null?"rejected":"accepted"} cx={x(c.angular)} cy={y(c.linear)} r={i===inspected?6:i===index?5:3} fill={i===index?"#8af0bf":c.score===null?"#f58b8b":"#79c6ec"} stroke={i===inspected?"#e9b5ff":i===index?"#fff":"none"} strokeWidth={1.5}/>)}
    </svg>
    <div className="decision-counts" aria-label="Python candidate counts" dir="ltr">
      <span> <b>{accepted}</b> مجاز</span><span> <b>{rejected}</b> رد</span>
    </div>
    <label className="decision-inspect">بررسی نمونه
      <select aria-label="Inspect Python candidate" dir="ltr" value={inspected??""} disabled={snapshot.running||!candidates.length}
        onChange={event=>onInspect(event.target.value===""?null:Number(event.target.value))}>
        <option value="">Python selected</option>
        {candidates.map((c,i)=><option key={i} value={i}>#{i+1} · {c.score===null?"Rejected":i===index?"Selected":"Accepted"}</option>)}
      </select>
    </label>
    <div className="decision-selection" role="group" aria-label={inspected===null?"Python selected candidate":"Inspected Python candidate"} data-index={shown??"none"}>
      <strong>{inspected!==null?"نمونه در حال بررسی · نه فرمان ربات":selected?"گزینه منتخب پایتون":"بدون گزینه منتخب"}</strong>
      {examined&&<><bdi dir="ltr" data-value="linear">{f(examined.linear)} m/s</bdi><bdi dir="ltr" data-value="angular">{f(examined.angular)} rad/s</bdi><bdi dir="ltr" data-value="clearance">{f(examined.clearance)} m</bdi><bdi dir="ltr" data-value="score">J = {f(examined.score,3)}</bdi>
        <span className="decision-requirement">حد فاصله لازم <bdi dir="ltr" data-value="required-clearance">{f(examined.required_clearance??null)} m</bdi></span>
        {examined.score===null&&<span className="decision-requirement" aria-label="Python rejection reasons">{examined.rejection_reasons?.map(reason=>reasons[reason]??reason).join(" · ")||"دلیل جزئی ثبت نشده"}</span>}
      </>}
    </div>
    <div className="decision-applied" aria-label="Actual Python velocity" dir="ltr">v = {f(snapshot.robot.linear_velocity_mps)} m/s · ω = {f(snapshot.robot.angular_velocity_rps)} rad/s</div>
    <small>قرمز: رد · سبز: منتخب · بنفش: بررسی. فاصله از نقاط اسکن؛ انتخاب لزوماً فرمان نهایی نیست.</small>
    {!candidates.length&&<small>در این گام پنجره محلی ارزیابی نشده است؛ کنترل اسمی یا توقف ممکن است فعال باشد.</small>}
    {snapshot.running&&candidates.length>0&&<small>برای بررسی نمونه‌ها، آزمایش را متوقف کنید.</small>}
  </aside>;
}
