import {expect, test} from "@playwright/test";

const readings = [
  {name:"Mapping", states:["Known","Input","Estimate"], formula:"p(m | z₁:ₜ, x₁:ₜ)", implemented:true},
  {name:"Localization", states:["Estimate","and controls u","Known"], formula:"p(xₜ | z₁:ₜ, u₁:ₜ, m)", implemented:false},
  {name:"SLAM", states:["Estimate","and controls u","Estimate"], formula:"p(x₁:ₜ, m | z₁:ₜ, u₁:ₜ)", implemented:false},
];

for (const viewport of [{width:1280,height:720},{width:1920,height:1080}]) {
  test(`the ${viewport.height}p estimation diagram keeps readable state labels and truthful inputs`,async({page,baseURL})=>{
    const origin=new URL(baseURL!).origin;
    const external:string[] = [];
    await page.route("**/*",route=>{
      const url=new URL(route.request().url());
      if(!["http:","https:"].includes(url.protocol)||url.origin===origin)return route.continue();
      external.push(url.href);
      return route.abort();
    });
    await page.setViewportSize(viewport);
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.goto("/");
    await page.getByRole("button",{name:"Open chapter overview"}).click();
    await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:/Localization and SLAM/}).click();
    const slide=page.getByRole("main",{name:"Mapping localization and SLAM"});
    const diagram=slide.getByRole("img",{name:"Conceptual estimation dependencies"});
    const next=page.getByRole("button",{name:"بعدی",exact:true});

    for (const [index,entry] of readings.entries()) {
      await expect(slide.getByRole("heading",{name:entry.name,exact:true})).toBeVisible();
      const labels=diagram.locator("small");
      await expect(labels).toHaveText(entry.states);
      await expect(slide.locator(".math-formula")).toHaveText(entry.formula);
      await expect(slide.locator(".lesson-result")).toContainText(entry.implemented?"Implemented in CleanMind":"Concept only");
      const size=await labels.evaluateAll(nodes=>{
        const deck=nodes[0].closest(".guided-deck") as HTMLElement;
        const scale=deck.getBoundingClientRect().width/deck.offsetWidth;
        return Math.min(...nodes.map(node=>parseFloat(getComputedStyle(node).fontSize)*scale));
      });
      // Engineering floor for this diagram, not a physical projector certification.
      expect(size).toBeGreaterThanOrEqual(viewport.height===720?14:21);
      const arrangement=await slide.evaluate(node=>{
        const visual=node.querySelector(".localization-diagram")!.getBoundingClientRect();
        const narrative=node.querySelector(".localization-grid > section")!.getBoundingClientRect();
        return {overflow:Math.max(node.scrollWidth-node.clientWidth,node.scrollHeight-node.clientHeight),
          visualIsLeft:visual.right<=narrative.left+1,
          visibleLabels:[...node.querySelectorAll(".localization-diagram small")].every(el=>{
            const child=el.getBoundingClientRect(), parent=el.parentElement!.getBoundingClientRect();
            return child.left>=parent.left&&child.right<=parent.right&&child.top>=parent.top&&child.bottom<=parent.bottom;
          })};
      });
      expect(arrangement.overflow).toBeLessThanOrEqual(1);
      expect(arrangement.visualIsLeft).toBe(true);
      expect(arrangement.visibleLabels).toBe(true);
      await expect(slide.getByRole("link")).toHaveCount(0);
      if(index+1<readings.length)await next.click();
    }
    expect(external).toEqual([]);
  });
}
