// The 14 classroom slides follow the agreed 28-minute storyboard.
export const storyboard = [
  {id:"opening",name:"Opening",minutes:1,speaker:0},
  {id:"industry",name:"Real-world evolution",minutes:2,speaker:0},
  {id:"anatomy",name:"Robot anatomy",minutes:2,speaker:0},
  {id:"perception",name:"Perception",minutes:2,speaker:0},
  {id:"occupancy-grid",name:"Occupancy Grid Mapping",minutes:3,speaker:1},
  {id:"localization",name:"Localization and SLAM",minutes:1,speaker:1},
  {id:"baseline-reactive-avoidance",name:"Reactive Navigation",minutes:2,speaker:1},
  {id:"systematic-coverage",name:"Coverage Path Planning",minutes:2,speaker:1},
  {id:"astar",name:"A* Search",minutes:3,speaker:1},
  {id:"dwa",name:"Dynamic Window Approach",minutes:3,speaker:2},
  {id:"battery-mission",name:"Battery-Aware Mission Planning",minutes:2,speaker:2},
  {id:"integrated-mission",name:"Integrated Autonomous Mission",minutes:2,speaker:2},
  {id:"battle",name:"Algorithm Battle",minutes:2,speaker:2},
  {id:"conclusion",name:"Conclusion",minutes:1,speaker:2},
  {id:"pipeline",name:"Intelligence loop",minutes:0,speaker:null},
  {id:"lab",name:"Live laboratory",minutes:0,speaker:null},
] as const;
export const coreCount = storyboard.filter(chapter=>chapter.minutes>0).length;
export const totalMinutes = storyboard.reduce((sum,chapter)=>sum+chapter.minutes,0);
