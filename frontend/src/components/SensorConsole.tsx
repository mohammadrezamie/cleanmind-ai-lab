import type { SimulationSnapshot } from "../types";

export default function SensorConsole({snapshot,selectedBeam,onDecisions}:{snapshot:SimulationSnapshot;selectedBeam?:number;onDecisions?:()=>void}){
  const valid=snapshot.sensors.range.filter(r=>r.valid&&Number.isFinite(r.distance_m)&&r.distance_m>=0);
  const hits=valid.filter(r=>r.hit);
  const front=valid.filter(r=>Math.abs(Math.atan2(Math.sin(r.angle_rad),Math.cos(r.angle_rad)))<=Math.PI/6);
  const min=(r:typeof valid)=>r.length?Math.min(...r.map(x=>x.distance_m)):null;
  const closest=min(valid),ahead=min(front),nearestHit=min(hits);
  const config=snapshot.sensors.range_config;
  const fixed=!!config&&Number.isFinite(config.max_range_m)&&config.max_range_m>0;
  const extent=fixed?config!.max_range_m:Math.max(1,...valid.map(r=>r.distance_m));
  const beam=selectedBeam===undefined?undefined:snapshot.sensors.range[selectedBeam];
  const selected=beam?.valid&&Number.isFinite(beam.distance_m)?beam:undefined;
  const path=(hit:boolean)=>valid.filter(r=>r.hit===hit).map(r=>{
    const distance=Math.min(1,r.distance_m/extent)*63;
    return "M80 80L"+(80+Math.sin(r.angle_rad)*distance).toFixed(2)+" "+(80-Math.cos(r.angle_rad)*distance).toFixed(2);
  }).join(" ");
  const {pose,linear_velocity_mps:v,angular_velocity_rps:w}=snapshot.robot;
  const fmt=(n:number|null)=>n===null?"—":n.toFixed(2)+" m";
  const recent=snapshot.events.slice(-2).reverse();
  return <aside className="sensor-console" aria-label="Live sensor console" dir="ltr">
    <div className="sensor-console-heading"><strong>LiDAR / TELEMETRY</strong><span>PYTHON · <b aria-label="Sensor console tick">{snapshot.tick}</b></span>{onDecisions&&<button type="button" className="console-switch" aria-label="Show decision console" onClick={onDecisions}>AI</button>}</div>
    <div className="sensor-console-grid">
      <svg viewBox="0 0 160 160" aria-label="Measured robot-relative range scan" role="img">
        {[21,42,63].map(r=><circle key={r} cx="80" cy="80" r={r} fill="none" stroke="#68829b" strokeOpacity=".38"/>)}
        <path d="M17 80H143M80 17V143" stroke="#68829b" strokeOpacity=".5" strokeDasharray="3 4"/>
        <path d={path(false)} fill="none" stroke="#79c6ec" strokeWidth=".8" opacity=".66"/>
        <path d={path(true)} fill="none" stroke="#efbd7c" strokeWidth="1.1"/>
        {selected&&<line x1="80" y1="80" x2={80+Math.sin(selected.angle_rad)*Math.min(1,selected.distance_m/extent)*63} y2={80-Math.cos(selected.angle_rad)*Math.min(1,selected.distance_m/extent)*63} stroke="#fff4b0" strokeWidth="2"/>}
        <circle cx="80" cy="80" r="5" fill="#ecf1f8"/>
        <path d="M80 72L76 78H84Z" fill="#fff4b0"/>
        <text x="80" y="12" textAnchor="middle" fill="#c6d6e8" fontSize="9">FRONT</text>
        <text x="80" y="155" textAnchor="middle" fill="#c6d6e8" fontSize="9" aria-label="Range scan scale">{extent.toFixed(1)} m {fixed?"fixed":"auto"}</text>
      </svg>
      <dl>
        <div><dt>Beams / valid</dt><dd aria-label="Sensor beam counts">{snapshot.sensors.range.length} / {valid.length}</dd></div>
        <div><dt>Hit returns</dt><dd>{hits.length}</dd></div>
        <div><dt>Min range</dt><dd aria-label="Minimum measured range">{fmt(closest)}</dd></div>
        <div><dt>Front ±30° range</dt><dd>{fmt(ahead)}</dd></div>
        <div><dt>Nearest hit</dt><dd aria-label="Nearest obstacle hit">{fmt(nearestHit)}</dd></div>
      </dl>
    </div>
    <div className="sensor-console-legend"><span>■ Obstacle hit</span><span>■ Boundary / no hit</span></div>
    {config&&<div className="sensor-console-config" aria-label="Sensor configuration">Range {config.max_range_m.toFixed(1)} m · σ {config.noise_std_m.toFixed(3)} m</div>}
    {selected&&<div className="sensor-console-selected" aria-label="Selected raw beam">#{selectedBeam} · {(selected.angle_rad*180/Math.PI).toFixed(1)}° · {selected.distance_m.toFixed(3)} m · {selected.hit?"HIT":"NO HIT"}</div>}
    <div className="sensor-console-motion">
      <span>XY <b>{pose.x.toFixed(2)}, {pose.y.toFixed(2)} m</b></span>
      <span>θ <b>{(pose.heading*180/Math.PI).toFixed(1)}°</b></span>
      <span>v <b>{v.toFixed(2)} m/s</b></span>
      <span>ω <b>{w.toFixed(2)} rad/s</b></span>
    </div>
    <div className="sensor-console-events" aria-label="Latest Python events">{recent.length?recent.map((e,i)=><div key={i}><span>T{e.tick}</span> {e.type}</div>):<div>No events yet</div>}</div>
    <small lang="fa" dir="rtl">اسکن دوبعدی شبیه‌ساز؛ مرز اتاق الزاماً hit نیست. موقعیت از موتور، نه SLAM مستقل.</small>
  </aside>;
}
