import {expect,test} from "@playwright/test";

test("guided anatomy explains each mesh selection in Persian",async({page},testInfo)=>{
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.setViewportSize({width:1280,height:720});
 await page.goto("/");
 await page.getByRole("button",{name:"Open chapter overview"}).click();
 await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:/Robot anatomy/}).click();
 const slide=page.getByRole("main",{name:"Robot anatomy"});
 const sequence=slide.getByRole("region",{name:"Robot anatomy learning sequence"});
 await expect(slide.getByRole("heading",{level:1})).toContainText("کالبدشناسی");
 await expect(sequence.locator("li")).toHaveCount(6);
 const ids=["lidar","shell","board","battery","bin","drive"];
 const titles=["سنجش فاصله","پوسته و حفاظت","برد پردازش","تأمین انرژی","مخزن گردوغبار","حرکت و نظافت"];
 for(let i=0;i<6;i++){
   await expect(sequence.locator('[aria-current="step"]')).toHaveAttribute("data-part",ids[i]);
   await expect(sequence.getByRole("heading",{level:2})).toHaveText(titles[i]);
   await expect(slide.locator("canvas")).toHaveAttribute("data-robot-rendered","true");
   const bounds=await sequence.boundingBox();
   expect(bounds).not.toBeNull();
   expect(bounds!.x+bounds!.width).toBeLessThanOrEqual(1280);
   expect(bounds!.y+bounds!.height).toBeLessThanOrEqual(720);
   const canvas=slide.locator("canvas");
   const markers=i===2?["robot-mcu","robot-harness"]:i===3?["robot-battery-protection"]:i===4?["robot-dust-chamber","robot-filter","robot-blower","robot-cleaning-path"]:i===5?["robot-intake-plate","robot-intake-duct","robot-main-roller","robot-side-brush","robot-left-wheel","robot-right-wheel","robot-drive-motor","robot-caster","robot-cleaning-path"]:[];
   for(const name of markers)await expect(canvas).toHaveAttribute("data-"+name+"-rendered","true");
   if(i>=4)await expect(sequence.getByLabel("Conceptual cleaning path")).toBeVisible();
   if(i===5){
     await expect(canvas).toHaveAttribute("data-robot-left-tread-instances","12");
     await expect(canvas).toHaveAttribute("data-robot-right-tread-instances","12");
     await expect(canvas).toHaveAttribute("data-robot-anatomy-view","underside");
     await expect.poll(async()=>Number((await canvas.getAttribute("data-robot-anatomy-camera"))?.split(",")[1])).toBeLessThan(0);
   }
   if(i>=2)await page.screenshot({path:testInfo.outputPath("guided-anatomy-"+ids[i]+".png"),animations:"disabled"});
   if(i>=2){
     const toggle=slide.getByRole("button",{name:"Toggle engineering detail view"});
     const slideNumber=await page.getByLabel("Slide number").getAttribute("data-slide-number");
     await toggle.click();
     await expect(toggle).toHaveAttribute("aria-pressed","true");
     await expect(canvas).toHaveAttribute("data-robot-engineering-focus",ids[i]);
     await expect(canvas).toHaveAttribute("data-reveal-fov",i===2?"30":i===4?"24":"32");
     if(i===2){
       await expect(canvas).toHaveAttribute("data-robot-board-detail-rendered","true");
       await expect(canvas).toHaveAttribute("data-robot-motor-driver-rendered","true");
       await expect(canvas).toHaveAttribute("data-robot-power-stage-rendered","true");
     }
     if(i===3){
       await expect(canvas).toHaveAttribute("data-robot-battery-lid-offset","-0.95");
       for(let cell=1;cell<=4;cell++)await expect(canvas).toHaveAttribute("data-robot-battery-cell"+cell+"-rendered","true");
     }
     if(i<4)await expect(slide.getByRole("button",{name:"Toggle conceptual cleaning animation"})).toHaveCount(0);
     const legend=slide.getByLabel("Engineering component labels");
     await expect(legend.locator("span")).toHaveCount(i===4?3:4);
     const markers=slide.locator("[data-engineering-marker]");
     await expect(markers).toHaveCount(i===4?3:4);
     const frame=await canvas.boundingBox();
     expect(frame).not.toBeNull();
     for(const marker of await markers.all()){
       await expect(marker).toBeVisible();
       const rect=await marker.boundingBox();
       expect(rect).not.toBeNull();
       expect(rect!.x).toBeGreaterThanOrEqual(frame!.x-1);
       expect(rect!.y).toBeGreaterThanOrEqual(frame!.y-1);
       expect(rect!.x+rect!.width).toBeLessThanOrEqual(frame!.x+frame!.width+1);
       expect(rect!.y+rect!.height).toBeLessThanOrEqual(frame!.y+frame!.height+1);
     }
     await expect(page.getByLabel("Slide number")).toHaveAttribute("data-slide-number",slideNumber!);
     await page.screenshot({path:testInfo.outputPath("guided-anatomy-focus-"+ids[i]+".png"),animations:"disabled"});
     await toggle.click();
     await expect(canvas).toHaveAttribute("data-robot-engineering-focus","full");
     await expect(markers).toHaveCount(0);
     await expect(legend).toHaveCount(0);
     if(i===3)await expect(canvas).toHaveAttribute("data-robot-battery-lid-offset","0");
     await toggle.evaluate(el=>(el as HTMLElement).blur());
   }
   if(i<5)await page.keyboard.press("ArrowLeft");
 }
});
