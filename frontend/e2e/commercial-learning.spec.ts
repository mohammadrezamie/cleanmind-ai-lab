import {expect,test} from "@playwright/test";

test("commercial learning examples distinguish manufacturer claims from the actual Python engine",async({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:/Real-world evolution/}).click();
  const next=page.getByRole("button",{name:"بعدی",exact:true});
  for(let n=0;n<4;n++)await next.click();
  const slide=page.getByRole("main",{name:"Real-world evolution"});
  const products=[{"name":"Roborock S7 MaxV","label":"Machine Learning","url":"https://global.roborock.com/pages/roborock-s7-maxv"},{"name":"Samsung Bespoke Jet Bot Combo AI","label":"Deep Learning","url":"https://news.samsung.com/global/samsung-introduces-latest-home-appliance-lineup-featuring-enhanced-connectivity-and-ai-capabilities-at-the-welcome-to-bespoke-ai-global-launch-event"},{"name":"Dreame Aqua10 Ultra Roller","label":"Reinforcement Learning","url":"https://global.dreametech.com/products/aqua10-ultra-roller-complete"},{"name":"Roborock Saros Z70","label":"AI recognition + robotics","url":"https://newsroom.roborock.com/gl/news/roborock-saros-z70-world-s-first-robotic-home-assistant-with-omnigrip-launched-at-ces-2025"}];
  for(let i=0;i<products.length;i++){
    const p=products[i];
    await expect(slide.getByRole("heading",{name:p.name,exact:true})).toBeVisible();
    await expect(slide.getByLabel("Documented product capability")).toContainText(p.label);
    await expect(slide.locator("a[href]")).toHaveCount(0);
    await expect(slide.getByLabel("Conceptual learning technology pipeline").locator(".industry-ai-step")).toHaveCount(3);
    await expect(slide.locator(".lesson-limit")).toContainText("نه آزمون مستقل");
    await expect(slide.locator(".lesson-limit")).toContainText("مدل‌های یادگیری در موتور فعلی CleanMind اجرا نمی‌شوند");
    await expect(slide.getByLabel("Documented product capability").locator("p[lang=fa]")).toHaveCount(2);
    if(i===2)await expect(slide.getByLabel("Documented product capability")).toContainText("یادگیری آنلاین دستگاه اثبات نشده");
    await expect.poll(()=>slide.evaluate(el=>Math.max(el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth))).toBeLessThanOrEqual(1);
    await page.screenshot({path:testInfo.outputPath("guided-commercial-learning-"+i+".png"),animations:"disabled"});
    if(i<products.length-1)await next.click();
  }
  await page.goto("/?view=inspect");
  await page.getByRole("navigation",{name:"Presentation chapters"}).getByRole("button",{name:"Real-world evolution",exact:true}).click();
  for(const p of products){
    await page.getByRole("button",{name:p.name,exact:true}).click();
    await expect(page.getByLabel("Documented product capability").getByRole("link")).toHaveAttribute("href",p.url);
  }
});
