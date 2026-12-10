import type {SimulationSnapshot} from "../types";

/** Presentation-only status from the current snapshot, not an inferred
 * motion command or a model of battery chemistry. */
export function robotReadout(snapshot:SimulationSnapshot){
  const battery=Math.max(0,Math.min(100,snapshot.robot.battery_percent));
  const phase=snapshot.battery_mission.phase;
  const local=snapshot.local_planner.status;
  const supervisor=snapshot.local_supervisor?.mode;
  const mode=phase==="charging"?"charging":
    local==="waiting_for_clearance"||supervisor==="waiting_for_clearance"?"waiting":
    phase==="blocked"||["blocked","dynamic_wait_timeout","collision_guard","recovery_timeout"].includes(local)?"blocked":
    phase==="returning"?"returning":snapshot.running?"active":"paused";
  const batteryColor=battery<=snapshot.battery_mission.low_threshold?"#efbd7c":"#85e0b3";
  const statusColor={charging:"#85e0b3",waiting:"#f5d48e",blocked:"#f58b8b",returning:"#a8c9ff",active:"#63d9ca",paused:"#a3b4c7"}[mode];
  return {battery,fraction:battery/100,batteryColor,mode,statusColor};
}
export const liveTrim={inner:.76,outer:.82,headingRear:.64,headingTip:.73} as const;
