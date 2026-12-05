import type { SimulationSnapshot } from "../types";

type Cell = [number, number];

export default function OccupancyMap({ snapshot, target, onTarget, onPlan, onBaseline, onCoverage, onDwa, disabled }: {
  snapshot: SimulationSnapshot; target: Cell; onTarget: (cell: Cell) => void;
  onPlan: () => void; onBaseline: () => void; onCoverage: () => void; onDwa: () => void; disabled: boolean;
}) {
  const map = snapshot.occupancy;
  const navigation = snapshot.navigation;
  const local = snapshot.local_planner;
  const decision = local.decision;
  const winner = decision && decision.selected !== null ? decision.candidates[decision.selected] : null;
  const { x, y } = snapshot.robot.pose;
  const cellSize = map.resolution_m;
  const colors = { unknown: "#263440", free: "#247b74", occupied: "#f5a65b" };
  const cellY = (row: number) => map.rows - row - 0.5;
  const path = navigation.path.map(([col, row]) => (col + 0.5) + "," + cellY(row)).join(" ");
  return (
    <section className="inspector-card occupancy-card">
      <div className="card-heading">
        <span className="eyebrow">INFERRED OCCUPANCY MAP</span>
        <span className="sensor-count">{map.scan_count} SCANS</span>
      </div>
      <svg role="img" aria-label="Sensor-derived occupancy grid" viewBox={`0 0 ${map.columns} ${map.rows}`} className="occupancy-grid">
        {map.states.map((state, index) => (
          <rect key={index} x={index % map.columns} y={map.rows - 1 - Math.floor(index / map.columns)}
            width={1} height={1} fill={colors[state]}
            onClick={() => { if (!disabled) onTarget([index % map.columns, Math.floor(index / map.columns)]); }} />
        ))}
        <g pointerEvents="none">
          {snapshot.coverage_mission.enabled && snapshot.coverage_mission.estimated_swept_cells.map(([col, row]) => <rect key={col + ":" + row} x={col + 0.1} y={map.rows - row - 0.9} width={0.8} height={0.8} fill="#b5f5ca" opacity={0.5} />)}
          {navigation.explored.map(([col, row]) => <rect key={col + ":" + row} x={col} y={map.rows - 1 - row}
            width={1} height={1} fill="#60a5fa" opacity={0.45} />)}
          {navigation.frontier.map(([col, row]) => <rect key={col + ":" + row} x={col} y={map.rows - 1 - row}
            width={1} height={1} fill="#a78bfa" opacity={0.55} />)}
          {path && <polyline points={path} fill="none" stroke="#fff4b0" strokeWidth={0.3} strokeLinecap="round" strokeLinejoin="round" />}
          {navigation.goal && <circle cx={navigation.goal[0] + 0.5} cy={cellY(navigation.goal[1])} r={0.65} fill="#fff4b0" />}
          <rect x={target[0] + 0.05} y={map.rows - 1 - target[1] + 0.05} width={0.9} height={0.9} fill="none" stroke="#fff" strokeWidth={0.12} />
          <circle cx={x / cellSize} cy={map.rows - y / cellSize} r={0.75} fill="#ffffff" stroke="#080d13" strokeWidth={0.2} />
        </g>
      </svg>
      <div className="occupancy-counts">
        <span>Unknown <b>{map.counts.unknown}</b></span>
        <span>Free <b>{map.counts.free}</b></span>
        <span>Occupied <b>{map.counts.occupied}</b></span>
      </div>
      <p className="algorithm-description">Gray: unknown · Teal: free · Amber: occupied · Blue: explored · Violet: frontier · Ivory: route.</p>
      <div className="navigation-controls">
        <h3>A* Navigation</h3>
        <p>Click a cell or enter grid indices. Plan first, then press Start to drive.</p>
        <div className="navigation-inputs">
          <label>Column<input aria-label="Target column" type="number" min={0} max={map.columns - 1} value={target[0]}
            disabled={disabled} onChange={(e) => onTarget([Math.max(0, Math.min(map.columns - 1, Math.trunc(Number(e.target.value) || 0))), target[1]])} /></label>
          <label>Row<input aria-label="Target row" type="number" min={0} max={map.rows - 1} value={target[1]}
            disabled={disabled} onChange={(e) => onTarget([target[0], Math.max(0, Math.min(map.rows - 1, Math.trunc(Number(e.target.value) || 0)))])} /></label>
        </div>
        <div className="navigation-actions">
          <button className="control-button primary" disabled={disabled} onClick={onPlan}>PLAN ROUTE</button>
          <button className="control-button" disabled={disabled} onClick={onBaseline}>REACTIVE MODE</button>
          <button className="control-button" disabled={disabled} onClick={onCoverage}>SYSTEMATIC COVERAGE</button>
          <button className="control-button" disabled={disabled} onClick={onDwa}>DWA LOCAL GOAL</button>
        </div>
        <p role="status" className="navigation-status">Route: {navigation.status.replaceAll("_", " ")} · {navigation.explored.length} expanded · {navigation.cost_m === null ? "—" : navigation.cost_m.toFixed(2) + " m"}</p>
        {local.goal && <div className="coverage-mission" aria-label="DWA decision">
          <h3>Dynamic Window Approach</h3>
          <p>Local status: {local.status} · {decision?.candidates.length ?? 0} velocity candidates · {decision?.candidates.filter(c => c.score === null).length ?? 0} rejected</p>
          {winner && <p>Selected v: {winner.linear.toFixed(3)} m/s · ω: {winner.angular.toFixed(3)} rad/s · score: {winner.score?.toFixed(3)}</p>}
          {winner && <p>Progress: {winner.progress.toFixed(2)} · Heading: {winner.heading.toFixed(2)} · Clearance: {winner.clearance.toFixed(2)} m</p>}
          <p>3D: green selected, blue admissible, red rejected. Each path is a Python prediction, not actual motion. Stationary scan model; no global goal guarantee.</p>
        </div>}
        {snapshot.coverage_mission.enabled && <div className="coverage-mission" aria-label="Coverage mission">
          <p>Targets selected: {snapshot.coverage_mission.targets_selected} · Replans: {snapshot.coverage_mission.replans}</p>
          <p>At last planning decision: {snapshot.coverage_mission.remaining_at_plan} unswept / {snapshot.coverage_mission.reachable_at_plan} reachable centres. Pale green: estimated swept footprint.</p>
        </div>}
        <p className="algorithm-description">Unknown cells are excluded. Map changes trigger replanning; unsafe or exhausted routes stop. Systematic coverage is limited to currently reachable known space, not guaranteed whole-room cleaning.</p>
      </div>
    </section>
  );
}
