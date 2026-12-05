import type { SimulationSnapshot } from "../types";

export default function SensorConsole({snapshot}:{snapshot:SimulationSnapshot}){
  const valid=snapshot.sensors.range.filter(r=>r.valid&&Number.isFinite(r.distance_m)&&r.distance_m>=0);
  const hits=valid.filter(r=>r.hit);
  const front=valid.filter(r=>Math.abs(Math.atan2(Math.sin(r.angle_rad),Math.cos(r.angle_rad)))<=Math.PI/6);
  const min=(r:typeof valid)=>r.length?Math.min(...r.map(x=>x.distance_m)):null;
  const closest=min(valid),ahead=min(front);
  // Auto-scale from measured data, not an invented sensor range.
  const extent=Math.max(1,...valid.map(r=>r.distance_m));
  const path=(hit:boolean)=>valid.filter(r=>r.hit===hit).map(r=>{
    const distance=r.distance_m/extent*63;
    return "M80 80L"+(80+Math.sin(r.angle_rad)*distance).toFixed(2)+" "+(80-Math.cos(r.angle_rad)*distance).toFixed(2);
  }).join(" ");
  const {pose,linear_velocity_mps:v,angular_velocity_rps:w}=snapshot.robot;
  const fmt=(n:number|null)=>n===null?"—":n.toFixed(2)+" m";
  const recent=snapshot.events.slice(-2).reverse();
  return <aside className="sensor-console" aria-label="Live sensor console" dir="ltr">
    <div className="sensor-console-heading"><strong>LiDAR / TELEMETRY</strong><span>PYTHON · <b aria-label="Sensor console tick">{snapshot.tick}</b></span></div>
    <div className="sensor-console-grid">
      <svg viewBox="0 0 160 160" aria-label="Measured robot-relative range scan" role="img">
        {[21,42,63].map(r=><circle key={r} cx="80" cy="80" r={r} fill="none" stroke="#68829b" strokeOpacity=".38"/>)}
        <path d="M17 80H143M80 17V143" stroke="#68829b" strokeOpacity=".5" strokeDasharray="3 4"/>
        <path d={path(false)} fill="none" stroke="#79c6ec" strokeWidth=".8" opacity=".66"/>
        <path d={path(true)} fill="none" stroke="#efbd7c" strokeWidth="1.1"/>
        <circle cx="80" cy="80" r="5" fill="#ecf1f8"/>
        <path d="M80 72L76 78H84Z" fill="#fff4b0"/>
        <text x="80" y="12" textAnchor="middle" fill="#c6d6e8" fontSize="9">FRONT</text>
        <text x="80" y="155" textAnchor="middle" fill="#c6d6e8" fontSize="9">{extent.toFixed(1)} m scale</text>
      </svg>
      <dl>
        <div><dt>Beams / valid</dt><dd aria-label="Sensor beam counts">{snapshot.sensors.range.length} / {valid.length}</dd></div>
        <div><dt>Hit returns</dt><dd>{hits.length}</dd></div>
        <div><dt>Min range</dt><dd aria-label="Minimum measured range">{fmt(closest)}</dd></div>
        <div><dt>Front ±30°</dt><dd>{fmt(ahead)}</dd></div>
      </dl>
    </div>
    <div className="sensor-console-legend"><span>■ Hit</span><span>■ Other valid range</span></div>
    <div className="sensor-console-motion">
      <span>XY <b>{pose.x.toFixed(2)}, {pose.y.toFixed(2)} m</b></span>
      <span>θ <b>{(pose.heading*180/Math.PI).toFixed(1)}°</b></span>
      <span>v <b>{v.toFixed(2)} m/s</b></span>
      <span>ω <b>{w.toFixed(2)} rad/s</b></span>
    </div>
    <div className="sensor-console-events" aria-label="Latest Python events">{recent.length?recent.map((e,i)=><div key={i}><span>T{e.tick}</span> {e.type}</div>):<div>No events yet</div>}</div>
    <small lang="fa" dir="rtl">اسکن واقعی شبیه‌ساز · مختصات از موتور · نه SLAM مستقل</small>
  </aside>;
}
