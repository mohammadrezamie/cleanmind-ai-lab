import { expect, test } from "@playwright/test";

test("unconfirmed playback changes release the lab and use read-only recovery", async ({ page, baseURL }) => {
  const local = new URL(baseURL!).origin;
  const external: string[] = [], errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/*", route => {
    const url = new URL(route.request().url());
    if (!["http:", "https:"].includes(url.protocol) || url.origin === local) return route.continue();
    external.push(url.origin);
    return route.abort();
  });
  await page.clock.install();
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open chapter overview" }).click();
  await page.getByRole("dialog", { name: "Chapter overview" }).getByRole("button", { name: "Final live simulation", exact: true }).click();
  const lab = page.getByRole("main", { name: "Final live simulation" });
  const speed = lab.getByRole("combobox", { name: "Simulation playback speed" });
  const step = lab.getByRole("button", { name: "Step live run" });
  const tick = lab.getByLabel("Live simulation tick");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(speed).toHaveValue("1");

  let release = () => {}, held = () => {};
  const waitForRelease = new Promise<void>(resolve => { release = resolve; });
  const responseHeld = new Promise<void>(resolve => { held = resolve; });
  const writes: string[] = [], reads: string[] = [];
  await page.route(/\/api\/sessions\/[^/]+\/playback$/, async route => {
    const request = route.request();
    if (request.method() === "GET") {
      reads.push(request.url());
      if (reads.length === 1) return route.fulfill({ status: 503, body: "Temporary local read failure" });
      return route.continue();
    }
    writes.push(request.url());
    if (writes.length > 1) return route.continue();
    expect(request.postDataJSON()).toEqual({ rate: 2 });
    const applied = await route.fetch();
    expect(await applied.json()).toEqual({ rate: 2 });
    held();
    await waitForRelease;
    try { await route.fulfill({ response: applied }); } catch { /* The browser stopped waiting. */ }
  });
  await speed.selectOption("2");
  try {
    await responseHeld;
    await expect(step).toBeDisabled();
    await page.clock.fastForward(9_000);
    await expect(step).toBeEnabled({ timeout: 3500 });
    const retry = lab.getByRole("button", { name: "Verify playback speed" });
    await expect(retry).toBeEnabled();
    const bounds = await retry.boundingBox();
    expect(bounds).not.toBeNull();
    expect(bounds!.y + bounds!.height).toBeLessThanOrEqual(720);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
    await expect(speed).toHaveValue("");
    await expect(speed).toBeDisabled();
    await step.click();
    await expect(tick).toHaveText("1");
    await retry.click();
    await expect(speed).toHaveValue("2");
    await expect(speed).toBeEnabled();
    expect(reads).toEqual([writes[0], writes[0]]);
    expect(writes).toHaveLength(1);
    await expect(tick).toHaveText("1");
    await speed.selectOption("0.5");
    await expect(speed).toHaveValue("0.5");
    expect(writes).toHaveLength(2);
  } finally { release(); }
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});
