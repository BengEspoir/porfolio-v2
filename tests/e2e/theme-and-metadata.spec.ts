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

test("public homepage exposes professional social metadata and PNG thumbnail",async({page,request})=>{
 await page.goto("/");
 await expect(page).toHaveTitle("Beng Espoir - Product Designer & Software Engineer");
 await expect(page.locator('meta[name="description"]')).toHaveAttribute("content","Beng Espoir is a product designer and software engineer based in Yaoundé, Cameroon, working across user experience, design systems and web and mobile product development.");
 await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content","Beng Espoir - Product Designer & Software Engineer");
 await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content","https://bengespoir.vercel.app/social-preview-v1.png");
 await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content","summary_large_image");
 const preview=await request.get("/social-preview-v1.png");
 expect(preview.ok()).toBeTruthy();
 expect(preview.headers()["content-type"]).toContain("image/png");
 const png=await preview.body();
 expect(png.readUInt32BE(16)).toBe(1200);
 expect(png.readUInt32BE(20)).toBe(630);
});
