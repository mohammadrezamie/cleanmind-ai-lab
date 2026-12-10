import type {SimulationSnapshot} from "../types";

type Decision=NonNullable<SimulationSnapshot["local_planner"]["decision"]>;

/** Summarize exactly the Python candidate array, never select a new command. */
export function decisionEvidence(decision:Decision|null){
  const candidates=decision?.candidates??[];
  const accepted=candidates.filter(c=>c.score!==null).length;
  const index=decision?.selected??null;
  const selected=index!==null&&Number.isInteger(index)&&index>=0&&index<candidates.length
    &&candidates[index].score!==null?candidates[index]:null;
  return {candidates,accepted,rejected:candidates.length-accepted,selected,index:selected?index:null,
    maxLinear:Math.max(.05,...candidates.map(c=>Math.abs(c.linear))),
    maxAngular:Math.max(.1,...candidates.map(c=>Math.abs(c.angular)))};
}

/** The transport sequence counts every delivery, including paused heartbeats.
 * Inspect only the current measured decision and physical step; identical
 * paused deliveries must not dismiss the user's selection. */
export function decisionInspectionKey(snapshot:SimulationSnapshot|null):string|null{
  if(!snapshot||snapshot.running||!snapshot.local_planner.decision?.candidates.length)return null;
  return JSON.stringify([snapshot.seed,snapshot.scenario,snapshot.room_layout,
    snapshot.active_behaviour,snapshot.tick,snapshot.simulation_time_s,
    snapshot.robot.pose,snapshot.robot.battery_percent,
    snapshot.local_planner.status,snapshot.local_planner.goal,snapshot.local_planner.decision]);
}
