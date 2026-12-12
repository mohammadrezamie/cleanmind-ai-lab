import { useState } from "react";
import "./projectedBibliography.css";

const groups = [
  { title:"مبانی علمی الگوریتم‌ها", subtitle:"مقاله‌های پایه و مرور علمی", entries:[
    ["R1","Hart, Nilsson & Raphael (1968)","A Formal Basis for the Heuristic Determination of Minimum Cost Paths","https://doi.org/10.1109/TSSC.1968.300136"],
    ["R2","Fox, Burgard & Thrun (1997)","The Dynamic Window Approach to Collision Avoidance","https://publications.ri.cmu.edu/the-dynamic-window-approach-to-collision-avoidance"],
    ["R3","Choset (2000)","Coverage of Known Spaces: The Boustrophedon Cellular Decomposition","https://doi.org/10.1023/A:1008958800904"],
    ["R4","Galceran & Carreras (2013)","A Survey on Coverage Path Planning for Robotics","https://doi.org/10.1016/j.robot.2013.09.004"],
    ["R5","Durrant-Whyte & Bailey (2006)","Simultaneous Localization and Mapping: Part I","https://doi.org/10.1109/MRA.2006.1638022"],
  ]},
  { title:"تاریخچه و محصولات واقعی", subtitle:"آرشیو تاریخی و منابع رسمی سازندگان", entries:[
    ["R6","Electrolux Group","Design timeline","https://www.electroluxgroup.com/en/design-timeline-12568/"],
    ["R7","iRobot (2002)","Roomba launch: bumper, wall and cliff sensing","https://media.irobot.com/2002-09-18-iRobot-Introduces-Roomba-Intelligent-FloorVac-The-First-Automatic-Floor-Cleaner-In-The-U-S"],
    ["R8","Roborock","Q5 Pro: PreciSense LiDAR","https://global.roborock.com/pages/roborock-q5-pro"],
    ["R9","Dyson","360 Vis Nav technology introduction","https://www.dyson.com/discover/innovation/new-machines/dyson-launches-most-powerful-robot-vacuum"],
    ["R10","ECOVACS","DEEBOT X2 OMNI technology","https://www.ecovacs.com/us/campaign/deebot-x2"],
  ]},
  { title:"رباتیک امروز و آینده", subtitle:"مستندات فنی و پژوهش‌های هوش مصنوعی", entries:[
    ["R11","ROS Navigation2","Navigation plugins: A*, Dijkstra, DWB, RPP, MPPI","https://docs.nav2.org/rolling/configuration_and_development/navigation_plugins/"],
    ["R12","ROS Navigation2","Docking server","https://docs.nav2.org/jazzy/configuration_and_development/configuration_guide/core_servers/configuring_docking_server/"],
    ["R13","Samsung","Home appliances meet AI and software","https://news.samsung.com/global/editorial-the-evolving-era-of-home-appliances-meets-ai-and-software"],
    ["R14","Roborock","Saros Z70","https://global.roborock.com/pages/roborock-saros-z70"],
    ["R15","Google DeepMind","Gemini Robotics: Vision-language-action and embodied reasoning","https://deepmind.google/models/gemini-robotics/"],
  ]},
  { title:"حسگرها و یادگیری", subtitle:"فناوری تجاری و مسیر پژوهش", entries:[
    ["R16","Roborock","S7 MaxV: ReactiveAI 2.0","https://global.roborock.com/pages/roborock-s7-maxv"],
    ["R17","Samsung","Bespoke AI launch: deep neural network recognition","https://news.samsung.com/global/samsung-introduces-latest-home-appliance-lineup-featuring-enhanced-connectivity-and-ai-capabilities-at-the-welcome-to-bespoke-ai-global-launch-event"],
    ["R18","Dreame","Aqua10 Ultra Roller: reinforcement-learning training","https://global.dreametech.com/products/aqua10-ultra-roller-complete"],
    ["R19","Roborock Support","S7 series: ultrasonic carpet recognition","https://support.roborock.com/hc/en-us/articles/900005476166-Can-robot-cleaner-stop-mopping-the-carpet-automatically"],
    ["R20","Byoung Chul Ko (2026)","Sensing the Action: Rethinking Sensor Modalities and Multi-Modal Fusion in Vision–Language–Action Models for Robotic Manipulation","https://doi.org/10.3390/s26113541"],
  ]},
] as const;

export default function ReferencesChapter({guidedStep}:{guidedStep?:number}={}){
  const [manual,setManual]=useState(0);
  const index=guidedStep??manual;
  const group=groups[index];
  return <main className="deck-stage references-stage" aria-label="References">
    <h1 lang="fa">منابع و مراجع</h1>
    <div className="reference-heading"><h2>{group.title}</h2><p>{group.subtitle}</p></div>
    {guidedStep===undefined&&<div className="future-tabs">{groups.map((g,i)=><button className="deck-button" key={g.title} aria-pressed={i===index} onClick={()=>setManual(i)}>{g.title}</button>)}</div>}
    <ol className="reference-list" dir="ltr" lang="en" aria-label="Bibliography entries">{group.entries.map(([id,author,title,url])=><li key={id}><bdi>{id}</bdi><div><strong>{author}</strong>{guidedStep===undefined?<a href={url} target="_blank" rel="noreferrer">{title}</a>:<span className="reference-title">{title}</span>}</div></li>)}</ol>
    {guidedStep===undefined&&<p className="reference-note">عنوان و اطلاعات منابع آفلاین در دسترس است؛ بازکردن لینک‌ها اختیاری و نیازمند اینترنت است.</p>}
  </main>;
}
