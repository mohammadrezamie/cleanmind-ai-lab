import {expect, test} from "@playwright/test";

for(const webgl of [true,false]){
 test("the orbit hint matches the classroom renderer ("+(webgl?"WebGL":"2D fallback")+")",async({page,baseURL})=>{
  const origin=new URL(baseURL!).origin;
  const external:string[]=[];
  const errors:string[]=[];
  await page.route(/.*/,route=>{
    const url=new URL(route.request().url());
    if(!["https:","http:"].includes(url.protocol)||url.origin===origin)return route.continue();
    external.push(url.href);
    return route.abort();
  });
  page.on("pageerror",error=>errors.push(error.message));
  if(!webgl)await page.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext;
    Reflect.set(HTMLCanvasElement.prototype,"getContext",function(this:HTMLCanvasElement,name:string,...args:unknown[]){
      if(name==="webgl"||name==="webgl2"||name==="experimental-webgl")return null;
      return Reflect.apply(original,this,[name,...args]);
    });
  });
  await page.setViewportSize({width:1024,height:768});
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.goto("/");
  await page.getByRole("button",{name:"Open chapter overview"}).click();
  await page.getByRole("dialog",{name:"Chapter overview"}).getByRole("button",{name:"Final live simulation",exact:true}).click();
  const lab=page.getByRole("main",{name:"Final live simulation"});
  await expect(lab.getByRole("status")).toHaveText("PYTHON CONNECTED");
  if(webgl){
    await expect(lab.locator("canvas")).toHaveAttribute("data-live-vacuum-rendered","true");
    await expect(lab.locator(".room-orbit-hint")).toBeVisible({timeout:3000});
  }else{
    await expect(lab.getByRole("img",{name:"Actual Python room state in two dimensions"})).toBeVisible();
    await expect(lab.locator(".room-orbit-hint")).toBeHidden({timeout:3000});
  }
  const stepped=page.waitForResponse(r=>r.url().endsWith("/commands")&&r.request().method()==="POST"&&r.request().postDataJSON().command==="single_step");
  await lab.getByLabel("Step live run").click();
  const actual=await (await stepped).json();
  expect(actual.tick).toBe(1);
  await expect(lab.getByLabel("Live simulation tick")).toHaveText("1");
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});
}
