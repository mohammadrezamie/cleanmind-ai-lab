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

export type BenchmarkOptions={duration_s:number;moving_cart:boolean;initial_battery_percent:number};
const record=(v:unknown):v is Record<string,unknown>=>typeof v==="object"&&v!==null&&!Array.isArray(v);
const finite=(v:unknown):v is number=>typeof v==="number"&&Number.isFinite(v);
const nonnegative=(v:unknown):v is number=>finite(v)&&v>=0;
const point=(v:unknown):boolean=>Array.isArray(v)&&v.length===2&&v.every(finite);

/** Check the replay envelope and primary rendering/readout fields. Not a
 * second simulator or a proof that all underlying sensor values are valid. */
export function hasBenchmarkEvidence(value:unknown,options:BenchmarkOptions):value is BenchmarkResult{
  if(!record(value)||value.seed!==7||value.duration_s!==options.duration_s||
    value.initial_battery_percent!==options.initial_battery_percent||
    value.scenario!==(options.moving_cart?"moving-room":"baseline-room")||
    value.dt_s!==.1||value.sample_interval_s!==1||value.beam_count!==180||value.noise_std_m!==0||
    !Array.isArray(value.controllers)||value.controllers.length!==2||
    value.controllers[0]!=="baseline"||value.controllers[1]!=="integrated_mission"||
    !Array.isArray(value.frames)||value.frames.length!==options.duration_s+1)return false;
  return value.frames.every((frame,i)=>{
    if(!record(frame)||frame.time_s!==i||!Array.isArray(frame.snapshots)||frame.snapshots.length!==2)return false;
    return frame.snapshots.every(s=>{
      if(!record(s)||s.seed!==7||s.scenario!==value.scenario||s.sequence!==i*10||
        typeof s.running!=="boolean"||!record(s.robot)||!record(s.robot.pose)||
        ![s.robot.pose.x,s.robot.pose.y,s.robot.pose.heading].every(finite)||
        !finite(s.robot.radius_m)||s.robot.radius_m<=0||
        !nonnegative(s.robot.battery_percent)||s.robot.battery_percent>100||
        !record(s.metrics)||!record(s.coverage)||!record(s.world)||
        !record(s.occupancy)||!record(s.sensors)||!record(s.local_planner)||
        !record(s.navigation)||!record(s.battery_mission)||!record(s.local_supervisor)||
        !record(s.dynamic_environment)||!Array.isArray(s.events))return false;
      const m=s.metrics,c=s.coverage;
      return nonnegative(m.coverage_percent)&&m.coverage_percent<=100&&
        [m.distance_travelled_m,m.energy_used_percent,m.elapsed_time_s,m.blocked_motion_events].every(nonnegative)&&
        (m.elapsed_time_s as number)<=i+1e-6&&
        finite(c.resolution_m)&&c.resolution_m>0&&Array.isArray(c.cleaned_cells)&&c.cleaned_cells.every(point)&&
        c.cleaned_cell_count===c.cleaned_cells.length&&nonnegative(c.cleanable_cell_count)&&
        c.cleaned_cells.length<=c.cleanable_cell_count&&
        finite(s.world.width_m)&&s.world.width_m>0&&finite(s.world.height_m)&&s.world.height_m>0&&
        Array.isArray(s.world.obstacles)&&record(s.world.dock)&&Array.isArray(s.sensors.range)&&
        Array.isArray(s.navigation.path)&&finite(s.occupancy.resolution_m)&&s.occupancy.resolution_m>0&&
        [s.dynamic_environment.cart_yields,s.battery_mission.charge_cycles,s.local_supervisor.recovery_ticks].every(nonnegative);
    });
  });
}
