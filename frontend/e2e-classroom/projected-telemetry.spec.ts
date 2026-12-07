import {expect, test} from "@playwright/test";

const projectors = [
  {width: 1280, height: 720, webgl: true},
  {width: 1280, height: 720, webgl: false},
  {width: 1920, height: 1080, webgl: true},
];

for (const {width, height, webgl} of projectors) {
  test(`the real LiDAR console remains legible at ${height}p (${webgl ? "WebGL" : "2D"})`,
    async ({page, baseURL}, info) => {
      const origin = new URL(baseURL!).origin;
      const outside: string[] = [], errors: string[] = [];
      await page.route("**/*", route => {
        const url = new URL(route.request().url());
        if (!["http:", "https:"].includes(url.protocol) || url.origin === origin) return route.continue();
        outside.push(url.href);
        return route.abort();
      });
      page.on("pageerror", error => errors.push(error.message));
      await page.setViewportSize({width, height});
      await page.emulateMedia({reducedMotion: "reduce"});
      if (!webgl) await page.addInitScript(() => {
        const original = HTMLCanvasElement.prototype.getContext;
        Reflect.set(HTMLCanvasElement.prototype, "getContext", function (this: HTMLCanvasElement, name: string, ...args: unknown[]) {
          if (["webgl", "webgl2", "experimental-webgl"].includes(name)) return null;
          return Reflect.apply(original, this, [name, ...args]);
        });
      });
      await page.goto("/");
      await page.getByRole("button", {name: "Open chapter overview"}).click();
      await page.getByRole("dialog", {name: "Chapter overview"}).getByRole("button", {name: "Final live simulation"}).click();
      const lab = page.getByRole("main", {name: "Final live simulation"});
      await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
      if (webgl) await expect(lab.locator("canvas")).toHaveAttribute("data-live-vacuum-rendered", "true");
      else await expect(lab.getByRole("img", {name: "Actual Python room state in two dimensions"})).toBeVisible();

      const step = page.waitForResponse(response => response.url().endsWith("/commands") && response.request().method() === "POST");
      await lab.getByRole("button", {name: "Step live run"}).click();
      const snapshot = await (await step).json();
      expect(snapshot.tick).toBe(1);
      const console = lab.getByLabel("Live sensor console");
      const valid = snapshot.sensors.range.filter((r: {valid: boolean; distance_m: number}) =>
        r.valid && Number.isFinite(r.distance_m) && r.distance_m >= 0);
      expect(valid.length).toBeGreaterThan(0);
      await expect(console.getByLabel("Sensor console tick")).toHaveText("1");
      await expect(console.getByLabel("Sensor beam counts")).toHaveText(snapshot.sensors.range.length + " / " + valid.length);
      await expect(console.getByLabel("Minimum measured range")).toHaveText(Math.min(...valid.map((r: {distance_m: number}) => r.distance_m)).toFixed(2) + " m");
      await expect(console.getByRole("img", {name: "Measured robot-relative range scan"})).toBeVisible();

      const projection = await console.evaluate(el => {
        const deck = el.closest<HTMLElement>(".guided-deck")!;
        const stage = el.closest<HTMLElement>("main")!;
        const dock = el.closest<HTMLElement>(".room-telemetry-dock")!;
        const scale = deck.getBoundingClientRect().width / deck.offsetWidth;
        const size = (selector: string) => Math.min(...Array.from(el.querySelectorAll(selector), item =>
          parseFloat(getComputedStyle(item).fontSize) * scale));
        const dockRect = dock.getBoundingClientRect(), contentRect = el.getBoundingClientRect();
        const inside = (a: DOMRect, b: DOMRect) =>
          a.left >= b.left - 1 && a.right <= b.right + 1 && a.top >= b.top - 1 && a.bottom <= b.bottom + 1;
        const fits = inside(contentRect, dockRect) && inside(dockRect, stage.getBoundingClientRect()) &&
          Array.from(el.querySelectorAll<HTMLElement>("dt, dd, .sensor-console-heading, .sensor-console-legend, small")).every(item =>
            item.scrollWidth <= item.clientWidth + 1 && item.scrollHeight <= item.clientHeight + 1);
        return {labels: size("dt"), values: size("dd"), heading: size(".sensor-console-heading strong"), fits};
      });
      expect(projection.fits, JSON.stringify(projection)).toBe(true);
      await page.screenshot({path: info.outputPath("projected-lidar.png"), animations: "disabled"});
      expect(projection.labels, JSON.stringify(projection)).toBeGreaterThanOrEqual(12);
      expect(projection.values, JSON.stringify(projection)).toBeGreaterThanOrEqual(16);
      expect(projection.heading, JSON.stringify(projection)).toBeGreaterThanOrEqual(14);
      expect(outside).toEqual([]);
      expect(errors).toEqual([]);
    });
}
