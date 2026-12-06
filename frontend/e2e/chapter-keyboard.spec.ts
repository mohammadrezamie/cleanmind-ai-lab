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

test("rapid presenter key bursts stay within the anatomy steps without crashing the deck", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/");
  await page.getByRole("button", { name:"Open chapter overview" }).click();
  await page.getByRole("dialog", { name:"Chapter overview" }).getByRole("button", { name:/Robot anatomy/ }).click();
  const anatomy = page.getByRole("main", { name:"Robot anatomy" });
  const deck = page.locator(".presentation-root");
  const first = page.getByLabel("Slide step");
  await expect(first).toHaveText("1 / 6");
  // Deliver a presentation-remote burst before the next visual update.
  const burst = (key: string) => page.evaluate(key => {
    for (let i=0;i<12;i++) window.dispatchEvent(new KeyboardEvent("keydown",{key,cancelable:true}));
  },key);
  await burst("PageDown");
  await expect(deck).toHaveAttribute("data-slide-step","6");
  await expect(anatomy).toBeVisible();
  expect(errors).toEqual([]);

  await page.keyboard.press("PageDown");
  await expect(page.getByRole("main", { name:"Perception" })).toBeVisible();
  await page.keyboard.press("PageUp");
  await expect(anatomy).toBeVisible();
  await expect(first).toHaveText("6 / 6");
  await burst("PageUp");
  await expect(first).toHaveText("1 / 6");
  await expect(anatomy).toBeVisible();
  expect(errors).toEqual([]);
});
