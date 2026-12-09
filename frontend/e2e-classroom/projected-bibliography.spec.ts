import { expect,test } from "@playwright/test";

const viewports=[{width:1024,height:768},{width:1280,height:720},{width:1920,height:1080}] as const;
for(const viewport of viewports) {
  test("all guided citations are readable without internet or slide links at "+viewport.width+"px",async({page,baseURL},info)=>{
    const origin=new URL(baseURL!).origin;
    const external:string[]=[];
    const errors:string[]=[];
    await page.route(/.*/,route=>{
      const url=new URL(route.request().url());
      if(!["https:","http:"].includes(url.protocol)||url.origin===origin)return route.continue();
      external.push(url.href);
      return route.abort();
    });
    page.on("pageerror",error=>errors.push(error.message));
    await page.setViewportSize(viewport);
    await page.emulateMedia({reducedMotion:"reduce"});
    await page.goto("/");
    await page.getByRole("button",{name:"Open chapter overview"}).click();
    await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:/References/}).click();
    const slide=page.getByRole("main",{name:"References"});
    const bibliography=slide.getByLabel("Bibliography entries");
    const citations:string[]=[];
    const measurements:number[][]=[];
    for (let group=0;group<4;group++) {
      await expect(bibliography.locator("li")).toHaveCount(5);
      await expect(bibliography).toHaveAttribute("dir","ltr");
      await expect(bibliography).toHaveAttribute("lang","en");
      await expect(slide.locator("a[href]")).toHaveCount(0);
      citations.push(...await bibliography.locator("li > bdi").allTextContents());
      const m=await bibliography.evaluate(list=>{
        const deck=list.closest(".guided-deck") as HTMLElement;
        const bounds=list.getBoundingClientRect();
        const scale=deck.getBoundingClientRect().width/deck.clientWidth;
        const footer=document.querySelector(".deck-footer")!.getBoundingClientRect();
        const labels=[...list.querySelectorAll("li > bdi, strong, .reference-title")];
        return {
          sizes:labels.map(node=>parseFloat(getComputedStyle(node).fontSize)*scale),
          bottom:bounds.bottom,footer:footer.top,right:bounds.right,
          rows:[...list.querySelectorAll("li")].map(node=>({client:node.clientWidth,scroll:node.scrollWidth})),
        };
      });
      measurements.push(m.sizes);
      expect(m.bottom).toBeLessThanOrEqual(m.footer+1);
      expect(m.right).toBeLessThanOrEqual(viewport.width+1);
      for(const row of m.rows)expect(row.scroll).toBeLessThanOrEqual(row.client+1);
      await page.screenshot({path:info.outputPath("references-"+(group+1)+".png"),animations:"disabled"});
      if(group<3)await page.keyboard.press("PageDown");
    }
    expect(citations).toEqual(Array.from({length:20},(_,i)=>"R"+(i+1)));
    console.log("Bibliography minimum effective font:",viewport,Math.min(...measurements.flat()));
    expect(Math.min(...measurements.flat())).toBeGreaterThanOrEqual(14);
    await expect(bibliography.getByText("Byoung Chul Ko (2026)",{exact:true})).toBeVisible();
    await expect(bibliography.getByText(/for Robotic Manipulation/)).toBeVisible();
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
  });
}
