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
   if(i===2)await page.screenshot({path:testInfo.outputPath("guided-anatomy-narrative.png"),animations:"disabled"});
   if(i<5)await page.keyboard.press("ArrowLeft");
 }
});
