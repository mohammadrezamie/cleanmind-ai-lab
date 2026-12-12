import { expect, test } from "@playwright/test";

test("opening automatically separates and reassembles the robot", async ({ page }) => {
  await page.goto("/?view=inspect");
  await expect(page.getByRole("heading", { name: "Intelligence in motion." })).toBeVisible();
  await expect(page.locator(".robot-reveal canvas")).toBeVisible();
  const separation = page.getByLabel("Part separation");
  await expect.poll(async () => Number(await separation.inputValue()), { timeout: 15000 }).toBeGreaterThan(0.5);
  await expect(page.getByLabel("Assembly state")).toHaveText("Assembled", { timeout: 20000 });
  await expect(separation).toHaveValue("0");
  await page.getByRole("button", { name: "Explode", exact: true }).click();
  await expect(separation).toHaveValue("1");
  await page.getByRole("button", { name: "Assemble", exact: true }).click();
  await expect(separation).toHaveValue("0");
});

test("reduced motion, component selection and slide navigation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?view=inspect");
  await expect(page.getByLabel("Assembly state")).toHaveText("Assembled");
  await expect(page.getByRole("button", { name: "Replay reveal" })).toBeDisabled();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("heading", { name: "فهرست مطالب" })).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("heading", { name: "از نظافت تا هوش مصنوعی." })).toBeVisible();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByRole("heading", { name: "Inside the machine." })).toBeVisible();
  await page.getByRole("button", { name: "Battery", exact: true }).click();
  await expect(page.getByRole("button", { name: "Battery", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Part separation")).toHaveValue("1");
  await page.getByRole("button", { name: "بعدی", exact: true }).click();
  await expect(page.getByRole("heading", { name: "How does a robot see?" })).toBeVisible();
  await page.getByRole("navigation", {name:"Presentation chapters"}).getByRole("button",{name:"Intelligence loop",exact:true}).click();
  await expect(page.getByRole("heading", { name: "From perception to action." })).toBeVisible();
  await page.getByRole("button", { name: "آزمایشگاه کامل" }).click();
  await expect(page.locator(".connection-state")).toContainText("PYTHON ENGINE CONNECTED");
});


test("opening shows exact Persian credits and locally loaded fonts", async ({ page }) => {
  const external: string[] = [];
  page.on("request", request => {
    if (/^https?:/.test(request.url()) && !request.url().startsWith("http://127.0.0.1:")) external.push(request.url());
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?view=inspect");
  const credits = page.getByLabel("Presentation credits");
  for (const name of ["سید محمدرضا میرعمادی", "سید مهراد میرعمادی", "ابوالفضل نظر", "دکتر فاطمه سعادت"]) {
    await expect(credits.getByText(name, { exact: true })).toBeVisible();
  }
  const fonts = await page.evaluate(async () => {
    const fa = await document.fonts.load('400 18px "Vazirmatn Variable"', "ارائه‌دهندگان");
    const en = await document.fonts.load('800 48px "Manrope Variable"', "Intelligence");
    return { fa: fa.length, en: en.length };
  });
  expect(fonts.fa).toBeGreaterThan(0);
  expect(fonts.en).toBeGreaterThan(0);
  expect(external).toEqual([]);
});


test("technical terms retain English names with Persian explanations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?view=inspect");
  await page.getByRole("button", { name: "Open technical glossary" }).click();
  const glossary = page.getByRole("dialog");
  await expect(glossary).toBeVisible();
  await glossary.getByRole("searchbox").fill("SLAM");
  await expect(glossary.locator("dt").filter({hasText:/^SLAM$/})).toBeVisible();
  await expect(glossary.locator("dd[lang=fa][dir=rtl]")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(glossary).not.toBeVisible();
  await expect(page.getByRole("heading", { name: "Intelligence in motion." })).toBeVisible();
});


test("five algorithm chapters use the real Python source and independent experiments", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?view=inspect");
  const nav = page.getByRole("navigation", { name: "Presentation chapters" });
  const chapters = [
    ["Reactive Navigation", "def _baseline_command", "front_clearance = min("],
    ["Occupancy Grid Mapping", "def update_scan", "free.update("],
    ["Coverage Path Planning", "def choose_coverage_target", "queue = deque([start])"],
    ["A* Search", "def astar", "def heuristic("],
    ["Dynamic Window Approach", "def dynamic_window", "v_low, v_high ="]
  ] as const;
  for (const [title, signature, anchor] of chapters) {
    await nav.getByRole("button", { name: title, exact: true }).click();
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
    await expect(page.locator(".lesson-engine")).toHaveText("PYTHON CONNECTED");
    await expect(page.locator(".lesson-scene canvas")).toBeVisible();
    await expect(page.locator(".lesson-tick b")).toHaveText("0");
    await page.getByRole("button", { name: "Python source", exact: true }).click();
    await expect(page.getByLabel("Actual Python source")).toContainText(signature);
    await expect(page.locator(".lesson-code [data-highlight=true]")).toContainText(anchor);
    await page.getByRole("button", { name: "Live map", exact: true }).click();
    await expect(page.getByRole("img", { name: "Live inferred map" })).toBeVisible();
    await page.getByRole("button", { name: "Step", exact: true }).click();
    await expect(page.locator(".lesson-tick b")).toHaveText("1");
    await page.getByRole("button", { name: "Reset", exact: true }).click();
    await expect(page.locator(".lesson-tick b")).toHaveText("0");
  }
});

test("A-star lesson shows an actual route and rejects a blocked endpoint", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?view=inspect");
  await page.getByRole("navigation", { name: "Presentation chapters" }).getByRole("button", { name: "A* Search", exact: true }).click();
  await expect(page.getByLabel("Lesson telemetry")).toContainText("Route: found");
  await page.getByLabel("Lesson target column").fill("39");
  await page.getByLabel("Lesson target row").fill("29");
  await page.getByRole("button", { name: "Plan selected goal" }).click();
  await expect(page.getByLabel("Lesson telemetry")).toContainText("invalid_endpoint");
});


