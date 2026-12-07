// Current runtime sequence. The expanded curriculum is defined in docs/FINAL_PRESENTATION_STRUCTURE.md.
export const presenterRoles = ["مقدمه و تاریخچه","بخش تخصصی و آزمایش‌ها","آینده و جمع‌بندی"] as const;
export const storyboard = [
  {id:"opening",name:"Opening",minutes:1.5,speaker:0},
  {id:"agenda",name:"Presentation roadmap",minutes:1,speaker:0},
  {id:"industry",name:"Real-world evolution",minutes:3.5,speaker:0},
  {id:"anatomy",name:"Robot anatomy",minutes:1.5,speaker:1},
  {id:"perception",name:"Perception",minutes:1.5,speaker:1},
  {id:"sensor-atlas",name:"Sensor evolution",minutes:1,speaker:1},
  {id:"occupancy-grid",name:"Occupancy Grid Mapping",minutes:1.5,speaker:1},
  {id:"localization",name:"Localization and SLAM",minutes:1,speaker:1},
  {id:"baseline-reactive-avoidance",name:"Reactive Navigation",minutes:0.5,speaker:1},
  {id:"systematic-coverage",name:"Coverage Path Planning",minutes:1.5,speaker:1},
  {id:"astar",name:"A* Search",minutes:1,speaker:1},
  {id:"dwa",name:"Dynamic Window Approach",minutes:1.5,speaker:1},
  {id:"battery-mission",name:"Battery-Aware Mission Planning",minutes:1.5,speaker:1},
  {id:"integrated-mission",name:"Integrated Autonomous Mission",minutes:1.5,speaker:1},
  {id:"evolution",name:"Algorithm evolution",minutes:0.5,speaker:1},
  {id:"route-tournament",name:"Route planning tournament",minutes:1,speaker:1},
  {id:"battle",name:"Algorithm Battle",minutes:1.5,speaker:1},
  {id:"future",name:"Future of embodied AI",minutes:3.5,speaker:2},
  {id:"conclusion",name:"Conclusion",minutes:2,speaker:2},
  {id:"final-lab",name:"Final live simulation",minutes:2,speaker:1},
  {id:"references",name:"References",minutes:0.5,speaker:2},
  {id:"closing",name:"Thank you",minutes:0,speaker:2},
  {id:"pipeline",name:"Intelligence loop",minutes:0,speaker:null},
  {id:"lab",name:"Live laboratory",minutes:0,speaker:null},
] as const;
export const coreCount = storyboard.filter(chapter=>chapter.speaker!==null).length;
export const totalMinutes = storyboard.reduce((sum,chapter)=>sum+chapter.minutes,0);
export const speakerMinutes = [0,1,2].map(speaker=>storyboard.filter(c=>c.speaker===speaker).reduce((sum,c)=>sum+c.minutes,0));
