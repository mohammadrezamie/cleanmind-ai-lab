import { expect,test } from "@playwright/test";

test.beforeEach(async({page,baseURL})=>{
 await page.setViewportSize({width:1280,height:720});
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.route("**/*",route=>new URL(route.request().url()).origin===new URL(baseURL!).origin?route.continue():route.abort());
});

test("a presenter remote burst stays in bounds and can continue",async({page})=>{
 const errors:string[]=[];
 page.on("pageerror",error=>errors.push(error.message));
 await page.goto("/");
 await page.getByRole("button",{name:"Open chapter overview"}).click();
 await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Robot anatomy",exact:true}).click();
 const step=page.getByLabel("Slide step"), anatomy=page.getByRole("main",{name:"Robot anatomy"});
 await expect(step).toHaveText("1 / 6");
 const burst=(key:string)=>page.evaluate(key=>{
  for(let i=0;i<12;i++) window.dispatchEvent(new KeyboardEvent("keydown",{key,cancelable:true}));
 },key);
 await burst("PageDown");
 await expect(step).toHaveText("6 / 6",{timeout:3000});
 await expect(anatomy).toBeVisible();
 await page.keyboard.press("PageDown");
 await expect(page.getByRole("main",{name:"Perception"})).toBeVisible();
 await page.keyboard.press("PageUp");
 await expect(anatomy).toBeVisible();
 await burst("PageUp");
 await expect(step).toHaveText("1 / 6",{timeout:3000});
 expect(errors).toEqual([]);
});

test("an appendix detour resumes the exact reference reveal and reaches closing",async({page})=>{
 await page.goto("/");
 const overview=page.getByRole("button",{name:"Open chapter overview"}),map=page.getByRole("dialog",{name:"Chapter overview"});
 const next=page.getByRole("button",{name:"بعدی",exact:true});
 const step=page.getByLabel("Slide step");
 const ret=page.getByRole("button",{name:"بازگشت به ارائه",exact:true});
 await overview.click();
 await map.getByRole("button",{name:"References",exact:true}).click();
 await next.click();await next.click();
 await expect(step).toHaveText("3 / 4");
 const sources=page.getByLabel("Bibliography entries"),original=await sources.innerText();
 await overview.click();await map.getByRole("button",{name:"Intelligence loop",exact:true}).click();
 await expect(page.getByRole("heading",{name:"From perception to action."})).toBeVisible();
 await expect(ret).toBeVisible({timeout:3000});
 await next.click();
 await expect(page.locator(".deck-lab")).toBeVisible();
 await ret.click();
 await expect(step).toHaveText("3 / 4");
 await expect(sources).toHaveText(original,{useInnerText:true});
 await expect(overview).toBeFocused();
 await page.keyboard.press("PageDown");
 await expect(step).toHaveText("4 / 4");
 await page.keyboard.press("PageDown");
 await expect(page.getByRole("main",{name:"Thank you"})).toBeVisible();
 await expect(next).toBeDisabled();
});

test("fullscreen denial keeps the compact opening in place",async({page})=>{
 await page.goto("/");
 const stage=page.getByRole("main",{name:"Opening"}),fullscreen=page.getByRole("button",{name:"Toggle fullscreen",exact:true});
 await expect(stage).toBeVisible();
 await page.evaluate(()=>document.fonts.ready.then(()=>undefined));
 const before=await stage.boundingBox();
 await page.evaluate(()=>Object.defineProperty(document.documentElement,"requestFullscreen",{configurable:true,value:()=>Promise.reject(new Error("Fullscreen denied by test policy"))}));
 await fullscreen.click();
 const notice=page.getByRole("status").filter({hasText:/Fullscreen unavailable|تمام‌صفحه.*مرورگر/});
 await expect(notice).toBeInViewport({timeout:3000});
 expect(await stage.boundingBox()).toEqual(before);
 await expect(notice).toContainText(/تمام‌صفحه.*مرورگر/);
 await page.evaluate(()=>Object.defineProperty(document.documentElement,"requestFullscreen",{configurable:true,value:()=>Promise.resolve()}));
 await fullscreen.click();
 await expect(notice).toHaveCount(0);
 await expect(stage).toBeVisible();
});