test("mathematics connects every algorithm to source and measured telemetry", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?view=inspect");
  const nav = page.getByRole("navigation", { name: "Presentation chapters" });
  for (const title of ["Reactive Navigation", "Occupancy Grid Mapping", "Coverage Path Planning", "A* Search", "Dynamic Window Approach"]) {
    await nav.getByRole("button", { name: title, exact: true }).click();
    await expect(page.locator(".lesson-engine")).toHaveText("PYTHON CONNECTED");
    await page.getByRole("button", { name: "Mathematics", exact: true }).click();
    const math = page.getByLabel("Mathematical foundations");
    await expect(math.getByLabel("Mathematical formula")).toBeVisible();
    await expect(math.getByLabel("Measured Python values")).toBeVisible();
    if (title === "A* Search") {
      await math.getByRole("button", { name: "Manhattan heuristic" }).click();
      await expect(math.getByLabel("Mathematical formula")).toContainText("h(n)");
    }
    if (title === "Dynamic Window Approach") {
      await math.getByRole("button", { name: "Candidate scoring" }).click();
      await expect(math.getByLabel("Mathematical formula")).toContainText("0.45H");
    }
    await math.getByRole("button", { name: "Related Python code" }).click();
    await expect(page.getByLabel("Actual Python source")).toBeVisible();
    await expect(page.locator(".lesson-code [data-highlight=true]")).toHaveCount(1);
  }
});


test("battery lesson displays real return plan and math", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?view=inspect");
  await page.getByRole("navigation", { name: "Presentation chapters" }).getByRole("button", { name: "Battery-Aware Mission Planning", exact: true }).click();
  await expect(page.locator(".lesson-engine")).toHaveText("PYTHON CONNECTED");
  const battery = page.getByLabel("Battery mission status");
  await expect(battery).toContainText("19.0%");
  await expect(battery).toContainText("Estimated return reserve:");
  await expect(page.getByLabel("Lesson telemetry")).toContainText("Mission: returning");
  await page.getByRole("button", { name: "Step", exact: true }).click();
  await expect(page.locator(".lesson-tick b")).toHaveText("1");
  await page.getByRole("button", { name: "Mathematics", exact: true }).click();
  await expect(page.getByLabel("Mathematical formula")).toContainText("ΔE");
  await page.getByRole("button", { name: "Related Python code" }).click();
  await expect(page.getByLabel("Actual Python source")).toContainText("def battery_decision");
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(battery).toContainText("19.0%");
});


