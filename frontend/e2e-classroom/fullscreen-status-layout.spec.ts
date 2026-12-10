import { expect, test } from "@playwright/test";

for (const viewport of [{ width: 1024, height: 768 }, { width: 1280, height: 660 }]) {
  test(`fullscreen denial preserves the classroom frame at ${viewport.width}×${viewport.height}`, async ({ page, baseURL }) => {
    const local = new URL(baseURL!).origin;
    const egress: string[] = [], errors: string[] = [];
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      if (!["http:", "https:"].includes(url.protocol) || url.origin === local) return route.continue();
      egress.push(url.origin);
      return route.abort();
    });
    page.on("pageerror", error => errors.push(error.message));
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize(viewport);
    await page.goto("/");
    await page.evaluate(() => {
      let attempts = 0;
      Object.defineProperty(document.documentElement, "requestFullscreen", {
        configurable: true,
        value: () => ++attempts === 1 ? Promise.reject(new Error("Denied for this test")) : Promise.resolve(),
      });
    });
    const stage = page.locator(".guided-deck > .deck-stage");
    const footer = page.locator(".guided-deck > .deck-footer");
    const slide = page.getByLabel("Slide number");
    const button = page.getByRole("button", { name: "Toggle fullscreen", exact: true });
    const notice = page.getByText(/Fullscreen unavailable|تمام‌صفحه فعال نشد/, { exact: false });
    await expect(slide).toHaveAttribute("data-slide-number", "1");
    const frame = async () => {
      const content = (await stage.boundingBox())!;
      const controls = (await footer.boundingBox())!;
      return [content.y, content.height, controls.y, controls.height];
    };
    const original = await frame();
    await button.press("Enter");
    await expect(notice).toBeVisible();
    await expect(slide).toHaveAttribute("data-slide-number", "1");
    expect(await frame()).toEqual(original);
    await expect(page.locator(".deck-header [aria-live='polite']")).toContainText("تمام‌صفحه فعال نشد");
    await expect(button).toBeFocused();
    await page.keyboard.press("PageDown");
    await expect(slide).toHaveAttribute("data-slide-number", "2");
    expect(await frame()).toEqual(original);
    await button.press("Enter");
    await expect(notice).toHaveCount(0);
    await expect(slide).toHaveAttribute("data-slide-number", "2");
    expect(await frame()).toEqual(original);
    expect(errors).toEqual([]);
    expect(egress).toEqual([]);
  });
}
