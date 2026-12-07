import {expect, test} from "@playwright/test";

test("the classroom opening and anatomy recover from real WebGL context loss without leaving the reveal",async({page,baseURL},testInfo)=>{
  const origin=new URL(baseURL!).origin;
  const external:string[]=[];
  const errors:string[]=[];
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol)||url.origin===origin)return route.continue();
    external.push(url.href);
    return route.abort();
  });
  page.on("pageerror",error=>errors.push(error.message));
  await page.setViewportSize({width:1024,height:768});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  const canvas=page.locator(".robot-reveal canvas");
  const diagram=page.getByRole("img",{name:/^Simplified vacuum component diagram/});
  const dropRenderer=async()=>{
    await expect(canvas).toHaveAttribute("data-robot-rendered","true");
    const observed=await canvas.evaluate(element=>{
      const gl=(element as HTMLCanvasElement).getContext("webgl2");
      const extension=gl?.getExtension("WEBGL_lose_context");
      if(!gl||!extension||gl.isContextLost())return false;
      return new Promise<boolean>(resolve=>{
        const wait=window.setTimeout(()=>resolve(false),1500);
        element.addEventListener("webglcontextlost",()=>{
          window.clearTimeout(wait);
          resolve(gl.isContextLost());
        },{once:true});
        extension.loseContext();
      });
    });
    expect(observed,"the active GPU context must really have been lost").toBe(true);
    await expect(diagram).toBeVisible({timeout:3000});
    await expect(canvas).toHaveCount(0);
  };
  await dropRenderer();
  await expect(page.getByRole("main",{name:"Opening"})).toBeVisible();

  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Robot anatomy",exact:true}).click();
  const anatomy=page.getByRole("main",{name:"Robot anatomy"});
  const step=page.getByLabel("Slide step");
  await expect(step).toHaveText("1 / 6");
  await page.keyboard.press("PageDown");
  await expect(step).toHaveText("2 / 6");
  await dropRenderer();
  await expect(anatomy).toBeVisible();
  await expect(step).toHaveText("2 / 6");
  await expect(diagram).toHaveAccessibleName("Simplified vacuum component diagram: Shell & bumper");
  await expect(diagram.locator("div")).toHaveCount(6);
  await expect(diagram.getByText("Shell & bumper",{exact:true})).toHaveCSS("font-weight","800");
  await page.keyboard.press("PageDown");
  await expect(step).toHaveText("3 / 6");
  await expect(diagram).toHaveAccessibleName("Simplified vacuum component diagram: Controller");
  const highlighted=diagram.getByText("Controller",{exact:true});
  await expect(highlighted).toHaveCSS("font-weight","800");
  await expect(highlighted).toHaveCSS("font-size","26px");
  await expect(diagram).toBeInViewport();
  await expect(anatomy).toBeVisible();
  await page.screenshot({path:testInfo.outputPath("guided-webgl-loss-anatomy.png"),animations:"disabled"});
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});
