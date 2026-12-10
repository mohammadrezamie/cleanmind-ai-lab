import {expect, test} from "@playwright/test";

const frames = [
  { width: 1024, height: 768, webgl: false },
  { width: 1280, height: 720, webgl: true },
] as const;

for (const {width,height,webgl} of frames) {
  test(`secondary live readings stay readable in the ${width}×${height} classroom dock`, async ({page,baseURL}, info) => {
    const origin=new URL(baseURL!).origin;
    const external:string[]=[], errors:string[]=[];
    await page.route(/.*/, route=>{
      const url=new URL(route.request().url());
      if(!["https:","http:"].includes(url.protocol)||url.origin===origin)return route.continue();
      external.push(url.href);
      return route.abort();
    });
    page.on("pageerror",error=>errors.push(error.message));
    if(!webgl)await page.addInitScript(()=>{
      const original=HTMLCanvasElement.prototype.getContext;
      Reflect.set(HTMLCanvasElement.prototype,"getContext",function(this:HTMLCanvasElement,mode:string,...rest:unknown[]){
        if(["webgl","webgl2","experimental-webgl"].includes(mode))return null;
        return Reflect.apply(original,this,[mode,...rest]);
      });
    });
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.setViewportSize({width,height});
    await page.goto("/");
    await page.getByRole("button",{name:"Open chapter overview"}).click();
    await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
    const stage=page.getByRole("main",{name:"Final live simulation"});
    const telemetry=stage.getByRole("complementary",{name:"Live sensor console",exact:true});
    await expect(stage.getByRole("status")).toHaveText("PYTHON CONNECTED");
    await stage.getByLabel("Live room").selectOption("iranian-home");
    await expect(stage.getByRole("status")).toHaveText("PYTHON CONNECTED");
    await stage.getByLabel("Live algorithm").selectOption("astar");
    await expect(stage.getByRole("status")).toHaveText("PYTHON CONNECTED");
    if(webgl)await expect(stage.locator("canvas[data-live-vacuum-rendered]")).toHaveAttribute("data-live-vacuum-rendered","true");
    else await expect(stage.getByRole("img",{name:"Actual Python room state in two dimensions"})).toBeVisible();

    const response=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="single_step");
    await stage.getByLabel("Step live run").press("Space");
    const state=await (await response).json();
    expect(state.tick).toBe(1);
    expect(state.room_layout).toBe("iranian-home");
    await expect(telemetry.getByLabel("Sensor console tick")).toHaveText(String(state.tick));
    await expect(telemetry.getByLabel("Sensor beam counts")).toHaveText("180 / 180");
    await expect(telemetry.getByLabel("Sensor configuration")).toContainText("Range 4.0 m");
    await expect(telemetry.locator("small")).toHaveAttribute("dir","rtl");
    await expect(telemetry).toHaveAttribute("dir","ltr");

    const measured=await telemetry.evaluate(el=>{
      const deck=el.closest(".guided-deck")!;
      const outline=el.closest(".room-telemetry-dock")!.getBoundingClientRect();
      const room=el.closest(".room-surface")!.querySelector(".room-viewport")!.getBoundingClientRect();
      const scale=deck.getBoundingClientRect().width/deck.clientWidth;
      const selectors=[".sensor-console-heading span",".sensor-console-legend span",".sensor-console-config",".sensor-console-motion span",".sensor-console-events","small"];
      const secondary=Array.from(el.querySelectorAll(selectors.join(",")),node=>{
         const box=node.getBoundingClientRect();
         return {className:node.className||node.nodeName,px:parseFloat(getComputedStyle(node).fontSize)*scale,
          overflowX:node.scrollWidth-node.clientWidth, overflowY:node.scrollHeight-node.clientHeight,
          fits:box.top>=outline.top-1&&box.bottom<=outline.bottom+1&&box.left>=outline.left-1&&box.right<=outline.right+1};
      });
      return { secondary, roomWidth:room.width, roomRight:room.right, dockLeft:outline.left };
    });
    console.log(JSON.stringify({width,height,webgl,...measured}));
    await page.screenshot({path:info.outputPath("secondary-telemetry.png"),animations:"disabled"});
    expect(measured.roomWidth).toBeGreaterThanOrEqual(width*.36);
    expect(measured.roomRight).toBeLessThanOrEqual(measured.dockLeft+1);
    expect(measured.secondary.length).toBeGreaterThanOrEqual(10);
    for(const reading of measured.secondary){
      expect(reading.px,reading.className).toBeGreaterThanOrEqual(9.5);
      expect(reading.overflowX,reading.className+" horizontal").toBeLessThanOrEqual(1);
      expect(reading.overflowY,reading.className+" vertical").toBeLessThanOrEqual(1);
      expect(reading.fits,reading.className).toBe(true);
    }
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
  });
}
