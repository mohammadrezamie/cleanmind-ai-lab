import {useContext} from "react";
import {Maximize, X} from "lucide-react";
import {SimulationFocusContext} from "./SimulationFocusContext";
import "./simulationFocusControl.css";

export default function SimulationFocusControl(){
  const focus=useContext(SimulationFocusContext);
  if(!focus)return null;
  const Icon=focus.active?X:Maximize;
  return <button type="button" className="deck-button final-lab-focus-toggle" aria-label="Toggle simulation fullscreen"
    aria-pressed={focus.active} disabled={focus.busy} onClick={()=>void focus.toggle()}>
    <Icon size={17} aria-hidden="true"/>
    {focus.active?"خروج از شبیه‌سازی تمام‌صفحه":"شبیه‌سازی تمام‌صفحه"}
  </button>;
}
