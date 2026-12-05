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
  const connected = new Map<string, { client: WebSocketRoute; server: WebSocketRoute }>();
  const attempts: string[] = [];
  let creates = 0;
  page.on("request", request => {
    if (request.method() === "POST" && new URL(request.url()).pathname === "/api/sessions") creates++;
  });
  await page.routeWebSocket(streamPath, client => {
    attempts.push(client.url());
    connected.set(client.url(), {client, server: client.connectToServer()});
  });
  const lab = await openFinalLab(page);
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await lab.getByLabel("Step live run").click();
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
  const original = attempts[0];
  const {client, server} = connected.get(original)!;
  await Promise.all([client.close({code: 1011}), server.close({code: 1011})]);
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
    if (block) return void client.close({ code: 1011 });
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
