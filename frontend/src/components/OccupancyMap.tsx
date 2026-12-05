import type { SimulationSnapshot } from "../types";

export default function OccupancyMap({ snapshot }: { snapshot: SimulationSnapshot }) {
  const map = snapshot.occupancy;
  const { x, y } = snapshot.robot.pose;
  const cellSize = map.resolution_m;
  const colors = { unknown: "#263440", free: "#247b74", occupied: "#f5a65b" };
  return (
    <section className="inspector-card occupancy-card">
      <div className="card-heading">
        <span className="eyebrow">INFERRED OCCUPANCY MAP</span>
        <span className="sensor-count">{map.scan_count} SCANS</span>
      </div>
      <svg role="img" aria-label="Sensor-derived occupancy grid" viewBox={`0 0 ${map.columns} ${map.rows}`} className="occupancy-grid">
        {map.states.map((state, index) => (
          <rect key={index} x={index % map.columns} y={map.rows - 1 - Math.floor(index / map.columns)}
            width={1} height={1} fill={colors[state]} />
        ))}
        <circle cx={x / cellSize} cy={map.rows - y / cellSize} r={0.75} fill="#ffffff" stroke="#080d13" strokeWidth={0.2} />
      </svg>
      <div className="occupancy-counts">
        <span>Unknown <b>{map.counts.unknown}</b></span>
        <span>Free <b>{map.counts.free}</b></span>
        <span>Occupied <b>{map.counts.occupied}</b></span>
      </div>
      <p className="algorithm-description">Gray: unknown · Teal: free · Amber: occupied. Known pose and room bounds; no furniture ground truth is supplied to the mapper.</p>
    </section>
  );
}
