import {expect,test} from "@playwright/test";

test("the classroom frame does not move while local fonts settle and fullscreen is denied",async({page})=>{
  await page.setViewportSize({width:1280,height:660});
  await page.emulateMedia({reducedMotion:"reduce"});
  let release=()=>{};
  const held=new Promise<void>(resolve=>{release=resolve;});
  let fontRequests=0;
  await page.route(/\.woff2(?:\?|$)/,async route=>{
    fontRequests++;
    await held;
    await route.continue();
  });
  const dimensions=()=>page.locator(".guided-deck > .deck-stage").evaluate(el=>{
    const rect=el.getBoundingClientRect();
    const actualHeader=el.parentElement!.querySelector(".deck-header")!;
    return {top:rect.top,height:rect.height,header:actualHeader.getBoundingClientRect().height};
  });
  const controlsFit=()=>page.locator(".guided-deck > .deck-header, .guided-deck > .deck-footer").evaluateAll(rows=>
    rows.every(row=>{
      const frame=row.getBoundingClientRect();
      return Array.from(row.querySelectorAll("button, .deck-course, .chapter-count")).every(control=>{
        const rect=control.getBoundingClientRect();
        return rect.height===0 || rect.top>=frame.top-1 && rect.bottom<=frame.bottom+1;
      });
    }),
  );
  try {
    await page.goto("/",{waitUntil:"domcontentloaded"});
    await expect(page.getByLabel("Slide number")).toHaveAttribute("data-slide-number","1");
    await expect.poll(()=>fontRequests).toBeGreaterThan(0);
    const before=await dimensions();
    expect(await controlsFit()).toBe(true);
    release();
    await page.evaluate(()=>document.fonts.ready);
    const after=await dimensions();
    console.log(JSON.stringify({before,after,fontRequests}));
    await page.evaluate(()=>{
      document.documentElement.requestFullscreen=()=>Promise.reject(new Error("Denied for this test"));
    });
    await page.getByRole("button",{name:"Toggle fullscreen",exact:true}).press("Enter");
    await expect(page.locator(".deck-fullscreen-status")).toContainText("تمام‌صفحه فعال نشد");
    expect(await dimensions()).toEqual(before);
    expect(after).toEqual(before);
    expect(await controlsFit()).toBe(true);
  } finally {release();}
});
