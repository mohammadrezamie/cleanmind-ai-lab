import { expect, test } from "@playwright/test";

test("losing the live 3D renderer keeps the same classroom simulation running in 2D", async ({page}) => {
  await page.setViewportSize({width:1280,height:720});
  await page.emulateMedia({reducedMotion:"reduce"});
  const errors: string[] = [];
  const created: string[] = [];
  const commands: string[] = [];
  page.on("pageerror",error=>errors.push(error.message));
  page.on("request",request=>{
    if(request.method()!=="POST")return;
    const url=new URL(request.url());
    if(url.pathname==="/api/sessions")created.push(url.pathname);
    if(url.pathname.endsWith("/commands")&&request.postDataJSON()?.command==="single_step")commands.push(url.pathname);
  });
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:/Final live simulation/}).click();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  const controls=lab.getByRole("group",{name:"Room view"});
  const step=lab.getByLabel("Step live run");
  const tick=lab.getByLabel("Live simulation tick");
  const canvas=lab.locator(".room-viewport canvas");
  const fallback=lab.getByRole("img",{name:"Actual Python room state in two dimensions"});
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(canvas).toBeVisible();
  await step.click();
  await expect(tick).toHaveText("1");
  const initialCreates=created.length;
  const sessionCommands=commands.at(-1);
  expect(sessionCommands).toMatch(/\/api\/sessions\/[^/]+\/commands$/);
  const forcedLoss=await canvas.evaluate(element=>{
    const canvas=element as HTMLCanvasElement;
    const gl=canvas.getContext("webgl2");
    const extension=gl?.getExtension("WEBGL_lose_context");
    if(!extension)return false;
    extension.loseContext();
    return true;
  });
  expect(forcedLoss,"the renderer must have had a real WebGL context to lose").toBe(true);
  await expect(fallback).toBeVisible();
  await expect(lab.getByText("نمای سه‌بعدی در دسترس نیست؛ آزمایش را می‌توانید در نمای دوبعدی ادامه بدهید.",{exact:true})).toBeVisible({timeout:3000});
  await expect(canvas).toHaveCount(0);
  await expect(controls.getByRole("button",{name:"2D",exact:true})).toHaveAttribute("aria-pressed","true");
  await expect(tick).toHaveText("1");
  await step.click();
  await expect(tick).toHaveText("2");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");

  await controls.getByRole("button",{name:"3D",exact:true}).click();
  await expect(canvas).toBeVisible();
  await expect(fallback).toHaveCount(0);
  await expect(tick).toHaveText("2");
  await step.click();
  await expect(tick).toHaveText("3");
  expect(created.length).toBe(initialCreates);
  expect(commands).toEqual([sessionCommands,sessionCommands,sessionCommands]);
  expect(errors).toEqual([]);
});
