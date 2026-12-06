import type { SimulationSnapshot } from "../types";
import "./astarSearchEvidence.css";

/** Display the most recently returned Python search result. This is not a
 * frontend A* implementation or a time-resolved replay of queue operations. */
export default function AstarSearchEvidence({snapshot}:{snapshot:SimulationSnapshot}){
  const n=snapshot.navigation;
  const counts=[
    {label:"بررسی‌شده",kind:"expanded",value:n.explored.length},
    {label:"جبهه جست‌وجو",kind:"frontier",value:n.frontier.length},
    {label:"سلول‌های مسیر",kind:"route",value:n.path.length}
  ];
  const status:Record<string,string>={found:"مسیر پیدا شد",arrived:"رسیدن به هدف",no_path:"مسیری پیدا نشد",invalid_endpoint:"مبدأ یا مقصد نامعتبر",idle:"در انتظار برنامه‌ریزی",blocked:"حرکت مسدود شد",no_reachable_goal:"مقصد قابل‌دسترسی پیدا نشد"};
  return <section className="astar-evidence" aria-label="Python A-star search evidence" lang="fa" dir="rtl" data-sequence={snapshot.sequence}>
    <div className="astar-evidence-heading"><strong>نتیجه جست‌وجوی پایتون</strong><bdi dir="ltr">Tick {snapshot.tick}</bdi></div>
    <div className="astar-evidence-counts">{counts.map(item=><div key={item.kind} data-kind={item.kind}><bdi dir="ltr">{item.value}</bdi><span>{item.label}</span></div>)}</div>
    <div className="astar-evidence-status"><span aria-label="A-star route status" data-status={n.status}>{status[n.status]??n.status}</span><bdi dir="ltr" aria-label="A-star planned cost">{n.cost_m===null?"—":n.cost_m.toFixed(2)+" m"}</bdi></div>
    <small>هزینه مسیر روی شبکه؛ شمارنده‌ها نتیجه جست‌وجو هستند، نه پویانمایی اجرای صف.</small>
  </section>;
}
