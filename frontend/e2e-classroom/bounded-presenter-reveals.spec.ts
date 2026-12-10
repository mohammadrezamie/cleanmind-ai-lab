import { expect, test } from "@playwright/test";

const frames = [
  { path: "/", width: 1024, height: 768, webgl: false },
  { path: "/?view=study", width: 1280, height: 720, webgl: true },
] as const;

for (const { path, width, height, webgl } of frames) {
  test(`a presenter burst stays inside the anatomy reveal at ${width}×${height}`, async ({ page, baseURL }) => {
    const origin = new URL(baseURL!).origin;
    const external: string[] = [], errors: string[] = [];
    await page.route(/.*/, route => {
      const url = new URL(route.request().url());
      if (!/^https?:$/.test(url.protocol) || url.origin === origin) return route.continue();
      external.push(url.origin);
      return route.abort();
    });
    page.on("pageerror", error => errors.push(error.message));
    if (!webgl) await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      Reflect.set(HTMLCanvasElement.prototype, "getContext", function (this: HTMLCanvasElement, mode: string, ...args: unknown[]) {
        if (["webgl", "webgl2", "experimental-webgl"].includes(mode)) return null;
        return Reflect.apply(original, this, [mode, ...args]);
      });
    });
    await page.setViewportSize({ width, height });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    const header = page.getByRole("button", { name: "Open chapter overview" });
    await header.click();
    const overview = page.getByRole("dialog", { name: "Chapter overview" });
    const chapter = overview.getByRole("button", { name: "Robot anatomy", exact: true });
    const start = Number(await chapter.getAttribute("data-first-slide"));
    const end = Number(await chapter.getAttribute("data-last-slide"));
    expect(end - start).toBeGreaterThanOrEqual(5);
    await chapter.click();
    const slide = page.getByLabel("Slide number");
    const anatomy = page.getByRole("main", { name: "Robot anatomy" });
    await expect(slide).toHaveAttribute("data-slide-number", String(start));
    await expect(anatomy).toBeVisible();

    // Dispatch events in one frame against the actual window or header route.
    // These are distinct remote presses, not held-key repeat events.
    const burst = (key: string) => page.evaluate(({ key, fromHeader }) => {
      const target = fromHeader ? document.querySelector(".deck-header button[aria-label='Open chapter overview']")! : window;
      for (let i = 0; i < 12; i++) target.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true }));
    }, { key, fromHeader: webgl });

    await burst("PageDown");
    await expect(slide).toHaveAttribute("data-slide-number", String(end), { timeout: 3500 });
    await expect(anatomy).toBeVisible();

    await header.focus();
    await header.evaluate(button => button.dispatchEvent(new KeyboardEvent("keydown", {
      key: "PageDown", bubbles: true, cancelable: true, repeat: true,
    })));
    await expect(slide).toHaveAttribute("data-slide-number", String(end));
    await expect(header).toBeFocused();
    await page.keyboard.press("PageDown");
    const perception = page.getByRole("main", { name: "Perception experiment" });
    await expect(perception).toBeVisible();
    await expect(slide).toHaveAttribute("data-slide-number", String(end + 1));
    await expect(perception.getByLabel("Perception tick")).toHaveText("Tick 0");
    await page.keyboard.press("PageUp");
    await expect(anatomy).toBeVisible();
    await expect(slide).toHaveAttribute("data-slide-number", String(end));
    await burst("PageUp");
    await expect(slide).toHaveAttribute("data-slide-number", String(start));
    await expect(anatomy).toBeVisible();
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
  });
}
