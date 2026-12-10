import { expect, test } from "@playwright/test";
import type { BenchmarkResult } from "../src/types";

for (const viewport of [{ width: 1024, height: 768 }, { width: 1280, height: 720 }]) {
  test(`reduced-motion comparisons keep real midpoint evidence at ${viewport.width}px`, async ({ page, baseURL }, info) => {
    const origin = new URL(baseURL!).origin;
    const external: string[] = [];
    const errors: string[] = [];
    const measurements: string[] = [];
    await page.route(/.*/, route => {
      const url = new URL(route.request().url());
      if (!["http:", "https:"].includes(url.protocol) || url.origin === origin) return route.continue();
      external.push(url.href);
      return route.abort();
    });
    page.on("pageerror", error => errors.push(error.message));
    page.on("request", request => {
      const path = new URL(request.url()).pathname;
      if (request.method() === "POST" && ["/api/route-comparison", "/api/benchmark"].includes(path)) measurements.push(path);
    });
    await page.clock.install();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(viewport);
    await page.goto("/");
    const jump = async (name: string) => {
      await page.getByRole("button", { name: "Open chapter overview" }).click();
      await page.getByRole("dialog", { name: "Chapter overview" }).getByRole("button", { name, exact: true }).click();
    };
    const next = page.getByRole("button", { name: "بعدی", exact: true });

    await jump("Route planning tournament");
    const route = page.getByRole("main", { name: "Route planning tournament" });
    const index = route.getByLabel("Shared expansion index");
    await expect(route.getByRole("status")).toHaveText("PYTHON RESULTS READY");
    await expect(index).toHaveText("0 / 181");
    await next.click();
    // Changing only time cannot animate the shared index in reduced motion.
    await page.clock.runFor(450);
    await expect(index).toHaveText("90 / 181", { timeout: 2_000 });
    await expect(route.getByLabel("Expanded nodes")).toHaveText(["54", "90"]);
    await expect(route.getByLabel("Comparison conclusion")).toContainText("نمای ثابت");
    await page.screenshot({ path: info.outputPath("route-midpoint.png"), animations: "disabled" });
    await page.clock.runFor(1_200);
    await expect(index).toHaveText("90 / 181");
    if (viewport.width === 1280) {
      await page.emulateMedia({ reducedMotion: "no-preference" });
      await expect(route.getByLabel("Comparison conclusion")).toContainText("ترتیب واقعی");
      await page.clock.runFor(450);
      const movingIndex = Number((await index.textContent())?.split("/")[0]);
      expect(movingIndex).toBeGreaterThan(0);
      expect(movingIndex).toBeLessThan(90);
      await page.emulateMedia({ reducedMotion: "reduce" });
      await expect(index).toHaveText("90 / 181");
      await page.clock.runFor(450);
      await expect(index).toHaveText("90 / 181");
    }
    await next.click();
    await expect(route.getByLabel("Route cost")).toHaveText(["24", "24"]);
    await expect(route.getByLabel("Expanded nodes")).toHaveText(["54", "181"]);

    const measured = page.waitForResponse(response => response.url() === origin + "/api/benchmark" && response.ok());
    await jump("Algorithm Battle");
    const experiment = await (await measured).json() as BenchmarkResult;
    const midpoint = experiment.frames[Math.floor((experiment.frames.length - 1) / 2)];
    const battle = page.getByRole("main", { name: "Algorithm Battle" });
    const clock = battle.getByLabel("Comparison clock");
    await expect(clock).toHaveText("0 / 20 s");
    await next.click();
    await expect(clock).toHaveText(`${midpoint.time_s} / ${experiment.duration_s} s`, { timeout: 2_000 });
    const coverage = midpoint.snapshots.map(snapshot => snapshot.metrics.coverage_percent.toFixed(2) + "%");
    await expect(battle.locator(".battle-coverage strong")).toHaveText(coverage);
    await expect(battle.getByText(/نمای ثابت از میانه/)).toBeVisible();
    await page.screenshot({ path: info.outputPath("battle-midpoint.png"), animations: "disabled" });
    await page.clock.runFor(2_100);
    await expect(clock).toHaveText("10 / 20 s");
    await next.click();
    await expect(clock).toHaveText("20 / 20 s");
    await expect(battle.getByLabel("Coverage difference")).toHaveText("0.09 pp");
    const final=experiment.frames.at(-1)!;
    const [a,b]=final.snapshots.map(s=>s.metrics);
    await expect(battle.getByLabel("Energy difference")).toHaveText((b.energy_used_percent-a.energy_used_percent).toFixed(3)+" pp");
    await expect(battle.getByLabel("Distance difference")).toHaveText((b.distance_travelled_m-a.distance_travelled_m).toFixed(2)+" m");
    const chart=battle.getByRole("img",{name:"Measured coverage over comparison time"});
    const upper=Number(await chart.getAttribute("data-axis-max"));
    const maximum=Math.max(...experiment.frames.flatMap(frame=>frame.snapshots.map(s=>s.metrics.coverage_percent)));
    expect(upper).toBeGreaterThanOrEqual(maximum);
    expect(upper).toBeLessThanOrEqual(100);
    const points=(i:number)=>experiment.frames.map(frame=>(64+388*frame.time_s/experiment.duration_s)+","+(144-frame.snapshots[i].metrics.coverage_percent/upper*108)).join(" ");
    for(const i of [0,1])await expect(chart.locator('[data-coverage-series="'+i+'"]')).toHaveAttribute("points",points(i));
    await expect(chart.locator('[data-coverage-series="0"]')).toHaveAttribute("stroke-dasharray","6 4");
    await expect(chart.locator('[data-coverage-marker="0"]')).toHaveCount(1);
    await expect(chart.locator('[data-coverage-marker="1"]')).toHaveCount(1);
    await page.screenshot({path:info.outputPath("battle-measured-final.png"),animations:"disabled"});
    expect(measurements).toEqual(["/api/route-comparison", "/api/benchmark"]);
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
  });
}