test("integrated mission uses moving cart, battery and actual supervisor source", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?view=inspect");
  await page.getByRole("navigation", { name: "Presentation chapters" }).getByRole("button", { name: "Integrated Autonomous Mission", exact: true }).click();
  await expect(page.locator(".lesson-engine")).toHaveText("PYTHON CONNECTED");
  await expect(page.getByLabel("Battery mission status")).toContainText("19.0%");
  await expect(page.getByLabel("Integrated controller")).toContainText("Cart yields: 0");
  await page.getByRole("button", { name: "Step", exact: true }).click();
  await expect(page.getByLabel("Integrated controller")).toContainText("Controller: tracking");
  await page.getByRole("button", { name: "Mathematics", exact: true }).click();
  await expect(page.getByLabel("Mathematical formula")).toContainText("Safe");
  await page.getByRole("button", { name: "Related Python code" }).click();
  await expect(page.getByLabel("Actual Python source")).toContainText("def supervise_waypoint");
});


test("Algorithm Battle replays measured Python comparison at a common clock", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?view=inspect");
  await page.getByRole("navigation", { name: "Presentation chapters" }).getByRole("button", { name: "Algorithm Battle", exact: true }).click();
  await page.getByLabel("Benchmark duration").selectOption("5");
  const response = page.waitForResponse(r=>r.url().endsWith("/api/benchmark") && r.ok());
  await page.getByRole("button", { name: "Run comparison" }).click();
  const measured = await (await response).json();
  await expect(page.getByLabel("Comparison clock")).toHaveText("0 / 5 s");
  await expect(page.locator(".battle-scene canvas")).toHaveCount(2);
  await page.getByRole("button", { name: "Final results" }).click();
  await expect(page.getByLabel("Comparison clock")).toHaveText("5 / 5 s");
  const final = measured.frames[5].snapshots;
  await expect(page.getByRole("region", {name:"Reactive baseline"})).toContainText(final[0].metrics.coverage_percent.toFixed(2)+"%");
  await expect(page.getByRole("region", {name:"Integrated mission"})).toContainText(final[1].metrics.coverage_percent.toFixed(2)+"%");
  await expect(page.getByLabel("Coverage difference")).toHaveText((final[1].metrics.coverage_percent-final[0].metrics.coverage_percent).toFixed(2)+" pp");
});


