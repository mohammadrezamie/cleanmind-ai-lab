import { expect, test } from "@playwright/test";

test("chapter controls keep presenter keys working without taking keys from the slide", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/?view=inspect");
  const nav = page.getByRole("navigation", { name: "Presentation chapters" });
  const opening = nav.getByRole("button", { name: "Opening", exact: true });
  const anatomy = nav.getByRole("button", { name: "Robot anatomy", exact: true });
  const agenda = nav.getByRole("button", { name: "Presentation roadmap", exact: true });
  const industry = nav.getByRole("button", { name: "Real-world evolution", exact: true });
  const perception = nav.getByRole("button", { name: "Perception", exact: true });
  await opening.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(agenda).toBeFocused();
  await expect(agenda).toHaveAttribute("aria-current", "step");
  await page.keyboard.press("PageDown");
  await expect(industry).toBeFocused();
  await expect(industry).toHaveAttribute("aria-current", "step");
  await page.keyboard.press("PageDown");
  await expect(anatomy).toBeFocused();
  await page.keyboard.press("PageDown");
  await expect(perception).toBeFocused();
  await page.keyboard.press("PageUp");
  await expect(anatomy).toBeFocused();

  const slider = page.getByRole("slider", { name: "Part separation" });
  await slider.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(slider).toHaveValue("0.99");
  await expect(anatomy).toHaveAttribute("aria-current", "step");

  await page.getByRole("button", { name: "بعدی", exact: true }).focus();
  await page.keyboard.press("Home");
  await expect(opening).toBeFocused();
  await expect(opening).toHaveAttribute("aria-current", "step");
});
