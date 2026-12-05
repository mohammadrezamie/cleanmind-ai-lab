import { expect, test } from "@playwright/test";

test("a failed benchmark rerun preserves the verified classroom replay", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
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
  await expect(page.getByRole("alert")).toContainText("previous completed run");
  await expect(protocol).toContainText("5 s budget");
  await expect(clock).toHaveText("5 / 5 s");
  await expect(delta).toHaveText(measuredDelta);

  await run.click();
  await expect(protocol).toContainText("10 s budget");
  await expect(clock).toHaveText("0 / 10 s");
  await expect(page.getByRole("alert")).toHaveCount(0);
});