test("industry, perception and localization chapters distinguish evidence from concepts", async ({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/?view=inspect");
  const nav=page.getByRole("navigation",{name:"Presentation chapters"});
  await nav.getByRole("button",{name:"Real-world evolution",exact:true}).click();
  await page.getByRole("button",{name:"Dyson 360 Vis Nav",exact:true}).click();
  await expect(page.getByLabel("Documented product capability")).toContainText("SLAM");
  await expect(page.getByRole("link",{name:/Dyson · official/})).toHaveAttribute("href",/dyson\.com/);
  await expect(page.getByLabel("Projected source references")).toHaveText("R9");
  await expect(page.locator(".industry-model")).toBeVisible();
  await expect(page.getByRole("img",{name:"Conceptual industry technology"})).toHaveCount(0);
  const response=page.waitForResponse(r=>r.url().endsWith("/api/perception")&&r.ok());
  await nav.getByRole("button",{name:"Perception",exact:true}).click();
  const measured=await (await response).json();
  await expect(page.getByLabel("Measured range reading")).toContainText(measured.snapshot.sensors.range[0].distance_m.toFixed(3)+" m");
  const noisyResponse=page.waitForResponse(r=>r.url().endsWith("/api/perception")&&r.ok());
  await page.getByLabel("Sensor noise").selectOption("0.05");
  const noisy=await (await noisyResponse).json();
  await expect(page.getByLabel("Measured range reading")).toContainText(noisy.snapshot.sensors.range[0].distance_m.toFixed(3)+" m");
  await page.getByRole("button",{name:"Show Python source"}).click();
  await expect(page.getByLabel("Actual range sensor source")).toContainText("def scan");
  await nav.getByRole("button",{name:"Localization and SLAM",exact:true}).click();
  const estimation=page.getByRole("main",{name:"Mapping localization and SLAM"});
  const cases=[
    {name:"Mapping",inputs:["x","z"],outputs:["m"],formula:"p(m | z₁:ₜ, x₁:ₜ)",implemented:true},
    {name:"Localization",inputs:["m","z","u"],outputs:["x"],formula:"p(xₜ | z₁:ₜ, u₁:ₜ, m)",implemented:false},
    {name:"SLAM",inputs:["z","u"],outputs:["x","m"],formula:"p(x₁:ₜ, m | z₁:ₜ, u₁:ₜ)",implemented:false},
    {name:"Mapping",inputs:["x","z"],outputs:["m"],formula:"p(m | z₁:ₜ, x₁:ₜ)",implemented:true},
  ];
  for(const entry of cases){
    const tab=estimation.getByRole("button",{name:entry.name,exact:true});
    await tab.click();
    await expect(tab).toHaveAttribute("aria-pressed","true");
    const diagram=estimation.getByRole("img",{name:"Conceptual estimation dependencies"});
    await expect(diagram).toBeVisible();
    await expect(diagram).toHaveAttribute("data-estimation",entry.name);
    for(const [role,ids] of [["input",entry.inputs],["output",entry.outputs]] as const){
      const tiles=diagram.locator('[data-estimate-role="'+role+'"]');
      await expect(tiles).toHaveCount(ids.length);
      for(let i=0;i<ids.length;i++){
        await expect(tiles.nth(i)).toBeVisible();
        await expect(tiles.nth(i)).toHaveAttribute("data-estimate-symbol",ids[i]);
      }
    }
    const status=estimation.getByLabel("Implementation status");
    await expect(status).toBeVisible();
    await expect(status).toHaveAttribute("data-implemented",String(entry.implemented));
    await expect(status.getByText(entry.implemented?"پیاده‌سازی شده در CleanMind":"مفهوم پژوهشی · پیاده‌سازی نشده",{exact:true})).toBeVisible();
    const formula=estimation.getByLabel("Estimation formula");
    await expect(formula).toBeVisible();
    await expect(formula).toHaveText(entry.formula);
    await expect(formula).toHaveCSS("direction","ltr");
  }
});


test("canonical storyboard, overview and conclusion separate optional appendix", async ({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/?view=inspect");
  const nav=page.getByRole("navigation",{name:"Presentation chapters"});
  const names=["Opening","Presentation roadmap","Real-world evolution","Robot anatomy","Perception","Sensor evolution","Occupancy Grid Mapping","Localization and SLAM","Reactive Navigation","Coverage Path Planning","A* Search","Dynamic Window Approach","Battery-Aware Mission Planning","Integrated Autonomous Mission","Algorithm evolution","Route planning tournament","Algorithm Battle","Future of embodied AI","Conclusion","References","Final live simulation","Thank you","Intelligence loop","Live laboratory"];
  await expect(nav.getByRole("button")).toHaveCount(names.length);
  for (let i=0;i<names.length;i++) await expect(nav.getByRole("button").nth(i)).toHaveAttribute("aria-label",names[i]);
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  const dialog=page.getByRole("dialog",{name:"Chapter overview"});
  await expect(dialog.getByRole("heading",{name:"فهرست اسلایدها"})).toBeVisible();
  await expect(dialog).not.toContainText("دقیقه");
  await expect(dialog).not.toContainText("ارائه‌دهنده");
  await expect(dialog.locator("[data-first-slide]")).toHaveCount(22);
  await dialog.getByRole("button",{name:/Conclusion/}).click();
  await expect(page.getByRole("heading",{name:/فراتر از حرکت/})).toBeVisible();
  await page.getByRole("button",{name:"ورود به شبیه‌سازی نهایی"}).click();
  await expect(page.getByRole("main",{name:"Final live simulation"})).toBeVisible();
  await page.getByRole("button",{name:"قبلی",exact:true}).click();
  await expect(page.getByRole("main",{name:"References"})).toBeVisible();
  await page.getByRole("button",{name:"بعدی",exact:true}).click();
  await expect(page.getByRole("main",{name:"Final live simulation"})).toBeVisible();
  await page.getByRole("button",{name:"بعدی",exact:true}).click();
  await expect(page.getByRole("main",{name:"Thank you"})).toBeVisible();
  await expect(page.getByRole("button",{name:"بعدی",exact:true})).toBeDisabled();
  await nav.getByRole("button",{name:"Thank you",exact:true}).focus();
  await page.keyboard.press("ArrowLeft");
  await expect(nav.getByRole("button",{name:"Thank you",exact:true})).toHaveAttribute("aria-current","step");
});


test("studio scene switches between 3D and measured 2D without resetting Python", async ({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1440,height:900});
  await page.goto("/?view=inspect");
  await expect(page.locator(".robot-reveal canvas")).toBeVisible();
  await expect(page.locator(".robot-reveal canvas")).toHaveAttribute("data-robot-chassis-render-state","assembled");
  await page.screenshot({path:testInfo.outputPath("studio-assembled-chassis.png"),animations:"disabled"});
  await page.getByRole("button",{name:"Explode",exact:true}).click();
  await expect(page.getByLabel("Assembly state")).toHaveText("Exploded");
  await expect(page.locator(".robot-reveal canvas")).toHaveAttribute("data-robot-board-detail-rendered","true");
  await expect(page.locator(".robot-reveal canvas")).toHaveAttribute("data-robot-chassis-render-state","exploded");
  await page.screenshot({path:testInfo.outputPath("studio-exploded.png"),animations:"disabled"});
  await page.getByRole("button",{name:"Assemble",exact:true}).click();
  await expect(page.getByLabel("Assembly state")).toHaveText("Assembled");
  await expect(page.locator(".robot-reveal canvas")).toHaveAttribute("data-robot-chassis-render-state","assembled");
  await page.screenshot({path:testInfo.outputPath("studio-reassembled-chassis.png"),animations:"disabled"});
  await page.getByRole("navigation",{name:"Presentation chapters"}).getByRole("button",{name:"A* Search",exact:true}).click();
  await expect(page.locator(".lesson-engine")).toHaveText("PYTHON CONNECTED");
  await expect(page.locator(".lesson-scene canvas")).toBeVisible();
  await page.getByRole("button",{name:"Step",exact:true}).click();
  await expect(page.locator(".lesson-tick b")).toHaveText("1");
  await page.screenshot({path:testInfo.outputPath("studio-room.png"),animations:"disabled"});
  const views=page.getByRole("group",{name:"Room view"});
  await views.getByRole("button",{name:"Top",exact:true}).click();
  await expect(views.getByRole("button",{name:"Top",exact:true})).toHaveAttribute("aria-pressed","true");
  await expect(page.locator(".lesson-scene canvas")).toBeVisible();
  await views.getByRole("button",{name:"2D",exact:true}).click();
  await expect(page.getByRole("img",{name:"Actual Python room state in two dimensions"})).toBeVisible();
  await expect(page.locator(".lesson-tick b")).toHaveText("1");
  await page.getByRole("button",{name:"Step",exact:true}).click();
  await expect(page.locator(".lesson-tick b")).toHaveText("2");
  await views.getByRole("button",{name:"3D",exact:true}).click();
  await expect(page.locator(".lesson-scene canvas")).toBeVisible();
  await expect(page.locator(".lesson-tick b")).toHaveText("2");
});


test("projector layout exposes goal controls and isolates A-star in Persian", async ({page})=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1440,height:900});
  await page.goto("/?view=inspect");
  await page.getByRole("navigation",{name:"Presentation chapters"}).getByRole("button",{name:"A* Search",exact:true}).click();
  await expect(page.locator(".lesson-engine")).toHaveText("PYTHON CONNECTED");
  await expect(page.locator(".lesson-takeaway bdi").first()).toHaveText("A*");
  const target=await page.getByLabel("Lesson target column").boundingBox();
  const footer=await page.locator(".deck-footer").boundingBox();
  expect(target).not.toBeNull();
  expect(footer).not.toBeNull();
  expect(target!.y+target!.height).toBeLessThan(footer!.y);
});


