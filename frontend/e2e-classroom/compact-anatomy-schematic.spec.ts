import { expect, test } from "@playwright/test";

test("the 2D classroom anatomy places every component and follows the selected reveal", async ({page},info) => {
  await page.setViewportSize({width:1024,height:768});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    Reflect.set(HTMLCanvasElement.prototype,"getContext",function(this:HTMLCanvasElement,name:string,...args:unknown[]){
      if(["webgl","webgl2","experimental-webgl"].includes(name))return null;
      return Reflect.apply(original,this,[name,...args]);
    });
  });
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Robot anatomy",exact:true}).click();
  await page.keyboard.press("PageDown");
  const anatomy=page.getByRole("main",{name:"Robot anatomy"});
  const diagram=anatomy.getByRole("img",{name:"Simplified vacuum component diagram"});
  const diagramSvg=diagram.locator("svg");
  await expect(diagramSvg).toHaveAttribute("data-selected-part","shell",{timeout:3000});
  const required=["lidar","shell","board","wiring","battery","bin","drive","intake"];
  await expect(diagramSvg.locator("[data-component]")).toHaveCount(required.length);
  const claims=await diagramSvg.locator("[data-callout]").evaluateAll(nodes=>nodes.map(node=>{
    const text=node.querySelector("text")!;
    const scale=text.getScreenCTM()!;
    const font=Math.hypot(scale.a,scale.b)*parseFloat(getComputedStyle(text).fontSize);
    const bounds=text.getBoundingClientRect();
    const parent=node.closest("svg")!.getBoundingClientRect();
    return {key:node.getAttribute("data-callout"),font,within:bounds.left>=parent.left&&bounds.right<=parent.right&&bounds.top>=parent.top&&bounds.bottom<=parent.bottom};
  }));
  expect(claims.map(x=>x.key).sort()).toEqual([...required].sort());
  expect(claims.every(x=>x.within&&x.font>=14)).toBe(true);
  await page.screenshot({path:info.outputPath("anatomy-part-placement-1024.png")});
  const reveal=await page.getByLabel("Slide number").getAttribute("data-slide-number");
  const separated=await diagramSvg.locator('[data-component="lidar"]').getAttribute("transform");
  expect(separated).toBeTruthy();
  await anatomy.getByRole("button",{name:"Toggle assembled cutaway view"}).click();
  await expect(diagramSvg).toHaveAttribute("data-pose","cutaway");
  await expect(anatomy.getByLabel("Assembled cutaway explanation")).toBeVisible();
  await expect(diagramSvg.locator(".schematic-caption")).toHaveCount(0);
  await expect(diagramSvg.locator('[data-component="lidar"]')).not.toHaveAttribute("transform",separated!);
  await expect(page.getByLabel("Slide number")).toHaveAttribute("data-slide-number",reveal!);
  await page.screenshot({path:info.outputPath("anatomy-cutaway-1024.png")});
  await anatomy.getByRole("button",{name:"Toggle assembled cutaway view"}).click();
  await expect(diagramSvg).toHaveAttribute("data-pose","exploded");
  await page.keyboard.press("PageDown");
  await expect(diagramSvg).toHaveAttribute("data-selected-part","board");
  await expect(diagramSvg.locator('[data-component="wiring"]')).toHaveAttribute("data-highlighted","true");
});
