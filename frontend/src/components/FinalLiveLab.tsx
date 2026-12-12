import { useEffect, useRef, useState } from "react";
import { lessons, type Lesson } from "../algorithmChapters";
import { createSession, connectSessionStream, disposeSession, sendCommand, readSessionPlayback, setSessionPlayback, type PlaybackRate } from "../api";
import type { SimulationSnapshot, SimulationCommand } from "../types";
import RoomScene from "./RoomScene";
import PersianText from "./PersianText";
import SimulationFocusControl from "./SimulationFocusControl";

type RoomChoice = "static" | "moving" | "iranian-home" | "apartment" | "iranian-moving" | "apartment-moving" | "iranian-apartment" | "iranian-apartment-moving";
type Connection = "connecting" | "connected" | "reconnecting" | "disconnected";
const STREAM_RETRY_DELAYS = [350, 900] as const;
const STREAM_FRAME_DEADLINE_MS = 5_000;
const startupTimeout = 8_000;
const LIVE_COMMAND_DEADLINE_MS = 8_000;

const missionPhases:Record<string,string>={idle:"آماده",cleaning:"نظافت",returning:"بازگشت به شارژر",charging:"شارژ",complete:"پایان ناحیه شناخته‌شده",blocked:"توقف ایمن"};
const missionReasons:Record<string,string>={known_region_exhausted:"فضای آزاد شناخته‌شده باقی نمانده",map_unavailable:"نقشه امن کافی نیست",collision_guard:"محافظ برخورد فعال شد",battery_empty:"باتری خالی است",dock_unreachable:"مسیر امن شارژر پیدا نشد",insufficient_reserve:"انرژی کافی برای بازگشت نیست",map_changed:"نقشه تغییر کرد",no_path:"مسیر امن پیدا نشد",dynamic_wait_timeout:"پایان مهلت انتظار برای مسیر امن",local_recovery_blocked:"بازیابی محلی مسدود شد",local_recovery_timeout:"پایان مهلت بازیابی محلی"};