test("Persian direction stays right-aligned and technical content stays LTR throughout the deck", async ({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1440,height:900});
  await page.goto("/?view=inspect");
  const nav=page.getByRole("navigation",{name:"Presentation chapters"});
  await expect(page.getByLabel("Presentation credits")).toHaveCSS("direction","rtl");
  await expect(page.getByLabel("Presentation credits")).toHaveCSS("text-align","right");
  await expect(page.locator(".deck-stage h1")).toHaveCSS("direction","ltr");
  await page.getByRole("button",{name:"Open technical glossary"}).click();
  const glossary=page.getByRole("dialog");
  await glossary.getByRole("searchbox").fill("Heuristic");
  await expect(glossary.locator("dd")).toHaveCSS("text-align","right");
  await expect(glossary.locator("dd bdi")).toHaveText("A*");
  await expect(glossary.locator("dd bdi")).toHaveCSS("direction","ltr");
  await glossary.getByRole("searchbox").fill("نقشه");
  await expect(glossary.getByRole("searchbox")).toHaveCSS("direction","rtl");
  await page.keyboard.press("Escape");
  for(const name of ["Real-world evolution","Robot anatomy","Perception","Localization and SLAM","A* Search","Conclusion"]){
    await nav.getByRole("button",{name,exact:true}).click();
    const paragraphs=page.locator(".deck-stage [lang=fa][dir=rtl]");
    expect(await paragraphs.count()).toBeGreaterThan(0);
    for(const element of await paragraphs.all()){
      await expect(element).toHaveCSS("direction","rtl");
      await expect(element).toHaveCSS("text-align","right");
    }
  }
  await nav.getByRole("button",{name:"A* Search",exact:true}).click();
  await expect(page.locator(".lesson-engine")).toHaveText("PYTHON CONNECTED");
  await page.getByRole("button",{name:"Mathematics",exact:true}).click();
  await expect(page.getByLabel("Mathematical formula")).toHaveCSS("direction","ltr");
  await expect(page.getByLabel("Mathematical formula")).toHaveCSS("text-align","left");
  await expect(page.locator(".math-example bdi")).toHaveText("g=6, h=4 → f=10");
  await expect(page.locator(".math-example bdi")).toHaveCSS("direction","ltr");
  await expect(page.locator(".math-example")).not.toContainText("[[");
  await page.screenshot({path:testInfo.outputPath("studio-bilingual-math.png"),animations:"disabled"});
  await page.getByRole("button",{name:"Related Python code"}).click();
  await expect(page.getByLabel("Actual Python source")).toHaveCSS("direction","ltr");
  await expect(page.getByLabel("Actual Python source")).toHaveCSS("text-align","left");
});


