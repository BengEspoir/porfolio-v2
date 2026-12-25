import {expect,test} from "@playwright/test";
const viewportRoutes=["/","/about","/work","/work?category=mobile-apps","/work?category=templates","/work/vyroq-ai","/work/agriculnet","/work/dropam","/process","/expertise/product-design","/expertise/software-engineering","/insights","/contact","/project-brief","/review/submission"];
test("shared route width and container fit",async({page})=>{
 test.setTimeout(120000);
 await page.emulateMedia({reducedMotion:"reduce"});
 for(const route of viewportRoutes){
  const response=await page.goto(route);expect(response?.ok(),route).toBeTruthy();
  await expect(page.locator("main")).toBeVisible();
  const overflow=await page.evaluate(()=>{
   const vw=document.documentElement.clientWidth;
   const nodes=document.querySelectorAll<HTMLElement>('main,[data-component="featured-project"],[data-component="directory-card"],[data-component="workflow-visual"],[aria-label="Contact options"]');
   return Array.from(nodes).filter(el=>{const r=el.getBoundingClientRect();return r.left<-2||r.right>vw+2||el.scrollWidth>el.clientWidth+3;}).map(el=>({name:el.dataset.component??el.tagName,rect:el.getBoundingClientRect().width,scroll:el.scrollWidth,client:el.clientWidth}));
  });
  expect(overflow,route).toEqual([]);
 }
});
test("workflow stage cannot collapse at tablet and phone",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/about");
 const visual=page.locator('[data-component="workflow-visual"]');await expect(visual).toBeVisible();
 const b=await visual.boundingBox();expect(b?.height??0).toBeGreaterThan(260);
 await page.getByRole("button",{name:/^Design$/}).click();
 const figma=visual.locator('[data-group="design"] [data-tool="figma"]');
 await expect(figma).toBeVisible();
 await expect.poll(()=>figma.locator("img").evaluate((el:HTMLImageElement)=>el.naturalWidth)).toBeGreaterThan(0);
});
test("compact cards do not overlap their actual grid cell",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/work");
 const cards=page.locator('[data-component="featured-project"]');
 for(const card of await cards.all()){
  const r=await card.evaluate(el=>{const a=el.getBoundingClientRect(),p=el.parentElement!.getBoundingClientRect();return {left:a.left-p.left,right:p.right-a.right,width:a.width,client:el.clientWidth,scroll:el.scrollWidth};});
  expect(r.left).toBeGreaterThanOrEqual(-2);expect(r.right).toBeGreaterThanOrEqual(-2);expect(r.scroll).toBeLessThanOrEqual(r.client+3);
 }
});
