import { expect, test } from "@playwright/test";

test("returning from detailed study restores the exact compact reveal", async ({page, baseURL})=>{
  const origin=new URL(baseURL!).origin;
  const external:string[]=[];
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if(!/^https?:$/.test(url.protocol)||url.origin===origin)return route.continue();
    external.push(url.href);
    return route.abort();
  });
  await page.setViewportSize({width:1024,height:768});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  const overview=page.getByRole("dialog",{name:"Chapter overview"});
  const chapters=page.getByRole("button",{name:"Open chapter overview"});
  const number=page.getByLabel("Slide number");
  const next=page.getByRole("button",{name:"بعدی",exact:true});
  await chapters.click();
  const anatomy=overview.getByRole("button",{name:/Robot anatomy/});
  await anatomy.click();
  await next.click();
  await next.click();
  const current=await number.innerText();
  await expect(page.locator(".guided-deck")).toHaveAttribute("data-slide-step","3");
  await chapters.click();
  await overview.getByRole("button",{name:"Open detailed study"}).click();
  await expect(page).toHaveURL(/view=study/);
  await chapters.click();
  await overview.getByRole("button",{name:"Algorithm evolution",exact:true}).click();
  await next.click();
  await chapters.click();
  await overview.getByRole("button",{name:"Return to compact presentation"}).click();
  await expect(number).toHaveText(current,{timeout:3500});
  await expect(page.locator(".guided-deck")).toHaveAttribute("data-slide-step","3");
  await expect(page).toHaveURL(origin+"/");
  await page.keyboard.press("PageDown");
  await expect(page.locator(".guided-deck")).toHaveAttribute("data-slide-step","4");
  expect(external).toEqual([]);
});

test("direct study and invalid return coordinates open the first compact slide", async ({page,baseURL})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  for(const path of ["/?view=study","/?view=study&return=anatomy.9999"]){
    await page.goto(path);
    await page.getByRole("button",{name:"Open chapter overview"}).click();
    await page.getByRole("button",{name:"Return to compact presentation"}).click();
    await expect(page.getByLabel("Slide number")).toHaveText(/اسلاید ۱ از/);
    await expect(page).toHaveURL(new URL("/",baseURL).href);
  }
  await page.goto("/?resume=lab.0");
  await expect(page.getByLabel("Slide number")).toHaveText(/اسلاید ۱ از/);
  await expect(page).toHaveURL(new URL("/",baseURL).href);
});