test("Persian-first deck places slide order and navigation from right to left",async ({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1440,height:900});
  await page.goto("/?view=inspect");
  const root=page.locator(".presentation-root");
  await expect(root).toHaveAttribute("lang","fa");
  await expect(root).toHaveCSS("direction","rtl");
  const nav=page.getByRole("navigation",{name:"Presentation chapters"});
  const opening=nav.getByRole("button",{name:"Opening",exact:true});
  const industry=nav.getByRole("button",{name:"Real-world evolution",exact:true});
  const first=await opening.boundingBox(),second=await industry.boundingBox();
  expect(first!.x).toBeGreaterThan(second!.x);
  const previous=await page.getByRole("button",{name:"قبلی",exact:true}).boundingBox();
  const next=await page.getByRole("button",{name:"بعدی",exact:true}).boundingBox();
  expect(previous!.x).toBeGreaterThan(next!.x);
  const copy=await page.locator(".reveal-copy").boundingBox(),model=await page.locator(".reveal-visual").boundingBox();
  expect(copy!.x).toBeGreaterThan(model!.x);
  await page.screenshot({path:testInfo.outputPath("studio-rtl-opening.png"),animations:"disabled"});
  await opening.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(nav.getByRole("button",{name:"Presentation roadmap",exact:true})).toHaveAttribute("aria-current","step");
  await page.keyboard.press("ArrowRight");
  await expect(opening).toHaveAttribute("aria-current","step");
  await nav.getByRole("button",{name:"A* Search",exact:true}).click();
  await expect(page.locator(".lesson-engine")).toHaveText("PYTHON CONNECTED");
  const world=await page.locator(".lesson-world").boundingBox(),inspector=await page.locator(".lesson-inspector").boundingBox();
  expect(inspector!.x).toBeGreaterThan(world!.x);
  await expect(page.getByRole("img",{name:"Live inferred map"})).toHaveCSS("direction","ltr");
  await page.getByRole("button",{name:"Mathematics",exact:true}).click();
  await expect(page.getByLabel("Mathematical formula")).toHaveCSS("direction","ltr");
  await page.screenshot({path:testInfo.outputPath("studio-rtl-lesson.png"),animations:"disabled"});
});


