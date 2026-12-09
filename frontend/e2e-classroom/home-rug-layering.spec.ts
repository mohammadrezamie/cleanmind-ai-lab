import {expect, test} from "@playwright/test";

test("the furnished rug remains visible above floor finishes and below actual Python coverage", async({page,baseURL},info)=>{
  const origin=new URL(baseURL!).origin;
  const external:string[]=[],errors:string[]=[];
  await page.route(/.*/,route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol)||url.origin===origin)return route.continue();
    external.push(url.href);return route.abort();
  });
  page.on("pageerror",error=>errors.push(error.message));
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(lab.getByLabel("Live room")).toHaveValue("apartment");
  const canvas=lab.locator("canvas");
  for(const name of ["home-rug","home-wood","home-stone","home-tile","home-wall-finish"]){
    await expect(canvas).toHaveAttribute("data-"+name+"-rendered","true");
  }
  await page.screenshot({path:info.outputPath("guided-rug-apartment-3d.png"),animations:"disabled"});
  await lab.getByRole("group",{name:"Room view"}).getByRole("button",{name:"2D",exact:true}).click();
  const plan=lab.getByRole("img",{name:"Actual Python room state in two dimensions"});
  const rug=plan.locator("[data-room-rug=true]");
  await expect(rug).toBeVisible();
  const footprint=rug.locator("[data-apartment-rug=true]");
  for(const [name,value] of Object.entries({x:"1.025",y:"0.845",width:"2.65",height:"1.75"})){
    await expect(footprint).toHaveAttribute(name,value);
  }
  const layered=await plan.evaluate(el=>{
    const rug=el.querySelector("[data-room-rug=true]")!;
    const after=(a:Element,b:Element)=>Boolean(a.compareDocumentPosition(b)&Node.DOCUMENT_POSITION_FOLLOWING);
    return [...el.querySelectorAll("[data-room-zone]")].every(zone=>after(zone,rug))
      && [...el.querySelectorAll("[data-room-coverage=true]")].every(cell=>after(rug,cell));
  });
  expect(layered).toBe(true);
  const step=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="single_step");
  await lab.getByLabel("Step live run").click();
  const actual=await (await step).json();
  expect(actual.tick).toBe(1);
  expect(actual.world.obstacles.some((o:{id:string})=>o.id.includes("rug"))).toBe(false);
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
  await expect(plan.locator("[data-room-coverage=true]")).toHaveCount(actual.coverage.cleaned_cells.length);
  expect(await plan.evaluate(el=>{
    const rug=el.querySelector("[data-room-rug=true]")!;
    return [...el.querySelectorAll("[data-room-coverage=true]")].every(cell=>Boolean(rug.compareDocumentPosition(cell)&Node.DOCUMENT_POSITION_FOLLOWING));
  })).toBe(true);
  await page.screenshot({path:info.outputPath("guided-rug-apartment-2d.png"),animations:"disabled"});
  await lab.getByLabel("Live room").selectOption("iranian-home");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(lab.locator("canvas")).toHaveAttribute("data-home-rug-rendered","true");
  await lab.getByRole("group",{name:"Room view"}).getByRole("button",{name:"2D",exact:true}).click();
  await expect(plan.locator("[data-room-rug=true] > rect").first()).toHaveAttribute("width","2.8");
  await page.screenshot({path:info.outputPath("guided-rug-iranian-home-2d.png"),animations:"disabled"});
  expect(external).toEqual([]);expect(errors).toEqual([]);
});