function LiveRun({lesson,room,restart}:{lesson:Lesson;room:RoomChoice;restart:()=>void}){
  const [snapshot,setSnapshot]=useState<SimulationSnapshot|null>(null);
  const [session,setSession]=useState<string|null>(null);
  const [connection,setConnection]=useState<Connection>("connecting");
  const connected=connection==="connected";
  const [startupFailed,setStartupFailed]=useState(false);
  const [busy,setBusy]=useState(false);
  const [playback,setPlayback]=useState<PlaybackRate|null>(1);
  const [checkingPlayback,setCheckingPlayback]=useState(false);
  const [error,setError]=useState("");
  const lock=useRef(false);
  const commandWait=useRef<AbortController|null>(null);
  const playbackWait=useRef<AbortController|null>(null);
  const alive=useRef(false);
  const retryStream=useRef<(() => void)|null>(null);
  const accept=(next:SimulationSnapshot)=>setSnapshot(previous=>!previous||next.sequence>previous.sequence?next:previous);
  useEffect(()=>{
    let disposed=false;
    let startupAbandoned=false;
    let id:string|null=null;
    let socket:WebSocket|null=null;
    let retryTimer:number|undefined;
    let frameTimer:number|undefined;
    let failures=0;
    function dropStream(){
      window.clearTimeout(frameTimer);
      const closing=socket;
      socket=null;
      if(closing){
        closing.onclose=closing.onerror=closing.onmessage=null;
        if(closing.readyState<WebSocket.CLOSING)closing.close();
      }
    }
    function streamLost(){
      dropStream();
      if(disposed||!id)return;
      const delay=STREAM_RETRY_DELAYS[failures++];
      if(delay===undefined){
        setConnection("disconnected");
        return;
      }
      setConnection("reconnecting");
      retryTimer=window.setTimeout(openStream,delay);
    }
    function openStream(){
      retryTimer=undefined;
      if(disposed||!id)return;
      try{
        const watch=()=>{
          window.clearTimeout(frameTimer);
          frameTimer=window.setTimeout(lost,STREAM_FRAME_DEADLINE_MS);
        };
        const lost=()=>{if(!disposed&&socket===current)streamLost();};
        const current=connectSessionStream(id,next=>{
          if(disposed||socket!==current)return;
          failures=0;
          watch();
          accept(next);
          setConnection("connected");
        },lost);
        socket=current;
        current.onclose=lost;
        // An open socket alone cannot confirm Python is still measuring.
        // Paused sessions also deliver frames, so use the same watchdog.
        watch();
      }catch{streamLost();}
    }
    retryStream.current=()=>{
      if(disposed||!id||socket||retryTimer!==undefined)return;
      failures=0;
      setConnection("reconnecting");
      openStream();
    };
    const releaseOwnedSession=()=>{
      const released=id;
      id=null;
      if(released)void disposeSession(released).catch(()=>undefined);
    };
    alive.current=true;
    function failStartup(){
      if(disposed||startupAbandoned)return;
      startupAbandoned=true;
      releaseOwnedSession();
      setStartupFailed(true);
    }
    const startupTimer=window.setTimeout(failStartup,startupTimeout);
    async function prepare(){
      try{
        // The dedicated battery lesson still starts low; the final integrated demo starts with a full charge.
        const initialBattery=lesson.id==="integrated-mission"?100:lesson.initialBattery??100;
        const moving=room==="moving"||room==="iranian-moving"||room==="apartment-moving"||room==="iranian-apartment-moving";
        const layout=room==="iranian-home"||room==="iranian-moving"?"iranian-home":
          room==="apartment"||room==="apartment-moving"?"apartment":
          room==="iranian-apartment"||room==="iranian-apartment-moving"?"iranian-apartment":"baseline";
        const created=await createSession(7,initialBattery,moving,layout);
        id=created.session_id;
        // Observe the response even after the UI deadline so a late-created
        // session can be released without affecting a new attempt.
        if(disposed||startupAbandoned){releaseOwnedSession();return;}
        const prepared=lesson.id==="astar"
          ? await sendCommand(id,"navigate_auto")
          : await sendCommand(id,lesson.prepare,{target:[10,5]});
        if(disposed||startupAbandoned)return;
        accept(prepared);setSession(id);
        openStream();
      }catch{
        failStartup();
      }finally{
        window.clearTimeout(startupTimer);
      }
    }
    void prepare();
    return ()=>{
      disposed=true;alive.current=false;retryStream.current=null;
      commandWait.current?.abort();playbackWait.current?.abort();
      dropStream();
      window.clearTimeout(retryTimer);
      window.clearTimeout(startupTimer);
      releaseOwnedSession();
    };
  },[lesson,room]);
  async function control(command:SimulationCommand){
    if(!session||!connected||lock.current)return;
    const abort=new AbortController();
    commandWait.current=abort;
    let timedOut=false;
    const deadline=window.setTimeout(()=>{
      timedOut=true;
      abort.abort();
    },LIVE_COMMAND_DEADLINE_MS);
    lock.current=true;setBusy(true);setError("");
    try{
      const next=await sendCommand(session,command,{},abort.signal);
      if(alive.current&&!abort.signal.aborted)accept(next);
    }catch(reason){
      if(alive.current){
        // A missing acknowledgement is not proof the Python command failed.
        // Leave the live stream as the source of truth and never repeat a step.
        if(timedOut)setError("پاسخ فرمان نرسید؛ ممکن است اجرا شده باشد. وضعیت زنده را بررسی کنید.");
        else if(!abort.signal.aborted)setError(reason instanceof Error?reason.message:"Command failed");
      }
    }finally{
      window.clearTimeout(deadline);
      if(commandWait.current===abort)commandWait.current=null;
      lock.current=false;
      if(alive.current)setBusy(false);
    }
  }
  async function verifyPlayback(){
    if(!session||!connected||playbackWait.current)return;
    const abort=new AbortController();
    playbackWait.current=abort;
    setCheckingPlayback(true);
    const deadline=window.setTimeout(()=>abort.abort(),LIVE_COMMAND_DEADLINE_MS);
    try{
      const confirmed=await readSessionPlayback(session,abort.signal);
      if(alive.current&&!abort.signal.aborted)setPlayback(confirmed);
    }catch{
      // Keep the rate unknown; only a deliberate GET retry can clear this state.
    }finally{
      window.clearTimeout(deadline);
      if(playbackWait.current===abort)playbackWait.current=null;
      if(alive.current)setCheckingPlayback(false);
    }
  }
  async function changePlayback(rate:PlaybackRate){
    if(!session||!connected||lock.current||playbackWait.current||playback===null||rate===playback)return;
    const abort=new AbortController();
    playbackWait.current=abort;
    const deadline=window.setTimeout(()=>abort.abort(),LIVE_COMMAND_DEADLINE_MS);
    lock.current=true;setBusy(true);setError("");
    let unconfirmed=false;
    try{
      const actual=await setSessionPlayback(session,rate,abort.signal);
      if(alive.current&&!abort.signal.aborted)setPlayback(actual);
      else unconfirmed=true;
    }catch{unconfirmed=true;}
    finally{
      window.clearTimeout(deadline);
      if(playbackWait.current===abort)playbackWait.current=null;
      lock.current=false;
      if(alive.current){
        if(unconfirmed)setPlayback(null);
        setBusy(false);
      }
    }
    // A missing reply does not say whether Python changed the rate. Never
    // repeat the write. Read back the live session without locking controls.
    if(unconfirmed&&alive.current)void verifyPlayback();
  }
  const metrics=snapshot?.metrics;
  const decision=snapshot?.local_planner.decision;
  const phase=snapshot?.battery_mission.phase;
  const reason=snapshot?.battery_mission.reason;
  const isMission=lesson.id==="battery-mission"||lesson.id==="integrated-mission";
  const map=snapshot?.occupancy;
  return <>
    <div className="final-lab-layout">
      <section className="final-lab-inspector">
        <p className="final-lab-status" role="status">
          {connected?<span lang="en" dir="ltr">PYTHON CONNECTED</span>:
            <span lang="fa" dir="rtl">{startupFailed?"آزمایش هنوز آغاز نشده است":
              connection==="disconnected"?"ارتباط قطع شد · آخرین وضعیت":
              connection==="reconnecting"?"تلاش برای اتصال دوباره… · آخرین وضعیت":"در حال اتصال…"}</span>}
        </p>
        <h2 lang="en" dir="ltr">{lesson.title}</h2>
        <p>{lesson.id==="astar" ? <span lang="fa" aria-label="Automatic demo goal"><PersianText text="مقصد آموزشی خودکار از نقشه سنسوری انتخاب می‌شود."/> {snapshot?.navigation.goal&&<bdi dir="ltr">({snapshot.navigation.goal.join(", ")})</bdi>}</span> : <PersianText text={lesson.takeaway}/>}</p>
        <div className="final-lab-transport">
          <button className="deck-primary" aria-label="Toggle live run" disabled={!connected||busy} onClick={()=>void control(snapshot?.running?"pause":"start")}>{snapshot?.running?"توقف":"شروع"}</button>
          <button className="deck-button" aria-label="Step live run" disabled={!connected||busy||snapshot?.running} onClick={()=>void control("single_step")}>یک گام</button>
          <label className="final-lab-playback" title="سرعت نمایش؛ حرکت فیزیکی ربات تغییر نمی‌کند">
            <span>سرعت نمایش</span>
            <select aria-label="Simulation playback speed" dir="ltr" value={playback??""} disabled={!connected||busy||playback===null}
              onChange={event=>void changePlayback(Number(event.target.value) as PlaybackRate)}>
              {playback===null&&<option value="">—</option>}
              <option value={0.5}>0.5×</option><option value={1}>1×</option><option value={2}>2×</option>
            </select>
          </label>
          {connection==="disconnected"&&session&&
            <button type="button" className="deck-button" aria-label="Retry live connection" onClick={()=>retryStream.current?.()}>اتصال دوباره</button>}
        </div>
        {playback===null&&<div className="final-lab-playback">
          <span role={checkingPlayback?"status":"alert"}>{checkingPlayback?"در حال بررسی سرعت نمایش…":"سرعت نمایش تأیید نشد."}</span>
          {!checkingPlayback&&<button type="button" className="deck-button" aria-label="Verify playback speed"
            disabled={!connected} onClick={()=>void verifyPlayback()}>بررسی دوبارهٔ سرعت</button>}
        </div>}
        <dl className="final-lab-metrics" aria-label="Live measured metrics">
          <div><dt>پوشش</dt><dd>{metrics?metrics.coverage_percent.toFixed(1)+"%":"—"}</dd></div>
          <div><dt>باتری</dt><dd>{metrics?metrics.battery_percent.toFixed(1)+"%":"—"}</dd></div>
          <div><dt>مسافت</dt><dd aria-label="Live measured distance">{metrics?metrics.distance_travelled_m.toFixed(2)+" m":"—"}</dd></div>
          <div><dt>زمان شبیه‌سازی</dt><dd>{metrics?metrics.elapsed_time_s.toFixed(1)+" s":"—"}</dd></div>
        </dl>
        <p className="final-lab-tick" dir="ltr">Tick <b aria-label="Live simulation tick">{snapshot?.tick??"—"}</b> · <span aria-label="Live controller">{snapshot?.active_behaviour??"—"}</span></p>
        {snapshot&&<p className="final-lab-detail" dir={isMission?"rtl":"ltr"} aria-label="Algorithm live state">{lesson.id==="occupancy-grid"?`Scans: ${map?.scan_count} · Unknown: ${map?.counts.unknown} · Free: ${map?.counts.free}`:lesson.id==="dwa"?`Candidates: ${decision?.candidates.length??0} · ${snapshot.local_planner.status}`:isMission?`${missionPhases[phase??""]??phase??"—"} · دفعات شارژ: ${snapshot.battery_mission.charge_cycles}${reason?" · "+(missionReasons[reason]??reason):""}`:lesson.id==="astar"?`Route: ${snapshot.navigation.status} · Expanded: ${snapshot.navigation.explored.length}`:`Guards: ${metrics?.blocked_motion_events} · v: ${snapshot.robot.linear_velocity_mps.toFixed(2)} m/s`}</p>}
        {snapshot?.scenario==="moving-room"&&<p className="final-lab-detail" aria-label="Physical moving obstacle telemetry" lang="fa" dir="rtl">مانع فیزیکی متحرک · توقف مانع: <bdi dir="ltr">{snapshot.dynamic_environment.cart_yields}</bdi> · محافظ ربات: <bdi dir="ltr">{snapshot.dynamic_environment.robot_guard_events}</bdi><br/>انتظار ایمن: <bdi dir="ltr">{snapshot.dynamic_environment.wait_s?.toFixed(1)??"—"} s</bdi> · ادامه: <bdi dir="ltr">{snapshot.dynamic_environment.wait_resumes??"—"}</bdi> · توقف: <bdi dir="ltr">{snapshot.dynamic_environment.wait_timeouts??"—"}</bdi> · بازبرنامه‌ریزی: <bdi dir="ltr">{snapshot.dynamic_environment.map_replans??"—"}</bdi></p>}
        {snapshot?.room_layout==="iranian-home"&&<p className="final-lab-room-description">نشیمن و ناهارخوری L‌شکل · فرش قابل عبور</p>}
        {snapshot?.room_layout==="apartment"&&<p className="final-lab-room-description">دو اتاق خواب · حمام و سرویس جدا</p>}
        {snapshot?.room_layout==="iranian-apartment"&&<p className="final-lab-room-description">خانه ایرانی کامل · دو اتاق خواب · حمام و سرویس جدا</p>}
        {startupFailed&&<div className="final-lab-startup-error" lang="fa" dir="rtl">
          <p role="alert">برنامهٔ محلی نتوانست آزمایش را آماده کند. محیط و الگوریتم انتخاب‌شده حفظ شده‌اند.</p>
          <button type="button" className="deck-button" onClick={restart}>دوباره آزمایش را آغاز کن</button>
        </div>}
        {error&&<p role="alert">{error}</p>}
      </section>
      <section className="final-lab-visual" aria-label="Live robot simulation">
        <SimulationFocusControl />
        <RoomScene snapshot={snapshot} telemetry="default"/>
        {lesson.id==="occupancy-grid"&&map&&<svg className="final-lab-map" viewBox={`0 0 ${map.columns} ${map.rows}`} role="img" aria-label="Live inferred occupancy map">
          {map.states.map((state,i)=><rect key={i} x={i%map.columns} y={Math.floor(i/map.columns)} width={1} height={1} fill={state==="free"?"#247b74":state==="occupied"?"#f5a65b":"#263440"}/>)}
        </svg>}
      </section>
    </div>
    <p className="final-lab-limit"><PersianText text={lesson.limitation}/></p>
  </>;
}

