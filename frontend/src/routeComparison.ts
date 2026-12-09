type Cell = [number, number];
export type Scenario = "furnished" | "open" | "blocked";
export type SearchResult = {
  algorithm:"astar"|"dijkstra";
  status:"found"|"no_path";
  path:Cell[];
  explored:Cell[];
  cost:number|null;
  expanded_count:number;
};
export type Comparison = {
  scenario:Scenario;
  columns:number;
  rows:number;
  start:Cell;
  goal:Cell;
  blocked:Cell[];
  movement:"cardinal";
  cost_unit:"grid_cells";
  results:[SearchResult,SearchResult];
};

const record=(value:unknown):value is Record<string,unknown>=>
  typeof value==="object"&&value!==null&&!Array.isArray(value);
const integer=(value:unknown,min:number,max:number):value is number=>
  typeof value==="number"&&Number.isInteger(value)&&value>=min&&value<=max;
const cellKey=([x,y]:Cell)=>x+":"+y;

/** Check the contract needed to display the Python result, without running a second search. */
export function isRouteComparison(value:unknown,scenario:Scenario):value is Comparison{
  if(!record(value)||value.scenario!==scenario||value.movement!=="cardinal"||value.cost_unit!=="grid_cells")return false;
  const {columns,rows,start,goal,blocked,results}=value;
  if(!integer(columns,1,64)||!integer(rows,1,64))return false;
  const size=columns*rows;
  const cell=(candidate:unknown):candidate is Cell=>Array.isArray(candidate)&&candidate.length===2&&
    integer(candidate[0],0,columns-1)&&integer(candidate[1],0,rows-1);
  function cells(input:unknown):Set<string>|null{
    if(!Array.isArray(input)||input.length>size)return null;
    const keys=new Set<string>();
    for(const entry of input){
      if(!cell(entry))return null;
      const key=cellKey(entry);
      if(keys.has(key))return null;
      keys.add(key);
    }
    return keys;
  }
  if(!cell(start)||!cell(goal)||!Array.isArray(results)||results.length!==2)return false;
  const startKey=cellKey(start),goalKey=cellKey(goal),walls=cells(blocked);
  if(!walls||walls.has(startKey)||walls.has(goalKey))return false;
  function search(input:unknown,algorithm:SearchResult["algorithm"]):input is SearchResult{
    if(!record(input)||input.algorithm!==algorithm)return false;
    const {path,explored,expanded_count,status,cost}=input;
    const visited=cells(explored),route=cells(path);
    if(!visited||!route||!Array.isArray(explored)||!Array.isArray(path)||
       !integer(expanded_count,1,size)||expanded_count!==visited.size||
       cellKey(explored[0])!==startKey||
       [...visited,...route].some(key=>walls!.has(key)))return false;
    if(status==="no_path")return cost===null&&route.size===0&&!visited.has(goalKey);
    if(status!=="found"||!visited.has(goalKey)||!integer(cost,0,size-1)||
       cost!==route.size-1||cellKey(path[0])!==startKey||cellKey(path.at(-1))!==goalKey)return false;
    return path.every(([x,y]:Cell,i)=>i===0||Math.abs(x-path[i-1][0])+Math.abs(y-path[i-1][1])===1);
  }
  const [astar,dijkstra]=results;
  return search(astar,"astar")&&search(dijkstra,"dijkstra")&&astar.status===dijkstra.status&&astar.cost===dijkstra.cost;
}
