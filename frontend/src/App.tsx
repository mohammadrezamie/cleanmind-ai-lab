import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Battery,
  CheckCircle2,
  CircleHelp,
  Code2,
  Cpu,
  Pause,
  Play,
  RotateCcw,
  StepForward,
  Wifi,
  WifiOff
} from "lucide-react";
import RoomScene from "./components/RoomScene";
import OccupancyMap from "./components/OccupancyMap";
import { connectSessionStream, createSession, fetchAlgorithmSource, sendCommand } from "./api";
import type { AlgorithmSource, SimulationCommand, SimulationSnapshot } from "./types";

function Metric({
  label,
  value,
  unit,
  detail
}: {
  label: string;
  value: string;
  unit?: string;
  detail?: string;
}) {
  return (
    <div className="metric-card">
      <span className="metric-label">{label}</span>
      <strong>{value}<small>{unit}</small></strong>
      {detail ? <span className="metric-detail">{detail}</span> : null}
    </div>
  );
}

export default function App() {
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [snapshot, setSnapshot] = useState<SimulationSnapshot | null>(null);
  const [source, setSource] = useState<AlgorithmSource | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [connected, setConnected] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sourceBusy, setSourceBusy] = useState(false);
  const [target, setTarget] = useState<[number, number]>([10, 5]);

  useEffect(() => {
    let disposed = false;
    let socket: WebSocket | null = null;

    async function initialize() {
      try {
        const [session, algorithmSource] = await Promise.all([
          createSession(7),
          fetchAlgorithmSource()
        ]);
        if (disposed) return;
        setSessionId(session.session_id);
        setSnapshot(session.snapshot);
        setSource(algorithmSource);
        socket = connectSessionStream(
          session.session_id,
          (nextSnapshot) => setSnapshot((previous) =>
            !previous || nextSnapshot.sequence > previous.sequence ? nextSnapshot : previous),
          () => setConnected(false)
        );
        socket.onopen = () => setConnected(true);
        socket.onclose = () => setConnected(false);
      } catch (reason) {
        if (!disposed) {
          setError(reason instanceof Error ? reason.message : "Could not initialize the lab");
        }
      }
    }

    void initialize();
    return () => {
      disposed = true;
      socket?.close();
    };
  }, []);

  async function command(name: SimulationCommand, options: { target?: [number, number] } = {}) {
    if (!sessionId || busy) return;
    setBusy(true);
    setError(null);
    try {
      const next = await sendCommand(sessionId, name, options);
      setSnapshot((previous) => !previous || next.sequence > previous.sequence ? next : previous);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Command failed");
    } finally {
      setBusy(false);
    }
  }

  async function selectSource(id: string) {
    setSourceBusy(true);
    try {
      setSource(await fetchAlgorithmSource(id));
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Source loading failed");
    } finally {
      setSourceBusy(false);
    }
  }

  const sourceLines = useMemo(() => source?.code.split("\n") ?? [], [source]);
  const metrics = snapshot?.metrics;
  const pose = snapshot?.robot.pose;

  return (
    <div className="app-shell" lang="en" dir="rtl">
      <header className="topbar">
        <div className="brand-lockup">
          <div className="brand-mark"><Activity size={19} strokeWidth={2.2} /></div>
          <div>
            <div className="brand-name">CLEANMIND <span>AI LAB</span></div>
            <div className="brand-subtitle">AUTONOMOUS ROBOTICS / INTERACTIVE STUDY</div>
          </div>
        </div>
        <div className="topbar-center">
          <span className="course-chip">ARTIFICIAL INTELLIGENCE & DIGITAL TRANSFORMATION</span>
        </div>
        <div className="connection-state">
          {connected ? <Wifi size={15} /> : <WifiOff size={15} />}
          <span>{connected ? "PYTHON ENGINE CONNECTED" : "CONNECTING TO PYTHON"}</span>
          <i className={connected ? "status-dot online" : "status-dot"} />
        </div>
      </header>

      <main className="main-layout">
        <section className="simulation-column">
          <div className="section-heading">
            <div>
              <span className="eyebrow">01 / LIVE ENVIRONMENT</span>
              <h1>Inside the robot's world.</h1>
              <p>Every movement is produced by the Python simulation engine.</p>
            </div>
            <div className="scene-state">
              <span className="live-indicator" />
              {snapshot?.running ? "SIMULATION RUNNING" : "SIMULATION PAUSED"}
            </div>
          </div>

          <div className="scene-frame">
            <div className="scene-toolbar">
              <span><span className="toolbar-square" /> {snapshot?.scenario === "moving-room" ? "MOVING CART CHALLENGE" : "BASELINE ROOM"} / 8.0 × 6.0 M</span>
              <span>ORBIT · ZOOM · INSPECT</span>
            </div>
            <RoomScene snapshot={snapshot} />
            <div className="scene-legend">
              <span><i className="legend-dot robot-dot" /> ROBOT</span>
              <span><i className="legend-dot sensor-dot" /> RANGE SENSOR</span>
              <span><i className="legend-dot clean-dot" /> CLEANED AREA</span>
              <span><i className="legend-dot obstacle-dot" /> OBSTACLE</span>
            </div>
          </div>

          <div className="control-bar">
            <div className="transport-controls">
              <select aria-label="Simulation scenario" value={snapshot?.scenario ?? "baseline-room"} disabled={!snapshot || busy || !connected}
                onChange={event => void command(event.target.value === "moving-room" ? "moving_room" : "static_room")}
                style={{ background: "#121e29", color: "var(--text)", border: "1px solid var(--line)", borderRadius: 6, padding: 8 }}>
                <option value="baseline-room">Static room</option>
                <option value="moving-room">Moving cart</option>
              </select>
              <button
                className="control-button primary"
                onClick={() => void command(snapshot?.running ? "pause" : "start")}
                disabled={!snapshot || busy}
                aria-label={snapshot?.running ? "Pause simulation" : "Start simulation"}
              >
                {snapshot?.running ? <Pause size={16} /> : <Play size={16} fill="currentColor" />}
                {snapshot?.running ? "PAUSE" : "START MISSION"}
              </button>
              <button className="control-button" onClick={() => void command("single_step")} disabled={!snapshot || busy}>
                <StepForward size={16} /> STEP
              </button>
              <button className="icon-button" onClick={() => void command("reset")} disabled={!snapshot || busy} aria-label="Reset simulation">
                <RotateCcw size={16} />
              </button>
            </div>
            <div className="simulation-readout">
              <span>TICK <b>{snapshot?.tick ?? "—"}</b></span>
              <span>SIM TIME <b>{(snapshot?.simulation_time_s ?? 0).toFixed(1)}s</b></span>
              <span>SEED <b>{snapshot?.seed ?? "—"}</b></span>
            </div>
          </div>

          {snapshot?.scenario === "moving-room" && <div className="inspector-card" aria-label="Moving obstacle metrics" style={{marginTop: 12}}><h3>Dynamic environment</h3><p>Cart time: {snapshot.dynamic_environment.cart_time_s.toFixed(1)} s · Cart yields: {snapshot.dynamic_environment.cart_yields} · Robot collision guards: {snapshot.dynamic_environment.robot_guard_events}</p><p className="algorithm-description">The cart follows a deterministic crossing path. Its simulator-only yield guard is counted separately; a yield is not evidence that the robot avoided the obstacle autonomously.</p></div>}
          {error ? <div className="error-banner"><CircleHelp size={15} /> {error}</div> : null}

          <div className="metrics-grid">
            <Metric label="COVERAGE" value={(metrics?.coverage_percent ?? 0).toFixed(1)} unit="%" detail={(snapshot?.coverage.cleaned_cell_count ?? 0) + " cells cleaned"} />
            <Metric label="DISTANCE" value={(metrics?.distance_travelled_m ?? 0).toFixed(2)} unit="m" detail="Accumulated path length" />
            <Metric label="BATTERY" value={(metrics?.battery_percent ?? 100).toFixed(1)} unit="%" detail={(metrics?.energy_used_percent ?? 0).toFixed(2) + "% energy used"} />
            <Metric label="BLOCKED MOTION" value={String(metrics?.blocked_motion_events ?? 0)} detail="Collision guard activations" />
          </div>
        </section>

        <aside className="inspector-column">
          <section className="inspector-card robot-status-card">
            <div className="card-heading">
              <span className="eyebrow">02 / ROBOT TELEMETRY</span>
              <span className="card-icon"><Cpu size={16} /></span>
            </div>
            <div className="robot-status-title">
              <div>
                <h2>CleanBot / Unit 01</h2>
                <span className="muted-copy">{snapshot?.active_behaviour === "dwa_local" ? "DWA local controller" : snapshot?.active_behaviour === "systematic_coverage" ? "Systematic coverage controller" : snapshot?.active_behaviour === "astar_navigation" ? "A* waypoint controller" : "Reactive baseline controller"}</span>
              </div>
              <span className="ready-chip"><CheckCircle2 size={12} /> READY</span>
            </div>
            <div className="pose-grid">
              <div><span>POSITION X</span><strong>{pose?.x.toFixed(2) ?? "—"} <small>m</small></strong></div>
              <div><span>POSITION Y</span><strong>{pose?.y.toFixed(2) ?? "—"} <small>m</small></strong></div>
              <div><span>HEADING</span><strong>{((pose?.heading ?? 0) * 180 / Math.PI).toFixed(1)}<small>°</small></strong></div>
              <div><span>LINEAR SPEED</span><strong>{(snapshot?.robot.linear_velocity_mps ?? 0).toFixed(2)}<small>m/s</small></strong></div>
            </div>
            <div className="battery-track">
              <div className="battery-label"><span><Battery size={14} /> ENERGY RESERVE</span><b>{(metrics?.battery_percent ?? 100).toFixed(1)}%</b></div>
              <div className="battery-bar"><span style={{ width: (metrics?.battery_percent ?? 100) + "%" }} /></div>
            </div>
          </section>

          <section className="inspector-card sensor-card">
            <div className="card-heading">
              <span className="eyebrow">03 / SENSOR ARRAY</span>
              <span className="sensor-count">{snapshot?.sensors.range.length ?? 0} BEAMS</span>
            </div>
            <div className="sensor-summary">
              <div className="sensor-orb"><Activity size={18} /></div>
              <div><strong>360° Range Sensor</strong><span>Ray-cast distance observations</span></div>
            </div>
            <div className="sensor-bars">
              {(snapshot?.sensors.range ?? []).slice(0, 12).map((reading, index) => (
                <div className="sensor-bar-item" key={index}>
                  <span>{Math.round(reading.angle_rad * 180 / Math.PI)}°</span>
                  <div className="sensor-bar-track"><i style={{ width: Math.min(100, reading.distance_m / 4 * 100) + "%" }} className={reading.hit ? "hit" : ""} /></div>
                  <b>{reading.distance_m.toFixed(1)}</b>
                </div>
              ))}
            </div>
          </section>

          {snapshot ? (
            <OccupancyMap snapshot={snapshot} target={target} onTarget={setTarget}
              disabled={busy || !connected} onPlan={() => { void command("navigate", { target }); void selectSource("astar"); }}
              onBaseline={() => { void command("baseline"); void selectSource("baseline-reactive-avoidance"); }}
              onCoverage={() => { void command("coverage"); void selectSource("systematic-coverage"); }}
              onDwa={() => { void command("dwa", { target }); void selectSource("dwa"); }} />
          ) : null}

          <section className="inspector-card algorithm-card">
            <div className="card-heading">
              <span className="eyebrow">04 / PYTHON SOURCE</span>
              <span className="python-tag"><Code2 size={12} /> PYTHON</span>
            </div>
            <label className="source-select">Algorithm source
              <select aria-label="Algorithm source" value={source?.id ?? "baseline-reactive-avoidance"} disabled={sourceBusy || !source} onChange={(event) => void selectSource(event.target.value)}>
                <option value="baseline-reactive-avoidance">Reactive baseline</option>
                <option value="occupancy-grid">Occupancy-grid mapping</option>
                <option value="astar">A* path search</option>
                <option value="systematic-coverage">Systematic coverage</option>
                <option value="dwa">Dynamic Window Approach</option>
              </select>
            </label>
            <h2>{source?.id === "dwa" ? "Dynamic Window Approach" : source?.id === "systematic-coverage" ? "Systematic coverage" : source?.id === "astar" ? "A* path search" : source?.id === "occupancy-grid" ? "Occupancy-grid mapping" : "Reactive range-based baseline"}</h2>
            <p className="algorithm-description">{source?.explanation ?? "Loading the executed Python source…"}</p>
            <div className="source-meta">
              <span>{source?.path ?? "simulation.py"}</span>
              <span>{source ? "L" + source.line_start + "–" + source.line_end : "…"}</span>
            </div>
            <div className="code-window">
              <pre>
                {sourceLines.map((line, index) => (
                  <span className="code-line" key={index}>
                    <i>{(source?.line_start ?? 1) + index}</i>
                    <code>{line || " "}</code>
                  </span>
                ))}
              </pre>
            </div>
            <div className="code-footnote">
              <CheckCircle2 size={13} /> This is the actual Python method used by the simulation.
            </div>
          </section>

          <div className="inspector-footer">
            <span>PHASE 3 / MAPPING + NAVIGATION</span>
            <span>BUILD 0.2.0</span>
          </div>
        </aside>
      </main>

      <footer className="app-footer">
        <span>CLEANMIND AI LAB <b>·</b> A PYTHON-DRIVEN AUTONOMY EXPERIMENT</span>
        <span>LOCAL SIMULATION <b>·</b> NO CLOUD AI REQUIRED</span>
      </footer>
    </div>
  );
}
