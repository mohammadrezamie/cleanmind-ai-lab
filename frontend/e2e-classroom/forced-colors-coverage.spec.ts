import { expect, test } from "@playwright/test";

const palettes = [
  { name: "standard dark", forcedColors: "none", colorScheme: "dark" },
  { name: "forced dark", forcedColors: "active", colorScheme: "dark" },
  { name: "forced light", forcedColors: "active", colorScheme: "light" },
] as const;

for (const { name, forcedColors, colorScheme } of palettes) {
  test(`measured coverage chart remains readable in ${name}`, async ({ page, baseURL }, info) => {
    const origin = new URL(baseURL!).origin;
    const external: string[] = [];
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route(/.*/, route => {
      const url = new URL(route.request().url());
      if (!["http:", "https:"].includes(url.protocol) || url.origin === origin) return route.continue();
      external.push(url.origin);
      return route.abort();
    });
    await page.addInitScript(() => {
      const original = HTMLCanvasElement.prototype.getContext;
      Reflect.set(HTMLCanvasElement.prototype, "getContext", function (this: HTMLCanvasElement, type: string, ...args: unknown[]) {
        if (type === "webgl" || type === "webgl2" || type === "experimental-webgl") return null;
        return Reflect.apply(original, this, [type, ...args]);
      });
    });
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.emulateMedia({ colorScheme, forcedColors, reducedMotion: "reduce" });
    await page.goto("/");
    expect(await page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(forcedColors === "active");
    await page.getByRole("button", { name: "Open chapter overview" }).click();
    await page.getByRole("dialog", { name: "Chapter overview" })
      .getByRole("button", { name: "Algorithm Battle", exact: true }).click();
    const next = page.getByRole("button", { name: "بعدی", exact: true });
    await next.click();
    await next.click();
    const chart = page.getByRole("img", { name: "Measured coverage over comparison time" });
    await expect(chart).toBeVisible();
    await expect(page.getByLabel("Coverage difference")).toHaveText("0.09 pp");
    await expect(chart.locator("text")).toHaveText(["0%", "2.5%", "5%", "7.5%", "10%", "Reactive", "Integrated", "0 s", "20 s"]);
    const observation = await chart.evaluate(svg => {
      const probe = document.createElement("span");
      probe.style.cssText = "position:fixed;opacity:0;background-color:Canvas;color:CanvasText";
      document.body.append(probe);
      const canvas = getComputedStyle(probe).backgroundColor;
      const canvasText = getComputedStyle(probe).color;
      probe.remove();
      const colors = (selector: string, property: "fill" | "stroke") =>
        [...svg.querySelectorAll(selector)].map(node => getComputedStyle(node)[property]);
      const curves = [...svg.querySelectorAll("polyline")].map(node => ({
        dash: getComputedStyle(node).strokeDasharray,
        count: node.getAttribute("points")?.trim().split(/\s+/).length,
      }));
      return {
        canvas, canvasText, curves, labels: colors("text", "fill"),
        lines: colors("polyline", "stroke"), markers: colors("[data-coverage-marker]", "fill"),
      };
    });
    expect(observation.curves.map(curve => curve.count)).toEqual([21, 21]);
    expect(observation.curves[0].dash).not.toBe("none");
    expect(observation.curves[1].dash).toBe("none");
    await expect(chart.locator("rect[data-coverage-marker='0']")).toHaveCount(1);
    await expect(chart.locator("circle[data-coverage-marker='1']")).toHaveCount(1);
    if (forcedColors === "active") {
      const channels = (color: string) => {
        const match = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(color);
        expect(match, color).not.toBeNull();
        return match!.slice(1).map(Number);
      };
      const luminance = (color: string) => channels(color)
        .map(n => n / 255).map(n => n <= 0.04045 ? n / 12.92 : ((n + 0.055) / 1.055) ** 2.4)
        .reduce((sum, n, i) => sum + n * [0.2126, 0.7152, 0.0722][i], 0);
      const ratio = (a: string, b: string) => {
        const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
        return (hi + 0.05) / (lo + 0.05);
      };
      // The selected platform palette remains authoritative. Its contrast is
      // measured in these fixture palettes, not claimed for arbitrary themes.
      for (const fill of [...observation.labels, ...observation.lines, ...observation.markers]) {
        expect(fill).toBe(observation.canvasText);
        expect(ratio(fill, observation.canvas)).toBeGreaterThanOrEqual(4.5);
      }
    } else {
      expect(observation.lines).toEqual(["rgb(232, 183, 128)", "rgb(141, 217, 202)"]);
      expect(observation.markers).toEqual(observation.lines);
    }
    await chart.screenshot({ path: info.outputPath("coverage-chart.png"), animations: "disabled" });
    expect(external).toEqual([]);
    expect(errors).toEqual([]);
  });
}
