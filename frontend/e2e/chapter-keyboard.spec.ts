import { expect, test } from "@playwright/test";

test("chapter controls keep presenter keys working without taking keys from the slide", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const nav = page.getByRole("navigation", { name: "Presentation chapters" });
  const opening = nav.getByRole("button", { name: "Opening", exact: true });
  const anatomy = nav.getByRole("button", { name: "Robot anatomy", exact: true });
  const pipeline = nav.getByRole("button", { name: "Intelligence loop", exact: true });
  await opening.focus();
  await page.keyboard.press("ArrowRight");
  await expect(anatomy).toBeFocused();
  await expect(anatomy).toHaveAttribute("aria-current", "step");
  await page.keyboard.press("PageDown");
  await expect(pipeline).toBeFocused();
  await page.keyboard.press("PageUp");
  await expect(anatomy).toBeFocused();

  const slider = page.getByRole("slider", { name: "Part separation" });
  await slider.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(slider).toHaveValue("0.99");
  await expect(anatomy).toHaveAttribute("aria-current", "step");

  await page.getByRole("button", { name: "Next", exact: true }).focus();
  await page.keyboard.press("Home");
  await expect(opening).toBeFocused();
  await expect(opening).toHaveAttribute("aria-current", "step");
});
