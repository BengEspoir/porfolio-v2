import {expect,test} from "@playwright/test";
test("homepage and featured project navigation",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.goto("/");
 await expect(page.getByRole("heading",{level:1})).toContainText("PRODUCT DESIGNER");
 await expect(page.getByRole("link",{name:"Explore work",exact:true})).toBeVisible();
 const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth);
 expect(overflow).toBe(false);
 const missing=await page.locator("img").evaluateAll(imgs=>imgs.filter(i=>{const im=i as HTMLImageElement;return im.complete&&im.naturalWidth===0}).map(i=>i.getAttribute("src")));
 expect(missing).toEqual([]);
 await page.getByRole("link",{name:"Read Vyroq AI case study"}).click();
 await expect(page.getByRole("heading",{level:1})).toContainText("A shorter route");
});
test("custom mobile menu opens and closes",async({page})=>{
 await page.goto("/");
 const toggle=page.getByRole("button",{name:"Open navigation"});
 if(await toggle.isVisible()){await toggle.click();await expect(page.getByRole("button",{name:"Close navigation"})).toHaveAttribute("aria-expanded","true");await page.keyboard.press("Escape");await expect(toggle).toHaveAttribute("aria-expanded","false");}
});
test("reduced motion keeps text visible",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/");
 await expect(page.getByRole("heading",{name:"Why work with me?"})).toBeVisible();
 await expect(page.getByRole("heading",{name:"Frequently asked questions"})).toBeVisible();
});