test("IDE source view preserves exact Python, real line numbers and presenter controls",async ({page},testInfo)=>{
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.setViewportSize({width:1440,height:900});
  await page.goto("/?view=inspect");
  const nav=page.getByRole("navigation",{name:"Presentation chapters"});
  const response=page.waitForResponse(r=>r.url().endsWith("/api/algorithms/astar/source")&&r.ok());
  await nav.getByRole("button",{name:"A* Search",exact:true}).click();
  const actual=await (await response).json();
  await page.getByRole("button",{name:"Python source",exact:true}).click();
  const editor=page.getByLabel("Python code viewer");
  await expect(editor).toContainText(actual.path);
  await expect(editor.locator(".syntax-keyword").first()).toBeVisible();
  await expect(editor.locator(".ide-line-number").first()).toHaveText(String(actual.line_start));
  const rendered=await editor.locator(".ide-line-text").allTextContents();
  expect(rendered.map((s,i)=>s===" "&&actual.code.split("\n")[i]===""?"":s).join("\n")).toBe(actual.code);
  await expect(editor.locator("[data-highlight=true]")).toHaveCount(1);
  await editor.getByRole("button",{name:"Increase code font size"}).click();
  await expect(editor.getByLabel("Code font size",{exact:true})).toHaveText("17px");
  await editor.getByRole("button",{name:"Wrap code lines"}).click();
  await expect(editor.getByRole("button",{name:"Wrap code lines"})).toHaveAttribute("aria-pressed","true");
  const sourcePane=editor.getByLabel("Actual Python source");
  await expect(sourcePane).toHaveCSS("direction","ltr");
  await expect(sourcePane).toHaveCSS("text-align","left");
  await expect(editor.locator(".ide-line-text").first()).toHaveCSS("text-align","left");
  await expect(editor.locator(".ide-line-text").first()).toHaveCSS("direction","ltr");
  const gutter=await editor.locator(".ide-line-number").first().boundingBox();
  const codeText=await editor.locator(".ide-line-text").first().boundingBox();
  const ide=await editor.boundingBox();
  const explanation=await page.locator(".lesson-inspector").boundingBox();
  expect(gutter!.x).toBeLessThan(codeText!.x);
  expect(ide!.x+ide!.width).toBeLessThanOrEqual(explanation!.x);
  await page.screenshot({path:testInfo.outputPath("studio-python-ide.png"),animations:"disabled"});
  await page.getByRole("button",{name:"Live map",exact:true}).click();
  await expect(page.locator(".lesson-scene canvas")).toBeVisible();
});
