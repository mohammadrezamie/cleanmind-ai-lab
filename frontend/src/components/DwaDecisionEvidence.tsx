import type { SimulationSnapshot } from "../types";
import "./dwaDecisionEvidence.css";

/** Summarize the last actual Python decision, not a second local planner.
 * A non-null score means the candidate passed this model's clearance rule,
 * not that real-world safety is certified. */
export default function DwaDecisionEvidence({snapshot}:{snapshot:SimulationSnapshot}){
  const decision=snapshot.local_planner.decision;
  const total=decision?.candidates.length??0;
  const rejected=decision?.candidates.filter(candidate=>candidate.score===null).length??0;
  const accepted=total-rejected;
  const winner=decision?.selected!=null?decision.candidates[decision.selected]:undefined;
  const selected=winner?.score!=null?1:0;
  const counts=[
    {label:"ردشده",value:rejected,kind:"rejected"},
    {label:"مجازِ دیگر",value:accepted-selected,kind:"accepted"},
    {label:"منتخب",value:selected,kind:"selected"}
  ];
  return <section className="dwa-evidence" aria-label="Python DWA decision evidence" lang="fa" dir="rtl" data-sequence={snapshot.sequence}>
    <div className="dwa-evidence-heading"><strong>تصمیم کنترلر پایتون</strong><bdi dir="ltr">Tick {snapshot.tick}</bdi></div>
    {!decision?<p>هنوز تصمیمی از کنترلر دریافت نشده است.</p>:<>
      <div className="dwa-evidence-counts">{counts.map(item=><div key={item.kind} data-kind={item.kind}><bdi dir="ltr">{item.value}</bdi><span>{item.label}</span></div>)}</div>
      <div className="dwa-evidence-bar" dir="ltr" role="img" aria-label={`Candidates: ${total}; rejected: ${rejected}; other accepted: ${accepted-selected}; selected: ${selected}`}>
        {counts.map(item=><span key={item.kind} data-kind={item.kind} style={{width:total?100*item.value/total+"%":"0%"}}/>)}
      </div>
      {selected===1&&winner?<p className="dwa-evidence-winner" dir="ltr">v = {winner.linear.toFixed(2)} m/s · ω = {winner.angular.toFixed(2)} rad/s · J = {winner.score?.toFixed(2)}</p>:<p>مسیر مجازی برای انتخاب وجود ندارد.</p>}
    </>}
    <small>مجاز یعنی عبور از شرط فاصله در مدل؛ نه تضمین ایمنی واقعی.</small>
  </section>;
}
