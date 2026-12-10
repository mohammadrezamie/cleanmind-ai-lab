import { expect, test } from "@playwright/test";

test("the offline glossary finds Persian spelling variants without moving the reveal", async ({ page, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const outside: string[] = [];
  await page.route("**/*", route => {
    if (new URL(route.request().url()).origin === origin) return route.continue();
    outside.push(route.request().url());
    return route.abort();
  });
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/?view=inspect");
  const slide = page.getByLabel("Slide number");
  const before = await slide.innerText();
  const trigger = page.getByRole("button", { name: "Open technical glossary" });
  await trigger.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  const search = dialog.getByRole("searchbox");
  for (const query of ["نقشه سازی", "نقشه‌سازی", "موقعيت  معلوم", "سنجِش فاصله", "lidar"]) {
    const expected = /فاصله|lidar/i.test(query) ? "LiDAR" : "SLAM";
    await search.fill(query);
    await expect(dialog.locator("dt").filter({ hasText: new RegExp("^" + expected + "$") })).toBeVisible({ timeout: 1500 });
    await expect(dialog.locator("dt")).toHaveCount(1);
  }
  await search.press("PageDown");
  await expect(dialog).toBeVisible();
  await expect(slide).toHaveText(before);
  await search.fill("no matching term");
  await expect(dialog.getByRole("status")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(trigger).toBeFocused();
  await expect(slide).toHaveText(before);
  await trigger.press("Enter");
  await expect(search).toBeFocused();
  await expect(search).toHaveValue("");
  expect(outside).toEqual([]);
});
