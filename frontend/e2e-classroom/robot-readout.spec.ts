import {test,expect} from "@playwright/test";
import {robotReadout,liveTrim} from "../src/components/robotReadout";
import type {SimulationSnapshot} from "../src/types";

const snapshot=(battery:number,phase:string,local:string,running:boolean)=>({robot:{battery_percent:battery},battery_mission:{phase,low_threshold:20},local_planner:{status:local},running} as SimulationSnapshot);

test("readout uses the current battery and mission status without inferring motion",()=>{
  for(const [phase,status,running,mode] of [
    ["charging","idle",false,"charging"],["returning","waiting_for_clearance",true,"waiting"],
    ["blocked","idle",false,"blocked"],["idle","dynamic_wait_timeout",false,"blocked"],
    ["returning","tracking",true,"returning"],["idle","idle",true,"active"],["idle","idle",false,"paused"]
  ] as const){
    const readout=robotReadout(snapshot(19,phase,status,running));
    expect(readout.mode).toBe(mode);
    expect(readout.fraction).toBe(.19);
    expect(readout.batteryColor).toBe("#efbd7c");
  }
  expect(robotReadout({...snapshot(19,"returning","idle",true),local_supervisor:{enabled:true,mode:"waiting_for_clearance",recovery_ticks:0}}).mode).toBe("waiting");
  expect(robotReadout(snapshot(100,"idle","idle",false)).fraction).toBe(1);
  expect(robotReadout(snapshot(0,"idle","idle",false)).fraction).toBe(0);
  expect(liveTrim.outer).toBeLessThan(1);
  expect(liveTrim.headingTip).toBeLessThan(liveTrim.inner);
});
