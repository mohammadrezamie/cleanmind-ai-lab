import {test,expect} from "@playwright/test";
import {coverageAxis,battleDifferences} from "../src/components/battleEvidence";
import type {SimulationSnapshot,BenchmarkResult} from "../src/types";

const snapshot=(coverage_percent:number,energy_used_percent=0,distance_travelled_m=0)=>({metrics:{coverage_percent,energy_used_percent,distance_travelled_m}} as SimulationSnapshot);
const frame=(a:number,b:number)=>({time_s:0,snapshots:[snapshot(a),snapshot(b)]} as BenchmarkResult["frames"][number]);
test("comparison scale is shared, zero-based and stable across the whole run",()=>{
  expect(coverageAxis([])).toEqual({upper:5,ticks:[0,1.25,2.5,3.75,5]});
  expect(coverageAxis([frame(0,0),frame(4.96,5.05)]).upper).toBe(10);
  expect(coverageAxis([frame(87,100)]).upper).toBe(100);
  expect(coverageAxis([frame(7,8),frame(2,3)])).toEqual(coverageAxis([frame(2,3),frame(8,7)]));
});
test("metric differences keep signs and never rank a controller",()=>{
  expect(battleDifferences([snapshot(8,3,6),snapshot(5,2,9)])).toEqual({coverage:-3,energy:-1,distance:3});
});
