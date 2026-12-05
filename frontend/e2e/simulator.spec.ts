import { expect, test } from "@playwright/test";

test("browser displays and controls the Python-driven 3D simulation", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByText("CLEANMIND", { exact: false }).first()).toBeVisible();
  await expect(page.locator(".connection-state")).toContainText("PYTHON ENGINE CONNECTED");
  await expect(page.locator("canvas")).toBeVisible();
  await expect(page.locator(".code-window")).toContainText("front_clearance");

  const tickValue = page.locator(".simulation-readout b").first();
  const xValue = page.locator(".pose-grid strong").first();

  const initialX = await xValue.textContent();
  await page.getByRole("button", { name: "Start simulation" }).click();

  await expect.poll(async () => Number(await tickValue.textContent())).toBeGreaterThan(0);
  await expect.poll(async () => await xValue.textContent()).not.toBe(initialX);

  await page.getByRole("button", { name: "Pause simulation" }).click();
  const pausedTick = Number(await tickValue.textContent());
  await page.waitForTimeout(350);
  expect(Number(await tickValue.textContent())).toBe(pausedTick);

  await page.getByRole("button", { name: "Reset simulation" }).click();
  await expect.poll(async () => Number(await tickValue.textContent())).toBe(0);
});


test("sensor-derived map and actual mapping source are available", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("img", { name: "Sensor-derived occupancy grid" })).toBeVisible();
  await expect(page.locator(".occupancy-card")).toContainText("1 SCANS");
  await page.getByLabel("Algorithm source").selectOption("occupancy-grid");
  await expect(page.locator(".code-window")).toContainText("def update_scan");
  await page.getByRole("button", { name: "STEP" }).click();
  await expect(page.locator(".occupancy-card")).toContainText("2 SCANS");
  await page.getByRole("button", { name: "Reset simulation" }).click();
  await expect(page.locator(".occupancy-card")).toContainText("1 SCANS");
});
