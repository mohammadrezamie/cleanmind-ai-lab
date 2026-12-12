import { expect, test, type Page, type WebSocketRoute } from "@playwright/test";

const streamPath = /\/api\/sessions\/[^/]+\/stream$/;

async function openFinalLab(page: Page) {
  await page.goto("/");
  await page.getByRole("button", { name: "Open chapter overview" }).click();
  await page.getByRole("dialog", { name: "Chapter overview" })
    .getByRole("button", { name: /Final live simulation/ }).click();
  return page.getByRole("main", { name: "Final live simulation" });
}

test("a dropped final-lab stream resumes real Python steps in the same experiment", async ({ page }) => {
  const connected = new Map<string, WebSocketRoute>();
  const attempts: string[] = [];
  let creates = 0;
  page.on("request", request => {
    if (request.method() === "POST" && new URL(request.url()).pathname === "/api/sessions") creates++;
  });
  await page.routeWebSocket(streamPath, client => {
    attempts.push(client.url());
    connected.set(client.url(), client.connectToServer());
  });
  const lab = await openFinalLab(page);
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await lab.getByLabel("Step live run").click();
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
  const original = attempts[0];
  // Playwright closes the native upstream socket using the browser's close
  // API, which only accepts 1000 or a custom code in 3000–4999.
  await connected.get(original)!.close({code: 4001});
  await expect.poll(() => attempts.length).toBeGreaterThan(1);
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  expect([...new Set(attempts)]).toEqual([original]);
  expect(creates).toBe(1);
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
  await lab.getByLabel("Step live run").click();
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("2");
});

test("persistent final-lab stream loss offers bounded retry without resetting the room", async ({ page }) => {
  let block = true;
  const attempts: string[] = [];
  await page.routeWebSocket(streamPath, client => {
    attempts.push(client.url());
    if (block) return void client.close({ code: 4001 });
    client.connectToServer();
  });
  const lab = await openFinalLab(page);
  const retry = lab.getByRole("button", { name: "Retry live connection" });
  await expect(retry).toBeVisible({timeout: 5000});
  await expect(lab.getByRole("status")).toContainText("قطع شد");
  await expect(lab.getByLabel("Step live run")).toBeDisabled();
  expect(attempts).toHaveLength(3);
  block = false;
  await retry.click();
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  expect([...new Set(attempts)]).toHaveLength(1);
  await lab.getByLabel("Step live run").click();
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
});

test("a silent final-lab stream freezes controls and resumes from the same Python session", async ({ page }) => {
  const attempts: string[] = [];
  let silence = false;
  let framesWhileSilent = 0;
  let releaseReconnect = () => {};
  const waitForReconnect = new Promise<void>(resolve => { releaseReconnect = resolve; });
  let creates = 0, steps = 0;

  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (request.method() === "POST" && path === "/api/sessions") creates++;
    if (request.method() === "POST" && path.endsWith("/commands") && request.postDataJSON().command === "single_step") steps++;
  });
  await page.routeWebSocket(streamPath, async client => {
    attempts.push(client.url());
    const attempt = attempts.length;
    const server = client.connectToServer();
    server.onMessage(async message => {
      if (attempt === 1 && silence) {framesWhileSilent++;return;}
      if (attempt > 1) await waitForReconnect;
      client.send(message);
    });
  });
  await page.emulateMedia({reducedMotion:"reduce"});
  const lab = await openFinalLab(page);
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  const button = lab.getByLabel("Step live run");
  const tick = lab.getByLabel("Live simulation tick");
  await button.click();
  await expect(tick).toHaveText("1");
  silence = true;
  try {
    await expect.poll(() => framesWhileSilent).toBeGreaterThan(0);
    await expect(lab.getByRole("status")).toContainText("تلاش برای اتصال دوباره", {timeout:8_000});
    await expect(button).toBeDisabled();
    await expect(tick).toHaveText("1");
    await expect.poll(() => attempts.length).toBe(2);
  } finally {releaseReconnect();}
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(tick).toHaveText("1");
  expect(creates).toBe(1);
  expect([...new Set(attempts)]).toHaveLength(1);
  await button.click();
  await expect(tick).toHaveText("2");
  expect(steps).toBe(2);
});

test("switching the room abandons a pending reconnect without releasing the new session", async ({ page, baseURL }) => {
  const local = new URL(baseURL!).origin;
  const egress: string[] = [], errors: string[] = [], attempts: string[] = [], released: string[] = [];
  let pausedConnection: WebSocketRoute|undefined;
  await page.route(/.*/, route => {
    const url = new URL(route.request().url());
    if (!["http:", "https:"].includes(url.protocol) || url.origin === local) return route.continue();
    egress.push(url.href);
    return route.abort();
  });
  page.on("pageerror", error => errors.push(error.message));
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (request.method() === "DELETE" && /^\/api\/sessions\/[^/]+$/.test(path)) released.push(path);
  });
  await page.routeWebSocket(streamPath, client => {
    const path = new URL(client.url()).pathname;
    attempts.push(path);
    const server = client.connectToServer();
    if (attempts.length === 1) pausedConnection = server;
    // Keep an actual same-session reconnection open without delivering frames.
    if (attempts.length > 1 && path === attempts[0]) server.onMessage(() => {});
  });
  await page.emulateMedia({reducedMotion:"reduce"});
  const lab = await openFinalLab(page);
  const step = lab.getByRole("button", {name:"Step live run"});
  const tick = lab.getByLabel("Live simulation tick");
  const speed = lab.getByLabel("Simulation playback speed");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await speed.selectOption("2");
  await expect(speed).toHaveValue("2");
  await step.click();
  await expect(tick).toHaveText("1");
  await pausedConnection!.close({code: 4001});
  await expect.poll(() => attempts.filter(path => path === attempts[0]).length).toBe(2);
  await expect(lab.getByRole("status")).toContainText("تلاش برای اتصال دوباره");
  await expect(step).toBeDisabled();
  await expect(speed).toBeDisabled();
  await expect(tick).toHaveText("1");
  await lab.getByLabel("Live room").selectOption("iranian-home");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(tick).toHaveText("0");
  await expect(speed).toHaveValue("1");
  await expect.poll(() => released).toEqual([attempts[0].replace(/\/stream$/, "")]);
  await step.click();
  await expect(tick).toHaveText("1");
  // Cross the old watchdog and first replay delay without advancing the new session clock.
  await new Promise(resolve => setTimeout(resolve, 5_800));
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  expect(attempts.filter(path => path === attempts[0])).toHaveLength(2);
  expect(new Set(attempts).size).toBe(2);
  expect(egress).toEqual([]);
  expect(errors).toEqual([]);
});
