import {createContext} from "react";

type SimulationFocus={active:boolean;busy:boolean;toggle:()=>Promise<void>};
export const SimulationFocusContext=createContext<SimulationFocus|null>(null);
