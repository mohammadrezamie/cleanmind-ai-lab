import {expect, test} from "@playwright/test";

test("compact perception explains genuine Python without adding a reveal or repeating the measurement", async ({page,baseURL})=>{
  const origin=new URL(baseURL!).origin;
  const external:string[]=[],errors:string[]=[];
  let measurements=0;
  page.on("pageerror",error=>errors.push(error.message));
  page.on("request",request=>{if(request.url()===origin+"/api/perception")measurements++;});
  await page.route(/.*/,route=>{
    const url=new URL(route.request().url());
    if(!["https:","http:"].includes(url.protocol)||url.origin===origin)return route.continue();
    external.push(url.href);
    return route.abort();
  });
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  const response=page.waitForResponse(r=>r.url().endsWith("/api/algorithms/range-sensor/source")&&r.ok());
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Perception",exact:true}).click();
  const source=await (await response).json();
  const slide=page.getByRole("main",{name:"Perception experiment"});
  const reading=slide.getByLabel("Measured range reading");
  await expect(reading).toContainText("σ = 0.00 m");
  const original=await reading.innerText(), count=measurements;
  const number=page.getByLabel("Slide number");
  const current=await number.getAttribute("data-slide-number");
  await slide.getByRole("button",{name:"Show Python source",exact:true}).click();
  const editor=slide.getByLabel("Actual range sensor source");
  const guide=slide.getByRole("region",{name:"توضیح کد سنسور"});
  await expect(editor).toBeVisible();
  const anchors=[
    "relative_angle = 2.0 * math.pi * beam_index / self.config.beam_count",
    "distance, hit = raycast_distance(",
    "distance += rng.gauss(0.0, self.config.noise_std_m)",
    "distance = min(self.config.max_range_m, max(0.0, distance))"
  ];
  for(const [index,anchor] of anchors.entries()){
    const button=guide.getByRole("group",{name:"گام‌های کد سنسور"}).getByRole("button").nth(index);
    await button.click();
    await expect(button).toHaveAttribute("aria-pressed","true");
    const line=source.code.split("\n").findIndex((s:string)=>s.trim()===anchor);
    expect(line).toBeGreaterThanOrEqual(0);
    const highlight=editor.locator("[data-highlight=true]");
    await expect(highlight.locator("code")).toHaveText(anchor);
    await expect(highlight.locator(".ide-line-number")).toHaveText(String(source.line_start+line));
  }
  await expect(editor).toHaveAttribute("dir","ltr");
  await expect(guide).toHaveAttribute("dir","rtl");
  const left=await editor.boundingBox(),right=await guide.boundingBox();
  expect(left).not.toBeNull();expect(right).not.toBeNull();
  expect(left!.x+left!.width).toBeLessThan(right!.x);
  await expect.poll(()=>slide.evaluate(el=>Math.max(el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth))).toBeLessThanOrEqual(1);
  await expect(number).toHaveAttribute("data-slide-number",current!);
  expect(await reading.innerText()).toBe(original);
  expect(measurements).toBe(count);
  await slide.getByRole("button",{name:"Hide Python source",exact:true}).click();
  await expect(slide.locator(".room-viewport")).toBeVisible();
  const next=page.getByRole("button",{name:"بعدی",exact:true});
  await next.click();
  await expect(reading).toContainText("σ = 0.05 m");
  await next.click();
  await expect(slide).toHaveCount(0);
  expect(external).toEqual([]);expect(errors).toEqual([]);
});
