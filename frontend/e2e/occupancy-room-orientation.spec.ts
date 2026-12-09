import {expect, test} from "@playwright/test";

test("the guided map and the 2D room use the same Python floor axes",async({page})=>{
  // Guided view controls are intentionally hidden. Exercise the real 2D
  // fallback without depending on the host's available GPU.
  await page.addInitScript(()=>{
    const getContext=HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext=function(this:HTMLCanvasElement,type:string,...args:unknown[]){
      if (type.startsWith("webgl") || type==="experimental-webgl") return null;
      return Reflect.apply(getContext,this,[type,...args]);
    } as typeof getContext;
  });
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/");
  const created=page.waitForResponse(r=>r.url().endsWith("/api/sessions")&&r.request().method()==="POST",{timeout:15_000});
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:/Occupancy Grid Mapping/}).click();
  const {snapshot}=await (await created).json();
  const slide=page.getByRole("main",{name:"Occupancy Grid Mapping"});
  const room=slide.getByRole("img",{name:"Actual Python room state in two dimensions"});
  const map=slide.getByRole("img",{name:"Live inferred map"});
  await expect(map).toBeVisible();
  await expect(room).toBeVisible();
  const pose=snapshot.robot.pose;
  const resolution=snapshot.occupancy.resolution_m;
  expect(pose.y).toBeLessThan(snapshot.world.height_m/2);
  const position=(svg:SVGSVGElement,fill:string)=>{
    const circle=svg.querySelector<SVGCircleElement>("circle[fill='"+fill+"']")!;
    const p=new DOMPoint(circle.cx.baseVal.value,circle.cy.baseVal.value);
    const client=p.matrixTransform(svg.getScreenCTM()!);
    const midpoint=new DOMPoint(svg.viewBox.baseVal.width/2,svg.viewBox.baseVal.height/2).matrixTransform(svg.getScreenCTM()!);
    return {x:p.x,y:p.y,above:client.y<midpoint.y,left:client.x<midpoint.x};
  };
  const roomPoint=await room.evaluate(position,"#eef0e9");
  const mapPoint=await map.evaluate(position,"white");
  expect(roomPoint.x).toBeCloseTo(pose.x);
  expect(roomPoint.y).toBeCloseTo(pose.y);
  expect(mapPoint.x*resolution).toBeCloseTo(roomPoint.x);
  expect(mapPoint.y*resolution).toBeCloseTo(roomPoint.y);
  expect(mapPoint.above).toBe(roomPoint.above);
  expect(mapPoint.left).toBe(roomPoint.left);
  const cell=(col:number,row:number)=>map.locator(":scope > rect").nth(row*snapshot.occupancy.columns+col);
  await expect(cell(0,0)).toHaveAttribute("y","0");
  await expect(cell(2,3)).toHaveAttribute("x","2");
  await expect(cell(2,3)).toHaveAttribute("y","3");
});

test("the simulator maps clicks and the Python path in the same row order",async({page})=>{
  await page.goto("/?view=lab");
  const map=page.getByRole("img",{name:"Sensor-derived occupancy grid"});
  await expect(map).toBeVisible();
  const columns=await map.evaluate(el=>(el as unknown as SVGSVGElement).viewBox.baseVal.width);
  const target=map.locator(":scope > rect").nth(5*columns+10);
  await page.getByLabel("Target row").fill("3");
  await target.click();
  await expect(page.getByLabel("Target column")).toHaveValue("10");
  await expect(page.getByLabel("Target row")).toHaveValue("5");
  await expect(target).toHaveAttribute("x","10");
  expect(await target.getAttribute("y")).toBe("5");
  const planned=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="navigate");
  await page.getByRole("button",{name:"PLAN ROUTE",exact:true}).click();
  const snapshot=await (await planned).json();
  expect(snapshot.navigation.status).toBe("found");
  expect(snapshot.navigation.path.at(-1)).toEqual([10,5]);
  await expect(map.locator("polyline")).toHaveAttribute("points",
    snapshot.navigation.path.map(([col,row]:[number,number])=>`${col+.5},${row+.5}`).join(" "));
});
