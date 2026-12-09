import { expect, test } from "@playwright/test";

for (const viewport of [{ width: 1024, height: 768 }, { width: 1280, height: 720 }]) {
  test(`Recorded comparisons are explicit, scenario-specific, and replaceable at ${viewport.width}px`, async ({ page, baseURL }, info) => {
    const origin = new URL(baseURL!).origin;
    const calls: string[] = [], egress: string[] = [], errors: string[] = [];
    let serviceUnavailable = true;
    await page.route(/.*/, route => {
      const url = new URL(route.request().url());
      if (["http:", "https:"].includes(url.protocol) && url.origin !== origin) {
        egress.push(url.href);
        return route.abort();
      }
      return route.continue();
    });
    await page.route(origin + "/api/route-comparison", route => {
      calls.push(route.request().postDataJSON().scenario);
      return serviceUnavailable ? route.fulfill({ status: 503 }) : route.continue();
    });
    page.on("pageerror", error => errors.push(error.message));
    await page.setViewportSize(viewport);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    await page.getByRole("button", { name: "Open chapter overview" }).click();
    await page.getByRole("dialog", { name: "Chapter overview" }).getByRole("button", { name: "Route planning tournament", exact: true }).click();
    const arena = page.getByRole("main", { name: "Route planning tournament" });
    const recorded = arena.getByRole("button", { name: "Show recorded comparison" });
    const next = page.getByRole("button", { name: "بعدی", exact: true });
    const retry = arena.getByRole("button", { name: "Retry route comparison" });
    await expect(arena.getByRole("alert")).toBeVisible();
    await expect(arena.getByLabel("Route cost")).toHaveCount(0);
    await expect(recorded).toBeVisible({ timeout: 3500 });
    await recorded.press("Enter");
    await expect(arena.getByRole("status")).toContainText("اجرای زنده نیست");
    await expect(arena.getByRole("status")).toBeFocused();
    await expect(arena.getByLabel("Route cost")).toHaveText(["24", "24"]);
    await expect(arena.getByLabel("Expanded nodes")).toHaveText(["54", "181"]);
    expect(calls).toEqual(["furnished"]);
    await expect.poll(() => arena.evaluate(el => Math.max(el.scrollWidth - el.clientWidth, el.scrollHeight - el.clientHeight))).toBeLessThanOrEqual(1);
    await page.screenshot({path:info.outputPath("explicit-recorded-route.png"),animations:"disabled"});

    await next.click(); await next.click(); await next.click();
    await expect(arena.getByRole("alert")).toBeVisible();
    await expect(arena.getByLabel("Route cost")).toHaveCount(0);
    await recorded.click();
    await expect(arena.getByRole("status")).toContainText("اجرای زنده نیست");
    await expect(arena.getByLabel("Expanded nodes")).toHaveText(["108", "108"]);
    await expect(arena.getByLabel("Computed route")).toHaveCount(0);
    expect(calls).toEqual(["furnished", "blocked"]);

    serviceUnavailable = false;
    await retry.click();
    await expect(arena.getByRole("status")).toHaveText("PYTHON RESULTS READY");
    await expect(arena.getByLabel("Expanded nodes")).toHaveText(["108", "108"]);
    await expect(recorded).toHaveCount(0);
    expect(calls).toEqual(["furnished", "blocked", "blocked"]);
    expect(egress).toEqual([]);
    expect(errors).toEqual([]);
  });
}
