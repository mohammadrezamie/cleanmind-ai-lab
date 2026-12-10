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