export default function FinalLiveLab(){
  const [selected,setSelected]=useState("integrated-mission");
  const [room,setRoom]=useState<RoomChoice>("apartment");
  const [reset,setReset]=useState(0);
  const restart=()=>setReset(value=>value+1);
  const lesson=lessons.find(item=>item.id===selected)!;
  return <main className="deck-stage final-lab-stage" aria-label="Final live simulation">
    <div className="final-lab-heading"><div><p className="deck-kicker" aria-label="Live execution mode">LIVE PYTHON · تصمیم‌گیری در لحظه</p><h1 lang="fa">آزمایشگاه زنده جاروبرقی هوشمند</h1></div><div className="final-lab-selectors">
      <label>الگوریتم<select aria-label="Live algorithm" value={selected} onChange={event=>setSelected(event.target.value)}>{lessons.map(item=><option key={item.id} value={item.id}>{item.title}</option>)}</select></label>
      <label>محیط<select aria-label="Live room" value={room} onChange={event=>setRoom(event.target.value as RoomChoice)}><option value="static">اتاق ثابت</option><option value="moving">مانع متحرک</option><option value="iranian-home">نشیمن ایرانی L‌شکل</option><option value="apartment">آپارتمان کامل</option><option value="iranian-moving">نشیمن ایرانی با مانع متحرک</option><option value="apartment-moving">آپارتمان با مانع متحرک</option><option value="iranian-apartment">خانه ایرانی کامل</option><option value="iranian-apartment-moving">خانه ایرانی کامل با مانع متحرک</option></select></label>
      <button className="deck-button" aria-label="Reset live experiment" onClick={restart}>بازنشانی</button>
    </div></div>
    <LiveRun key={selected+":"+room+":"+reset} lesson={lesson} room={room} restart={restart}/>
  </main>;
}
