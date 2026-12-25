import {expect,test} from "@playwright/test";
test("original light design remains fixed even with dark device preferences",async({page})=>{
 await page.emulateMedia({colorScheme:"dark",reducedMotion:"reduce"});
 await page.addInitScript(()=>localStorage.setItem("be-color-theme","dark"));
 await page.goto("/request-cv");
 await expect(page).toHaveTitle("Request my CV - Beng Espoir");
 await expect(page.locator('link[rel="icon"]').first()).toHaveAttribute("href",/icon\.svg/);
 await expect(page.getByRole("button",{name:"Dark mode",exact:true})).toHaveCount(0);
 expect(await page.locator("html").evaluate(el=>getComputedStyle(el).colorScheme)).toBe("light");
 expect(await page.locator("body").evaluate(el=>getComputedStyle(el).backgroundColor)).toBe("rgb(247, 248, 245)");
 await page.goto("/about");
 await expect(page).toHaveTitle("About - Beng Espoir");
});
