import type {BenchmarkResult,SimulationSnapshot} from "../types";

/** Fixed zero-based scale for an entire measured run, not a rescaling
 * animation. Both series always use the same domain. */
export function coverageAxis(frames:BenchmarkResult["frames"]){
  const max=Math.max(0,...frames.flatMap(frame=>frame.snapshots.map(s=>s.metrics.coverage_percent)));
  const upper=[5,10,20,40,60,80,100].find(n=>n>=max)??100;
  return {upper,ticks:Array.from({length:5},(_,i)=>upper*i/4)};
}

/** Differences use reported metrics, never infer an overall winner. */
export function battleDifferences(snapshots:[SimulationSnapshot,SimulationSnapshot]){
  const [a,b]=snapshots.map(s=>s.metrics);
  return {coverage:b.coverage_percent-a.coverage_percent,
    energy:b.energy_used_percent-a.energy_used_percent,
    distance:b.distance_travelled_m-a.distance_travelled_m};
}

/** Recorded centres at the benchmark sample times, not an interpolated path. */
export function replaySamples(frames:BenchmarkResult["frames"],index:number,controller:0|1):[number,number][]{
  return frames.slice(0,index+1).map(frame=>{
    const {x,y}=frame.snapshots[controller].robot.pose;
    return [x,y];
  });
}
