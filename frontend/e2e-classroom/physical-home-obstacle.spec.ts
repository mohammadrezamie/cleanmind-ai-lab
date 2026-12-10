import {expect,test} from "@playwright/test";

test("furnished dynamic homes display the actual Python obstacle and pause/reset state offline",async({page,baseURL},info)=>{
  test.setTimeout(120_000);
  const external:string[]=[],errors:string[]=[];
  const origin=new URL(baseURL!).origin;
  await page.route("**/*",route=>{
    const url=new URL(route.request().url());
    if(!["http:","https:"].includes(url.protocol)||url.origin===origin)return route.continue();
    external.push(url.href);return route.abort();
  });
  page.on("pageerror",error=>errors.push(error.message));
  await page.setViewportSize({width:1280,height:720});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  for(const [layout,y] of [["iranian-moving",0.25],["apartment-moving",1.60]] as const){
    await lab.getByLabel("Live room").selectOption(layout);
    await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
    await lab.getByLabel("Live algorithm").selectOption("dwa");
    await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
    await lab.getByRole("button",{name:"2D",exact:true}).click();
    const cart=lab.locator('[data-physical-obstacle="moving-cart"]');
    await expect(cart).toHaveCount(1);
    await expect(lab.getByLabel("Physical moving obstacle telemetry")).toBeVisible();
    await expect(lab.getByRole("button",{name:"Toggle decorative living home"})).toHaveCount(0);
    expect(Number(await cart.getAttribute("y"))).toBeCloseTo(y,5);
    const response=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="single_step");
    await lab.getByRole("button",{name:"Step live run"}).click();
    const state=await (await response).json();
    await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
    const measured=state.dynamic_environment;
    const displayed=lab.getByLabel("Physical moving obstacle telemetry").locator("bdi");
    await expect(displayed).toHaveText([String(measured.cart_yields),String(measured.robot_guard_events),
      measured.wait_s.toFixed(1)+" s",String(measured.wait_resumes),String(measured.wait_timeouts),String(measured.map_replans)]);
    expect(Number(await cart.getAttribute("y"))).toBeCloseTo(y+0.03,5);
    await page.screenshot({path:info.outputPath("guided-"+layout+"-physical-obstacle.png")});
    await lab.getByRole("button",{name:"Reset live experiment"}).click();
    await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
    await expect(lab.getByLabel("Live simulation tick")).toHaveText("0");
  }
  expect(external).toEqual([]);expect(errors).toEqual([]);
});
