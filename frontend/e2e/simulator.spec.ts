import { expect, test } from "@playwright/test";

test("browser displays and controls the Python-driven 3D simulation", async ({ page }) => {
  await page.goto("/?view=lab");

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

  const pauseResponse = page.waitForResponse(response =>
    response.url().endsWith("/commands") && response.request().postDataJSON().command === "pause"
  );
  await page.getByRole("button", { name: "Pause simulation" }).click();
  const paused = await (await pauseResponse).json();
  expect(paused.running).toBe(false);
  const pausedTick = paused.tick;
  await expect(page.locator(".scene-state")).toContainText("SIMULATION PAUSED");
  await expect(tickValue).toHaveText(String(pausedTick));
  await page.waitForTimeout(350);
  expect(Number(await tickValue.textContent())).toBe(pausedTick);

  await page.getByRole("button", { name: "Reset simulation" }).click();
  await expect.poll(async () => Number(await tickValue.textContent())).toBe(0);
});


test("sensor-derived map and actual mapping source are available", async ({ page }) => {
  await page.goto("/?view=lab");
  await expect(page.getByRole("img", { name: "Sensor-derived occupancy grid" })).toBeVisible();
  await expect(page.locator(".occupancy-card")).toContainText("1 SCANS");
  await page.getByLabel("Algorithm source").selectOption("occupancy-grid");
  await expect(page.locator(".code-window")).toContainText("def update_scan");
  await page.getByRole("button", { name: "STEP" }).click();
  await expect(page.locator(".occupancy-card")).toContainText("2 SCANS");
  await page.getByRole("button", { name: "Reset simulation" }).click();
  await expect(page.locator(".occupancy-card")).toContainText("1 SCANS");
});


test("A* route is planned by Python and then executed in the browser", async ({ page }) => {
  await page.goto("/?view=lab");
  await expect(page.locator(".connection-state")).toContainText("PYTHON ENGINE CONNECTED");
  await page.getByRole("button", { name: "PLAN ROUTE" }).click();
  await expect(page.locator(".navigation-status")).toContainText("Route: found");
  await expect(page.locator(".code-window")).toContainText("def astar");
  await page.getByRole("button", { name: "Start simulation" }).click();
  await expect(page.locator(".navigation-status")).toContainText("Route: arrived", { timeout: 25000 });
  await expect(page.locator(".pose-grid strong").first()).toContainText("2.10");
  await page.getByRole("button", { name: "Reset simulation" }).click();
  await expect(page.locator(".navigation-status")).toContainText("Route: idle");
});


test("systematic coverage selects a target and moves using real Python", async ({ page }) => {
  await page.goto("/?view=lab");
  await expect(page.locator(".connection-state")).toContainText("PYTHON ENGINE CONNECTED");
  await page.getByRole("button", { name: "SYSTEMATIC COVERAGE" }).click();
  await expect(page.getByLabel("Coverage mission")).toContainText("Targets selected: 1");
  await expect(page.locator(".code-window")).toContainText("def choose_coverage_target");
  await expect(page.locator(".navigation-status")).toContainText("Route: found");
  const tickValue = page.locator(".simulation-readout b").first();
  await page.getByRole("button", { name: "Start simulation" }).click();
  await expect.poll(async () => Number(await tickValue.textContent())).toBeGreaterThan(5);
  await page.getByRole("button", { name: "Reset simulation" }).click();
  await expect(page.getByLabel("Coverage mission")).toHaveCount(0);
});


test("DWA displays real velocity candidates and executes the selected command", async ({ page }) => {
  await page.goto("/?view=lab");
  await expect(page.locator(".connection-state")).toContainText("PYTHON ENGINE CONNECTED");
  await page.getByRole("button", { name: "DWA LOCAL GOAL" }).click();
  await expect(page.getByLabel("DWA decision")).toContainText("velocity candidates");
  await expect(page.locator(".code-window")).toContainText("def dynamic_window");
  await page.getByRole("button", { name: "STEP" }).click();
  await expect(page.getByLabel("DWA decision")).toContainText("Local status: tracking");
  await expect(page.locator(".simulation-readout b").first()).toHaveText("1");
  await page.getByRole("button", { name: "Reset simulation" }).click();
  await expect(page.getByLabel("DWA decision")).toHaveCount(0);
});


test("moving cart scenario advances and resets through Python", async ({ page }) => {
  await page.goto("/?view=lab");
  await expect(page.locator(".connection-state")).toContainText("PYTHON ENGINE CONNECTED");
  await page.getByLabel("Simulation scenario").selectOption("moving-room");
  await expect(page.locator(".scene-toolbar")).toContainText("MOVING CART CHALLENGE");
  await expect(page.getByLabel("Moving obstacle metrics")).toContainText("Cart time: 0.0 s");
  await page.getByRole("button", { name: "STEP" }).click();
  await expect(page.getByLabel("Moving obstacle metrics")).toContainText("Cart time: 0.1 s");
  await page.getByRole("button", { name: "Reset simulation" }).click();
  await expect(page.getByLabel("Moving obstacle metrics")).toContainText("Cart time: 0.0 s");
  await page.getByLabel("Simulation scenario").selectOption("baseline-room");
  await expect(page.getByLabel("Moving obstacle metrics")).toHaveCount(0);
});
