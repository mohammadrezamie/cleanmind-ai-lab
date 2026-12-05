import { expect, test } from "@playwright/test";

test("opening automatically separates and reassembles the robot", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Intelligence in motion." })).toBeVisible();
  await expect(page.locator(".robot-reveal canvas")).toBeVisible();
  const separation = page.getByLabel("Part separation");
  await expect.poll(async () => Number(await separation.inputValue()), { timeout: 15000 }).toBeGreaterThan(0.5);
  await expect(page.getByLabel("Assembly state")).toHaveText("Assembled", { timeout: 20000 });
  await expect(separation).toHaveValue("0");
  await page.getByRole("button", { name: "Explode", exact: true }).click();
  await expect(separation).toHaveValue("1");
  await page.getByRole("button", { name: "Assemble", exact: true }).click();
  await expect(separation).toHaveValue("0");
});

test("reduced motion, component selection and slide navigation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByLabel("Assembly state")).toHaveText("Assembled");
  await expect(page.getByRole("button", { name: "Replay reveal" })).toBeDisabled();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("heading", { name: "Inside the machine." })).toBeVisible();
  await page.getByRole("button", { name: "Battery", exact: true }).click();
  await expect(page.getByRole("button", { name: "Battery", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByLabel("Part separation")).toHaveValue("1");
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByRole("heading", { name: "From perception to action." })).toBeVisible();
  await page.getByRole("button", { name: "Open live laboratory" }).click();
  await expect(page.locator(".connection-state")).toContainText("PYTHON ENGINE CONNECTED");
});


test("opening shows exact Persian credits and locally loaded fonts", async ({ page }) => {
  const external: string[] = [];
  page.on("request", request => {
    if (/^https?:/.test(request.url()) && !request.url().startsWith("http://127.0.0.1:")) external.push(request.url());
  });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const credits = page.getByLabel("Presentation credits");
  for (const name of ["سید محمدرضا میرعمادی", "سید مهراد میرعمادی", "ابوالفضل نظر", "دکتر فاطمه سعادت"]) {
    await expect(credits.getByText(name, { exact: true })).toBeVisible();
  }
  const fonts = await page.evaluate(async () => {
    const fa = await document.fonts.load('400 18px "Vazirmatn Variable"', "ارائه‌دهندگان");
    const en = await document.fonts.load('800 48px "Manrope Variable"', "Intelligence");
    return { fa: fa.length, en: en.length };
  });
  expect(fonts.fa).toBeGreaterThan(0);
  expect(fonts.en).toBeGreaterThan(0);
  expect(external).toEqual([]);
});


test("technical terms retain English names with Persian explanations", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Open technical glossary" }).click();
  const glossary = page.getByRole("dialog");
  await expect(glossary).toBeVisible();
  await glossary.getByRole("searchbox").fill("SLAM");
  await expect(glossary.getByText("SLAM", { exact: true })).toBeVisible();
  await expect(glossary.locator("dd[lang=fa][dir=rtl]")).toHaveCount(1);
  await page.keyboard.press("Escape");
  await expect(glossary).not.toBeVisible();
  await expect(page.getByRole("heading", { name: "Intelligence in motion." })).toBeVisible();
});
