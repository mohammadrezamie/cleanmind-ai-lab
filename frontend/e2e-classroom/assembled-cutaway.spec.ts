import {expect, test} from "@playwright/test";

for(const viewport of [{width:1280,height:720},{width:1024,height:768}]){
  test("assembled cutaway mates the actual duct and bin geometry at "+viewport.width+"×"+viewport.height,async({page,baseURL},info)=>{
    const origin=new URL(baseURL!).origin;
    const external:string[]=[],errors:string[]=[];
    await page.route(/.*/,route=>{
      const url=new URL(route.request().url());
      if(!["http:","https:"].includes(url.protocol)||url.origin===origin)return route.continue();
      external.push(url.href);return route.abort();
    });
    page.on("pageerror",error=>errors.push(error.message));
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.getByRole("button",{name:"Open chapter overview"}).click();
    await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:/Robot anatomy/}).click();
    const slide=page.getByRole("main",{name:"Robot anatomy"});
    const sequence=slide.getByRole("region",{name:"Robot anatomy learning sequence"});
    await page.keyboard.press("ArrowLeft");
    await expect(sequence.locator('[aria-current="step"]')).toHaveAttribute("data-part","shell");
    const canvas=slide.locator("canvas");
    const toggle=slide.getByRole("button",{name:"Toggle assembled cutaway view"});
    const slideNumber=await page.getByLabel("Slide number").getAttribute("data-slide-number");
    const gap=async()=>{
      const pair=await Promise.all(["data-robot-bin-inlet-world","data-robot-intake-outlet-world"].map(name=>canvas.getAttribute(name)));
      if(pair.some(value=>!value))return -1;
      const [inlet,outlet]=pair.map(value=>value!.split(",").map(Number));
      return Math.hypot(...inlet.map((n,i)=>n-outlet[i]));
    };
    await expect.poll(gap).toBeCloseTo(Math.hypot(.51,.65),6);
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-pressed","true");
    await expect(canvas).toHaveAttribute("data-robot-section-view","cutaway");
    await expect(canvas).toHaveAttribute("data-reveal-fov","23");
    for(const marker of ["data-robot-cutaway-shell-sweep","data-robot-cutaway-chassis-sweep"]){
      await expect.poll(async()=>Number(await canvas.getAttribute(marker))).toBeCloseTo(Math.PI/2,6);
    }
    await expect(canvas).toHaveAttribute("data-robot-cutaway-board-drawn","true");
    await expect(canvas).toHaveAttribute("data-robot-intake-channel-rendered","true");
    await expect.poll(gap).toBeGreaterThanOrEqual(0);
    await expect.poll(gap).toBeLessThan(1e-6);
    await expect(slide.getByLabel("Assembled cutaway explanation")).toBeVisible();
    await expect(page.getByLabel("Slide number")).toHaveAttribute("data-slide-number",slideNumber!);
    await page.screenshot({path:info.outputPath("guided-assembled-cutaway-"+viewport.width+".png"),animations:"disabled"});
    await toggle.click();
    await expect(canvas).toHaveAttribute("data-robot-section-view","full");
    await expect(canvas).toHaveAttribute("data-robot-chassis-render-state","exploded");
    await expect.poll(gap).toBeCloseTo(Math.hypot(.51,.65),6);
    await expect(slide.getByLabel("Assembled cutaway explanation")).toHaveCount(0);
    await expect(page.getByLabel("Slide number")).toHaveAttribute("data-slide-number",slideNumber!);
    await toggle.click();
    await expect(canvas).toHaveAttribute("data-robot-section-view","cutaway");
    await page.keyboard.press("PageDown");
    await expect(sequence.locator('[aria-current="step"]')).toHaveAttribute("data-part","board");
    await expect(canvas).toHaveAttribute("data-robot-section-view","full");
    await expect(toggle).toHaveCount(0);
    expect(external).toEqual([]);expect(errors).toEqual([]);
  });
}
