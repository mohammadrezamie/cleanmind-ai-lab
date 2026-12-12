import {expect, test} from "@playwright/test";

test("selected Python source times out and retries without leaving its reveal", async ({page})=>{
  await page.setViewportSize({width:1280,height:720});
  await page.emulateMedia({reducedMotion:"reduce"});
  let requests=0;
  let unblock:()=>void=()=>undefined;
  const held=new Promise<void>(resolve=>{unblock=resolve;});
  await page.route("**/api/algorithms/occupancy-grid/source",async route=>{
    requests++;
    if(requests===1){await held;await route.abort().catch(()=>undefined);}
    else await route.continue();
  });
  try{
    await page.goto("/");
    await page.getByRole("button",{name:"Open chapter overview"}).click();
    await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Algorithm evolution",exact:true}).click();
    await page.getByRole("button",{name:"بعدی",exact:true}).click();
    const stage=page.getByRole("main",{name:"Algorithm code walkthrough"});
    await expect(stage).toHaveAttribute("data-code-step","1");
    await expect(stage.getByRole("alert")).toBeVisible({timeout:12_000});
    await stage.getByRole("button",{name:"دریافت دوباره کد"}).click();
    await expect(stage.getByLabel("Selected source range")).toBeVisible();
    await expect(stage).toHaveAttribute("data-code-step","1");
    expect(requests).toBe(2);
  }finally{unblock();}
});
