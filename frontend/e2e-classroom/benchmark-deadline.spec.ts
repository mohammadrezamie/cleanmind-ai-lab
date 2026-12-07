import {expect, test} from "@playwright/test";

test("a hung classroom benchmark times out without losing the last measured replay", async ({page, baseURL}) => {
  const origin = new URL(baseURL!).origin;
  const external: string[] = [], errors: string[] = [];
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (!["http:", "https:"].includes(url.protocol) || url.origin === origin) return route.continue();
    external.push(url.href);
    return route.abort();
  });
  page.on("pageerror", error => errors.push(error.message));
  await page.clock.install();
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=inspect");
  await page.getByRole("navigation",{name:"Presentation chapters"})
    .getByRole("button",{name:"Algorithm Battle",exact:true}).click();
  const battle = page.getByRole("main",{name:"Algorithm Battle"});
  const run = battle.getByRole("button",{name:"Run comparison",exact:true});
  const duration = battle.getByLabel("Benchmark duration");
  const protocol = battle.getByLabel("Benchmark protocol");
  const clock = battle.getByLabel("Comparison clock");
  const delta = battle.getByLabel("Coverage difference");
  await duration.selectOption("5");
  await run.click();
  await expect(protocol).toContainText("5 s budget");
  await battle.getByRole("button",{name:"Final results",exact:true}).click();
  await expect(clock).toHaveText("5 / 5 s");
  const previous = await delta.textContent();

  let release = () => {}, resolveHeld = () => {};
  const waitForRelease = new Promise<void>(resolve => { release = resolve; });
  const held = new Promise<void>(resolve => { resolveHeld = resolve; });
  let attemptedLateDelivery = false;
  await page.route("**/api/benchmark", async route => {
    const response = await route.fetch();
    expect((await response.json()).duration_s).toBe(10);
    resolveHeld();
    await waitForRelease;
    try{await route.fulfill({response});}catch{/* The browser cancelled this request. */}
    attemptedLateDelivery = true;
  },{times:1});
  await duration.selectOption("10");
  await run.click();
  try{
    await held;
    await expect(battle.getByRole("status").filter({hasText:"نتیجهٔ اجرای قبلی نمایش داده می‌شود"})).toBeVisible();
    await expect(battle.getByRole("alert")).toHaveCount(0);
    await page.clock.fastForward(16_000);
    await expect(battle.getByRole("alert")).toContainText("Python benchmark timed out", {timeout:4_000});
    await expect(protocol).toContainText("5 s budget");
    await expect(clock).toHaveText("5 / 5 s");
    await expect(delta).toHaveText(previous ?? "");
    await duration.selectOption("20");
    await run.click();
    await expect(protocol).toContainText("20 s budget");
    await expect(clock).toHaveText("0 / 20 s");
    await expect(battle.getByRole("alert")).toHaveCount(0);
  }finally{release();}
  await expect.poll(()=>attemptedLateDelivery).toBe(true);
  await expect(protocol).toContainText("20 s budget");
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});

test("the classroom benchmark distinguishes the time limit from a real early stop", async ({page,baseURL}) => {
  const local=new URL(baseURL!).origin;
  const external:string[] = [];
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol)||url.origin===local)return route.continue();
    external.push(url.href);
    return route.abort();
  });
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/?view=inspect");
  await page.getByRole("navigation",{name:"Presentation chapters"})
    .getByRole("button",{name:"Algorithm Battle",exact:true}).click();
  const battle = page.getByRole("main",{name:"Algorithm Battle"});
  const baseline = battle.getByRole("region",{name:"Reactive baseline"});
  const integrated = battle.getByRole("region",{name:"Integrated mission"});
  const compare = async (duration:string) => {
    await battle.getByLabel("Benchmark duration").selectOption(duration);
    const received = page.waitForResponse(r=>r.url().endsWith("/api/benchmark")&&r.ok());
    await battle.getByRole("button",{name:"Run comparison",exact:true}).click();
    const data=await (await received).json();
    await expect(battle.getByLabel("Comparison clock")).toHaveText(`0 / ${duration} s`);
    await battle.getByRole("button",{name:"Final results",exact:true}).click();
    await expect(battle.getByLabel("Comparison clock")).toHaveText(`${duration} / ${duration} s`);
    return data.frames.at(-1).snapshots;
  };
  const full = await compare("5");
  expect(full.every((snapshot:{running:boolean})=>snapshot.running)).toBe(true);
  await expect(baseline.getByLabel("Controller outcome")).toHaveText("Time budget reached");
  await expect(integrated.getByLabel("Controller outcome")).toHaveText("Time budget reached");
  await battle.getByLabel("Benchmark scenario").selectOption("moving");
  await battle.getByLabel("Benchmark battery").selectOption("19");
  const stopped = await compare("30");
  expect(stopped[0].running).toBe(true);
  expect(stopped[1].running).toBe(false);
  expect(stopped[1].battery_mission.phase).toBe("blocked");
  expect(stopped[1].battery_mission.reason).toBe("map_unavailable");
  expect(stopped[1].metrics.elapsed_time_s).toBeLessThan(30);
  await expect(baseline.getByLabel("Controller outcome")).toHaveText("Time budget reached");
  await expect(integrated.getByLabel("Controller outcome")).toHaveText("Stopped early");
  await expect(integrated).toContainText("map_unavailable");
  expect(external).toEqual([]);
});

test("the compact battle retries an unavailable run on the same audience result reveal", async ({page,baseURL})=>{
  const origin=new URL(baseURL!).origin;
  const calls:unknown[]=[],egress:string[]=[],errors:string[]=[];
  page.on("pageerror",error=>errors.push(error.message));
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if(url.origin===origin)return route.continue();
    egress.push(url.origin);
    return route.abort();
  });
  const endpoint=origin+"/api/benchmark";
  await page.route(endpoint,route=>{
    calls.push(route.request().postDataJSON());
    if(calls.length===1)return route.fulfill({status:503,json:{detail:"Synthetic initial benchmark outage"}});
    return route.continue();
  });
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  const outage=page.waitForResponse(r=>r.url()===endpoint&&r.status()===503);
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Algorithm Battle",exact:true}).click();
  await outage;
  const battle=page.getByRole("main",{name:"Algorithm Battle"}),next=page.getByRole("button",{name:"بعدی",exact:true});
  await expect(battle.getByRole("alert")).toContainText("مقایسه انجام نشد");
  await expect(battle.getByLabel("Benchmark protocol")).toHaveCount(0);
  await next.click();
  await next.click();
  const reveal=page.getByLabel("Slide number");
  const number=await reveal.getAttribute("data-slide-number");
  expect(Number(number)).toBeGreaterThan(0);
  const recovered=page.waitForResponse(r=>r.url()===endpoint&&r.ok());
  await battle.getByRole("button",{name:"تلاش دوباره",exact:true}).press("Enter");
  const report=await (await recovered).json();
  expect(report.duration_s).toBe(20);
  expect(calls).toHaveLength(2);
  expect(calls[0]).toEqual(calls[1]);
  await expect(battle.getByLabel("Comparison clock")).toHaveText("20 / 20 s");
  await expect(battle.getByLabel("Controller outcome")).toHaveCount(2);
  await expect(battle.getByRole("alert")).toHaveCount(0);
  await expect(reveal).toHaveAttribute("data-slide-number",number!);
  await expect.poll(()=>battle.evaluate(el=>Math.max(el.scrollHeight-el.clientHeight,el.scrollWidth-el.clientWidth))).toBeLessThanOrEqual(1);
  expect(egress).toEqual([]);
  expect(errors).toEqual([]);
});
