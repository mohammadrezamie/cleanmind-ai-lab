import {expect, test} from "@playwright/test";

test("a delayed single-step reply does not lock or replay a live classroom command", async ({page,baseURL}) => {
  const local=new URL(baseURL!).origin;
  const egress:string[]=[];
  const errors:string[]=[];
  await page.route(/.*/, route=>{
    const url=new URL(route.request().url());
    if(!["https:","http:"].includes(url.protocol)||url.origin===local)return route.continue();
    egress.push(url.href);
    return route.abort();
  });
  page.on("pageerror",error=>errors.push(error.message));
  await page.clock.install();
  await page.setViewportSize({width:1280,height:720});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  const step=lab.getByRole("button",{name:"Step live run"});
  const tick=lab.getByLabel("Live simulation tick");
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  await expect(step).toBeEnabled();
  await expect(tick).toHaveText("0");

  const endpoint=/\/api\/sessions\/[^/]+\/commands$/;
  let release=()=>{}, markHeld=()=>{};
  const deliver=new Promise<void>(resolve=>{release=resolve;});
  const held=new Promise<void>(resolve=>{markHeld=resolve;});
  let lateDelivery=false;
  const commands:string[]=[];
  page.on("request",request=>{
    if(endpoint.test(request.url())&&request.postDataJSON().command==="single_step")commands.push(request.url());
  });
  await page.route(endpoint,async route=>{
    expect(route.request().postDataJSON().command).toBe("single_step");
    const measured=await route.fetch();
    expect((await measured.json()).tick).toBe(1);
    markHeld();
    await deliver;
    try{await route.fulfill({response:measured});}catch{/* The browser cancelled its wait. */}
    lateDelivery=true;
  },{times:1});
  await step.click();
  try{
    await held;
    // The true stream confirms the tick even while HTTP acknowledgement is held.
    await expect(tick).toHaveText("1");
    await expect(step).toBeDisabled();
    await page.clock.fastForward(9_000);
    await expect(lab.getByRole("alert")).toContainText("پاسخ فرمان نرسید",{timeout:3_000});
    await expect(step).toBeEnabled();
    await expect(tick).toHaveText("1");
    expect(commands).toHaveLength(1);
    await step.click();
    await expect(tick).toHaveText("2");
    await expect(step).toBeEnabled();
    expect(commands).toHaveLength(2);
    expect(commands[0]).toBe(commands[1]);
  }finally{release();}
  await expect.poll(()=>lateDelivery).toBe(true);
  await expect(tick).toHaveText("2");
  await expect(lab.getByRole("alert")).toHaveCount(0);
  expect(egress).toEqual([]);
  expect(errors).toEqual([]);
});
