import type { PartId } from "./RobotReveal";

const landmarks = [
  { id: "lidar", label: "لیدار", part: "lidar", side: "left", y: 51, assembled: 119, callout: 59, anchor: 335, color: "#7ce1cf" },
  { id: "shell", label: "پوسته", part: "shell", side: "right", y: 110, assembled: 156, callout: 121, anchor: 525, color: "#e1ecf5" },
  { id: "board", label: "برد کنترل", part: "board", side: "left", y: 175, assembled: 191, callout: 148, anchor: 279, color: "#9ce5a2" },
  { id: "wiring", label: "سیم‌کشی", part: "board", side: "right", y: 222, assembled: 215, callout: 188, anchor: 491, color: "#e7a9ff" },
  { id: "battery", label: "باتری", part: "battery", side: "right", y: 255, assembled: 244, callout: 259, anchor: 495, color: "#f7ca83" },
  { id: "bin", label: "مخزن گردوغبار", part: "bin", side: "left", y: 296, assembled: 262, callout: 256, anchor: 270, color: "#9cddf4" },
  { id: "drive", label: "چرخ‌ها", part: "drive", side: "left", y: 350, assembled: 287, callout: 357, anchor: 246, color: "#b9c9de" },
  { id: "intake", label: "ورودی مکش", part: "drive", side: "right", y: 404, assembled: 326, callout: 368, anchor: 462, color: "#7ee4d7" },
] as const;

type Landmark = typeof landmarks[number];
function Shape({ id, cutaway }: { id: Landmark["id"]; cutaway: boolean }) {
  switch (id) {
    case "lidar":
      return <><rect x="331" y="-13" width="82" height="22" rx="8"/><path d="M342 -4h60M350 10h43"/></>;
    case "shell":
      return <><path d={cutaway ? "M225 13q10-25 46-29h204q22 0 42 13l-39 16Z" : "M220 8q18-24 57-28h190q40 4 58 28l-13 12H233Z"}/><path d="M237 7h235"/></>;
    case "board":
      return <><path d="M274-14h125l15 11-16 17H277Z"/><rect x="301" y="-9" width="25" height="17" rx="3"/><path d="M327 0h22m8-5h32m-32 10h25"/></>;
    case "wiring":
      return <><path d="M315-13c33 2 32 17 74 17h45q26 0 33-15h20m-172 3c31 1 36 18 74 18h45q26 0 34-15h19"/><rect x="486" y="-14" width="17" height="13" rx="3"/></>;
    case "battery":
      return <><rect x="401" y="-14" width="104" height="28" rx="6"/><path d="M427-10v20m23-20v20m23-20v20m35-15h7v10h-7"/></>;
    case "bin":
      return <><path d="M263-13h112l-12 26h-92Z"/><path d="M279-5h67m0 0v13m-8-13v13m-8-13v13m-8-13v13"/></>;
    case "drive":
      return <><path d="M215 0h310"/><rect x="226" y="-16" width="49" height="35" rx="10"/><rect x="472" y="-16" width="49" height="35" rx="10"/><path d="M237-8v20m11-20v20m11-20v20m224-20v20m11-20v20m11-20v20"/></>;
    case "intake":
      return <><rect x="315" y="-14" width="150" height="27" rx="8"/><path d="M341 0h95m-82-9v18m18-18v18m18-18v18m18-18v18m18-18v18M389 29V17m-6 7 6-7 6 7"/></>;
  }
}

/** Labeled side schematic, not a physical section or scale drawing. */
export function RobotClassroomSchematic({ progress, selected, cutaway }: { progress: number; selected: PartId | null; cutaway: boolean }) {
  const displacement = cutaway ? 0 : Math.max(0, Math.min(1, progress));
  const position = (item: Landmark) => item.assembled + (item.y - item.assembled) * displacement;
  const isActive = (item: Landmark) => selected === item.part || (selected === "battery" && item.id === "wiring");
  const pose = cutaway ? "cutaway" : displacement < .01 ? "assembled" : displacement > .99 ? "exploded" : "transition";
  return <div className="classroom-anatomy-schematic" role="img" aria-label="Simplified vacuum component diagram" aria-description="An educational side schematic, not to scale, showing LiDAR and shell above the controller and wiring, with the battery and dust bin above the wheels and underside intake.">
    <svg aria-hidden="true" focusable="false" viewBox="0 0 760 458" data-pose={pose} data-selected-part={selected ?? ""}>
      <path d="M371 32v379" className="schematic-guide"/>
      {landmarks.map(item=>{
        const active=isActive(item);
        return <g key={item.id} data-component={item.id} data-highlighted={active} transform={`translate(0 ${position(item)})`} stroke={active ? "#ffe39e" : item.color} className="schematic-component">
          <Shape id={item.id} cutaway={cutaway}/>
        </g>;
      })}
      {landmarks.map(item=>{
        const left=item.side==="left";
        const active=isActive(item);
        const color=active?"#ffe39e":item.color;
        const y=position(item);
        const tip=left?164:590;
        return <g key={item.id} data-callout={item.id} className="schematic-callout">
          <path d={`M${tip} ${item.callout}H${left?192:564}L${item.anchor} ${y}`} stroke={color}/>
          <circle cx={item.anchor} cy={y} r={active?4.5:3.2} fill={color}/>
          <text x={left?84:668} y={item.callout+7} textAnchor="middle" fill={active?"#ffe39e":"#edf5ff"} lang="fa" direction="rtl">{item.label}</text>
        </g>;
      })}
      {!cutaway&&<text x="380" y="448" textAnchor="middle" className="schematic-caption" lang="fa" direction="rtl">
        نمای آموزشی دوبعدی · بدون مقیاس
      </text>}
    </svg>
  </div>;
}
