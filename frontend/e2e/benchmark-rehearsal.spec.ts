import { expect, test } from "@playwright/test";

test("a failed benchmark rerun preserves the verified classroom replay", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?view=inspect");
  await page.getByRole("navigation", { name: "Presentation chapters" })
    .getByRole("button", { name: "Algorithm Battle", exact: true }).click();

  const run = page.getByRole("button", { name: "Run comparison" });
  const duration = page.getByLabel("Benchmark duration");
  const protocol = page.getByLabel("Benchmark protocol");
  const clock = page.getByLabel("Comparison clock");
  const delta = page.getByLabel("Coverage difference");
  await duration.selectOption("5");
  await run.click();
  await expect(protocol).toContainText("5 s budget");
  await page.getByRole("button", { name: "Final results" }).click();
  await expect(clock).toHaveText("5 / 5 s");
  const measuredDelta = (await delta.textContent())!;

  await page.route("**/api/benchmark", route => route.fulfill({ status: 503 }), { times: 1 });
  await duration.selectOption("10");
  await run.click();
  await expect(page.getByRole("alert")).toContainText("Python benchmark failed");
  await expect(page.getByRole("alert")).toContainText("نتیجهٔ اجرای قبلی نمایش داده می‌شود");
  await expect(protocol).toContainText("5 s budget");
  await expect(clock).toHaveText("5 / 5 s");
  await expect(delta).toHaveText(measuredDelta);

  await run.click();
  await expect(protocol).toContainText("10 s budget");
  await expect(clock).toHaveText("0 / 10 s");
  await expect(page.getByRole("alert")).toHaveCount(0);
});

test("guided comparison retries an interrupted first run without leaving the slide", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.route("**/api/benchmark", route => route.fulfill({ status: 503 }), { times: 1 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open chapter overview" }).click();
  await page.getByRole("dialog", { name: "Chapter overview" })
    .getByRole("button", { name: /Algorithm Battle/ }).click();
  const battle = page.getByRole("main", { name: "Algorithm Battle" });
  const retry = battle.getByRole("button", { name: "تلاش دوباره", exact: true });
  await expect(battle.getByRole("alert")).toBeVisible();
  await expect(battle.getByLabel("Benchmark protocol")).toHaveCount(0);
  await expect(retry).toBeVisible({ timeout: 3_000 });
  await expect.poll(() => battle.evaluate(el => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);

  const response = page.waitForResponse(r => r.url().endsWith("/api/benchmark") && r.ok());
  await retry.click();
  const measured = await (await response).json();
  expect(measured.duration_s).toBe(20);
  expect(measured.frames.at(-1)?.time_s).toBe(20);
  await expect(battle.getByLabel("Benchmark protocol")).toContainText("20 s budget");
  await expect(battle.getByLabel("Comparison clock")).toHaveText("0 / 20 s");
  await expect(retry).toHaveCount(0);
  await expect(battle.getByRole("alert")).toHaveCount(0);

  const next = page.getByRole("button", { name: "بعدی", exact: true });
  await next.click();
  await next.click();
  await expect(battle.getByLabel("Comparison clock")).toHaveText("20 / 20 s");
  const snapshots = measured.frames.at(-1).snapshots;
  const delta = snapshots[1].metrics.coverage_percent - snapshots[0].metrics.coverage_percent;
  await expect(battle.getByLabel("Coverage difference")).toHaveText(delta.toFixed(2) + " pp");
  await expect.poll(() => battle.evaluate(el => el.scrollHeight - el.clientHeight)).toBeLessThanOrEqual(1);
});
