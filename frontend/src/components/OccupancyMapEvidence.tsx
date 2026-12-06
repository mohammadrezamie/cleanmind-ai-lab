import type { SimulationSnapshot } from "../types";
import "./occupancyMapEvidence.css";

/** Show the authoritative occupancy classification, not cleaning progress or
 * a ground-truth map. Unknown includes cells with insufficient confidence. */
export default function OccupancyMapEvidence({snapshot}:{snapshot:SimulationSnapshot}){
  const grid=snapshot.occupancy;
  const total=grid.columns*grid.rows;
  const rows=[
    {kind:"unknown",label:"نامطمئن",count:grid.counts.unknown,color:"#34434d"},
    {kind:"free",label:"آزاد",count:grid.counts.free,color:"#247b74"},
    {kind:"occupied",label:"اشغال‌شده",count:grid.counts.occupied,color:"#f5a65b"}
  ];
  return <section className="occupancy-evidence" aria-label="Python occupancy map evidence" lang="fa" dir="rtl" data-sequence={snapshot.sequence}>
    <div className="occupancy-evidence-heading"><strong>وضعیت نقشه سنسوری</strong><bdi dir="ltr" aria-label="Map scan count">{grid.scan_count}</bdi><span>اسکن</span></div>
    <div className="occupancy-evidence-bar" dir="ltr" role="img" aria-label={`Grid cells: ${total}; unknown: ${grid.counts.unknown}; free: ${grid.counts.free}; occupied: ${grid.counts.occupied}`}>
      {rows.map(item=><span key={item.kind} data-kind={item.kind} style={{width:total?100*item.count/total+"%":"0%",background:item.color}}/>)}
    </div>
    <div className="occupancy-evidence-counts">{rows.map(item=><div key={item.kind} data-kind={item.kind}><i style={{background:item.color}}/><span>{item.label}</span><bdi dir="ltr">{item.count}</bdi></div>)}</div>
    <div className="occupancy-evidence-foot"><bdi dir="ltr" aria-label="Map resolution">{grid.resolution_m} m/cell</bdi><small>نامطمئن لزوماً به معنی مشاهده‌نشده نیست.</small></div>
  </section>;
}
