import {expect,test} from "@playwright/test";

test("battery lid reveals four modeled cells and both drive modules retain detailed geometry",async({page,baseURL},info)=>{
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
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:/Robot anatomy/}).click();
  const slide=page.getByRole("main",{name:"Robot anatomy"});
  const canvas=slide.locator("canvas");
  const sequence=slide.getByRole("region",{name:"Robot anatomy learning sequence"});
  const lid=()=>canvas.getAttribute("data-robot-battery-lid-height");
  await expect.poll(lid).toBe("0.0975");
  for(let i=0;i<3;i++)await page.keyboard.press("ArrowLeft");
  await expect(sequence.locator('[aria-current="step"]')).toHaveAttribute("data-part","battery");
  await expect.poll(lid).toBe("0.43");
  for(let i=1;i<=4;i++)await expect(canvas).toHaveAttribute("data-robot-battery-cell"+i+"-rendered","true");
  await expect(canvas).toHaveAttribute("data-robot-battery-protection-rendered","true");
  await page.screenshot({path:info.outputPath("guided-battery-cells.png"),animations:"disabled"});
  await page.keyboard.press("ArrowLeft");
  await expect.poll(lid).toBe("0.0975");
  await page.keyboard.press("ArrowLeft");
  await expect(sequence.locator('[aria-current="step"]')).toHaveAttribute("data-part","drive");
  await slide.getByRole("button",{name:"Toggle engineering detail view"}).click();
  await expect(canvas).toHaveAttribute("data-robot-engineering-focus","drive");
  for(const side of ["left","right"])for(const component of ["gearbox","axle","spring"]){
    await expect(canvas).toHaveAttribute("data-robot-"+side+"-"+component+"-rendered","true");
  }
  await page.screenshot({path:info.outputPath("guided-drive-modules.png"),animations:"disabled"});
  expect(external).toEqual([]);expect(errors).toEqual([]);
});
