import {expect, test} from "@playwright/test";

for(const viewport of [{width:1280,height:720},{width:1024,height:768}]){
  test(`the guided final lab keeps measured LiDAR figures readable at ${viewport.width}×${viewport.height}`,async({page,baseURL},info)=>{
    const origin=new URL(baseURL!).origin;
    const external:string[]=[];
    const errors:string[]=[];
    await page.route("**/*",route=>{
      const url=new URL(route.request().url());
      if(!["http:","https:"].includes(url.protocol)||url.origin===origin)return route.continue();
      external.push(url.href);
      return route.abort();
    });
    page.on("pageerror",error=>errors.push(error.message));
    await page.setViewportSize(viewport);
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.goto("/");
    await page.getByRole("button",{name:"Open chapter overview"}).click();
    await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
    const stage=page.getByRole("main",{name:"Final live simulation"});
    const figures=stage.getByRole("complementary",{name:"Live sensor console"});
    const canvas=stage.locator("canvas");
    const step=stage.getByRole("button",{name:"Step live run"});
    await expect(stage.getByRole("status")).toHaveText("PYTHON CONNECTED");
    await expect(canvas).toHaveAttribute("data-live-vacuum-rendered","true");
    const reply=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="single_step");
    await step.click();
    const snapshot=await (await reply).json();
    expect(snapshot.tick).toBe(1);
    await expect(figures.getByLabel("Sensor console tick")).toHaveText("1");
    await expect(figures.getByLabel("Sensor beam counts")).toContainText(String(snapshot.sensors.range.length));
    const fit=await figures.evaluate(element=>{
      const parent=element.closest(".room-telemetry-dock")!;
      const box=element.getBoundingClientRect();
      const bounds=parent.getBoundingClientRect();
      const renderedScale=box.width/(element as HTMLElement).offsetWidth;
      const fontSize=(node:Element)=>parseFloat(getComputedStyle(node).fontSize)*renderedScale;
      const text=(tag:string)=>Math.min(...Array.from(element.querySelectorAll(tag),fontSize));
      return {
        label:text("dt"),value:text("dd"),heading:text(".sensor-console-heading strong"),
        overflow:Math.max(element.scrollWidth-element.clientWidth,element.scrollHeight-element.clientHeight),
        bodyFits:box.top>=bounds.top-1&&box.bottom<=bounds.bottom+1,
      };
    });
    // These are rendered CSS pixels after fitting the 1920×1080 deck, not
    // unscaled font sizes or a claim about a physical projector.
    expect(fit.label).toBeGreaterThanOrEqual(10);
    expect(fit.value).toBeGreaterThanOrEqual(14);
    expect(fit.heading).toBeGreaterThanOrEqual(11);
    expect(fit.overflow).toBeLessThanOrEqual(1);
    expect(fit.bodyFits).toBe(true);
    await expect(figures).toBeInViewport();
    await expect(canvas).toBeInViewport();
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
    await page.screenshot({path:info.outputPath("guided-final-lab-telemetry.png"),animations:"disabled"});
  });
}
