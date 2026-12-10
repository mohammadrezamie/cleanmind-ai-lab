import {expect, test} from "@playwright/test";

test("changing motion preference retains the projected anatomy pose and reveal",async({page},info)=>{
 await page.setViewportSize({width:1280,height:720});
 await page.emulateMedia({reducedMotion:"no-preference"});
 await page.goto("/");
 await page.getByRole("button",{name:"Open chapter overview"}).click();
 await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Robot anatomy",exact:true}).click();
 await page.keyboard.press("PageDown");
 const anatomy=page.getByRole("main",{name:"Robot anatomy"});
 const current=anatomy.getByRole("region",{name:"Robot anatomy learning sequence"}).locator('[aria-current="step"]');
 const canvas=anatomy.locator("canvas");
 const slideNumber=page.getByLabel("Slide number");
 await expect(current).toHaveAttribute("data-part","shell");
 const reveal=await slideNumber.getAttribute("data-slide-number");
 expect(reveal).toMatch(/^\d+$/);
 await expect(canvas).toHaveAttribute("data-robot-chassis-render-state","exploded");
 await page.screenshot({path:info.outputPath("anatomy-before-motion-preference.png"),animations:"disabled"});
 await page.evaluate(()=>{
  matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change",()=>{
   requestAnimationFrame(()=>requestAnimationFrame(()=>{document.documentElement.dataset.motionPreferenceSettled="true";}));
  },{once:true});
 });
 await page.emulateMedia({reducedMotion:"reduce"});
 await expect(page.locator("html")).toHaveAttribute("data-motion-preference-settled","true");
 await expect(canvas).toHaveAttribute("data-robot-chassis-render-state","exploded");
 await expect(current).toHaveAttribute("data-part","shell");
 await expect(slideNumber).toHaveAttribute("data-slide-number",reveal!);
 await page.screenshot({path:info.outputPath("anatomy-after-motion-preference.png"),animations:"disabled"});
});

test("reduced motion stops the opening replay but keeps a manually inspected 2D pose",async({page})=>{
 await page.setViewportSize({width:1024,height:768});
 await page.addInitScript(()=>{
  const original=HTMLCanvasElement.prototype.getContext;
  Reflect.set(HTMLCanvasElement.prototype,"getContext",function(this:HTMLCanvasElement,name:string,...args:unknown[]){
   if(["webgl","webgl2","experimental-webgl"].includes(name))return null;
   return Reflect.apply(original,this,[name,...args]);
  });
 });
 await page.emulateMedia({reducedMotion:"no-preference"});
 await page.goto("/?view=inspect");
 const assembly=page.getByLabel("Assembly state");
 const replay=page.getByRole("button",{name:"Replay reveal"});
 const fallback=page.getByRole("img",{name:"Simplified vacuum component diagram"});
 await expect(assembly).toHaveText("Animating");
 await page.emulateMedia({reducedMotion:"reduce"});
 await expect(assembly).toHaveText("Assembled");
 await expect(replay).toBeDisabled();
 await page.emulateMedia({reducedMotion:"no-preference"});
 await expect(replay).toBeEnabled();
 await expect(assembly).toHaveText("Assembled");
 await page.getByRole("button",{name:"Explode",exact:true}).press("Enter");
 await expect(assembly).toHaveText("Exploded");
 const lidar=fallback.getByText("LiDAR",{exact:true});
 const transform=await lidar.evaluate(node=>getComputedStyle(node).transform);
 expect(transform).not.toBe("none");
 await page.emulateMedia({reducedMotion:"reduce"});
 await expect(replay).toBeDisabled();
 await expect(assembly).toHaveText("Exploded");
 await expect(lidar).toHaveCSS("transform",transform);
 await page.getByRole("button",{name:"Assemble",exact:true}).press("Enter");
 await expect(assembly).toHaveText("Assembled");
 await expect(lidar).not.toHaveCSS("transform",transform);
});
