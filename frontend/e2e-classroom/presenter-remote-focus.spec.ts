import { expect, test } from "@playwright/test";

test("presenter remote moves after an on-slide demonstration without stealing local keys", async ({ page, baseURL }) => {
  const local = new URL(baseURL!).origin;
  const external: string[] = [], errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (!["http:", "https:"].includes(url.protocol) || url.origin === local) return route.continue();
    external.push(url.origin);
    return route.abort();
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/");
  const overview = page.getByRole("button", { name: "Open chapter overview" });
  const slide = page.getByLabel("Slide number");
  const opening = await slide.getAttribute("data-slide-number");
  await overview.click();
  const dialog = page.getByRole("dialog", { name: "Chapter overview" });
  await dialog.getByRole("button", { name: "Final live simulation", exact: true }).press("PageDown");
  await expect(dialog).toBeVisible();
  await expect(slide).toHaveAttribute("data-slide-number", opening!);
  await dialog.getByRole("button", { name: "Final live simulation", exact: true }).click();
  const lab = page.getByRole("main", { name: "Final live simulation" });
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  const finalNumber = await slide.getAttribute("data-slide-number");
  await page.evaluate(() => Object.defineProperty(document.documentElement, "requestFullscreen", {
    value: () => Promise.reject(new Error("Native fullscreen denied for test")),
    configurable: true,
  }));
  const focus = lab.getByRole("button", { name: "Toggle simulation fullscreen" });
  await focus.press("Enter");
  await expect(focus).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("PageDown");
  await expect(lab).toBeVisible();
  await expect(focus).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("Escape");
  await expect(focus).toHaveAttribute("aria-pressed", "false");
  const algorithm = lab.getByLabel("Live algorithm");
  await algorithm.press("PageDown");
  await expect(slide).toHaveAttribute("data-slide-number", finalNumber!);
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await lab.getByLabel("Step live run").press("Space");
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
  await expect(slide).toHaveAttribute("data-slide-number", finalNumber!);
  await lab.getByLabel("Step live run").focus();
  await expect(lab.getByLabel("Step live run")).toBeFocused();
  await page.keyboard.press("PageDown");
  await expect(page.getByRole("main", { name: "References" })).toBeVisible({ timeout: 3500 });
  await page.keyboard.press("PageUp");
  await expect(lab).toBeVisible();
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  // A persistent on-slide camera button keeps native focus after activation.
  const planView = lab.getByRole("button", { name: "2D", exact: true });
  await planView.click();
  await expect(planView).toBeFocused();
  await expect(planView).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("PageUp");
  await expect(slide).toHaveAttribute("data-slide-number", String(Number(finalNumber) - 1));
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});
