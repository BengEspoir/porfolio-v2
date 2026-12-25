import {expect,test} from "@playwright/test";
test("Figma is visible in the design toolkit; inventory retains all tool names",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/about");
 const workflow=page.locator('[data-component="workflow-basket"]');
 await workflow.getByRole("button",{name:/Design/}).click();
 await expect(workflow.locator('[data-group="design"]')).toHaveAttribute("data-active","true");
 const figma=workflow.locator('[data-group="design"] img[data-tool-logo="figma"]');
 await expect(figma).toBeVisible();await expect.poll(()=>figma.evaluate(el=>(el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
 await workflow.getByText("Explore all the tools").click();
 await expect(workflow.getByRole("list",{name:"Development tools"})).toContainText("Postman");
 await expect(workflow.getByRole("list",{name:"Development tools"})).toContainText("OWASP ZAP");
});
test("mobile sticky basket stays pinned through all three stages",async({page},testInfo)=>{
 test.skip(testInfo.project.name!=="mobile"&&testInfo.project.name!=="small-mobile","Mobile-height interaction");
 await page.setViewportSize({width:390,height:844});await page.emulateMedia({reducedMotion:"no-preference"});await page.goto("/about");
 const track=page.locator('[data-component="workflow-scroll-track"]'),panel=page.locator('[data-component="workflow-pinned-panel"]');
 await expect(track).toHaveAttribute("data-scroll-ready","true");
 const move=async(i:number)=>{await track.evaluate((el,i)=>{const p=el.querySelector<HTMLElement>('[data-component="workflow-pinned-panel"]')!;const top=parseFloat(getComputedStyle(p).top);const travel=(el as HTMLElement).offsetHeight-p.offsetHeight;window.scrollTo(0,window.scrollY+el.getBoundingClientRect().top-top+(i+.15)*travel/3);},i);};
 await move(0);await expect(track).toHaveAttribute("data-active","research");const a=await panel.boundingBox();
 await move(1);await expect(track).toHaveAttribute("data-active","design");const b=await panel.boundingBox();
 await move(2);await expect(track).toHaveAttribute("data-active","development");const c=await panel.boundingBox();
 expect(a&&b&&c&&Math.abs(a.y-b.y)<3&&Math.abs(a.y-c.y)<3).toBeTruthy();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
});
