import { expect, test } from "@playwright/test";

test("opening automatically separates and reassembles the robot", async ({ page }) => {
  await page.goto("/");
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
  await page.goto("/");
  await expect(page.getByLabel("Assembly state")).toHaveText("Assembled");
  await expect(page.getByRole("button", { name: "Replay reveal" })).toBeDisabled();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("heading", { name: "Inside the machine." })).toBeVisible();
  await page.getByRole("button", { name: "Battery", exact: true }).click();
  await expect(page.getByRole("button", { name: "Battery", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Part separation")).toHaveValue("1");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByRole("heading", { name: "From perception to action." })).toBeVisible();
  await page.getByRole("button", { name: "Open live laboratory" }).click();
  await expect(page.locator(".connection-state")).toContainText("PYTHON ENGINE CONNECTED");
});
