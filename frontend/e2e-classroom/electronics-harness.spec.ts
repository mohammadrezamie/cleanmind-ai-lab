import {expect,test} from "@playwright/test";

test("the six schematic wire bundles meet their rendered ports and terminals",async({page,baseURL},info)=>{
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
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(sequence.locator('[aria-current="step"]')).toHaveAttribute("data-part","board");
  await expect(canvas).toHaveAttribute("data-robot-motor-driver-rendered","true");
  await expect(canvas).toHaveAttribute("data-robot-power-stage-rendered","true");
  const gap=async(a:string,b:string)=>{
    const pair=await Promise.all([a,b].map(name=>canvas.getAttribute(name)));
    if(pair.some(value=>!value))return Infinity;
    const [x,y]=pair.map(value=>value!.split(",").map(Number));
    return Math.hypot(...x.map((v,i)=>v-y[i]));
  };
  for(const name of ["power","left","right","lidar","blower","brush"]){
    await expect.poll(()=>gap("data-robot-port-"+name,"data-robot-harness-"+name+"-start")).toBeLessThan(1e-6);
    await expect.poll(()=>gap("data-robot-terminal-"+name+"-world","data-robot-harness-"+name+"-end")).toBeLessThan(1e-6);
  }
  await page.screenshot({path:info.outputPath("guided-electronics-harness.png"),animations:"disabled"});
  await page.keyboard.press("ArrowLeft");
  await expect(sequence.locator('[aria-current="step"]')).toHaveAttribute("data-part","battery");
  await expect(canvas).toHaveAttribute("data-robot-battery-protection-rendered","true");
  expect(external).toEqual([]);expect(errors).toEqual([]);
});
