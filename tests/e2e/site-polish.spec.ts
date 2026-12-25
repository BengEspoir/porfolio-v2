import {expect,test} from "@playwright/test";
test("contact channels and highlighted middle card",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/contact");
 const options=page.getByRole("region",{name:"Contact options"});
 await expect(options.locator('[data-featured="true"]')).toContainText("Starting a project?");
 await expect(options.locator('[data-featured="true"]').getByRole("link")).toHaveAttribute("data-variant","light");
 await expect(page.getByRole("link",{name:"LinkedIn",exact:true}).first()).toHaveAttribute("href",/linkedin\.com/);
 await expect(page.locator('[data-component="footer-socials"] svg')).toHaveCount(7);
 await expect(page.getByText("© 2026 Beng Espoir. All rights reserved.")).toBeVisible();
});
test("About reuses timeline and the toolkit stages switch",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/about");
 await expect(page.locator('[data-be-timeline]')).toBeVisible();
 await expect(page.getByRole("heading",{name:"My story."})).toBeVisible();
 await expect(page.getByRole("heading",{name:"Higher education"})).toBeVisible();
 const workflow=page.locator('[data-component="workflow-basket"]');
 await workflow.getByRole("button",{name:/Design/}).focus();
 await expect(workflow.getByRole("button",{name:/Design/})).toHaveAttribute("aria-pressed","true");
 await expect(workflow.locator('[data-group="design"]')).toHaveAttribute("data-active","true");
 await workflow.getByText("Explore all the tools").click();
 await expect(workflow.getByRole("list",{name:"Design tools"})).toContainText("Photoshop");
 await workflow.getByRole("button",{name:/Development/}).click();
 await expect(workflow.locator('[data-group="design"]')).toHaveAttribute("data-active","false");
 await expect(workflow.getByRole("list",{name:"Development tools"})).toContainText("Android Studio");
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
});
test("hero copy and ornaments belong to sticky navigation",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/");
 await expect(page.locator('[data-component="hero-typewriter"]')).toContainText("I help teams decide what to build first.");
 const ornaments=page.locator('header [data-component="winter-ornaments"]');
 await expect(ornaments).toHaveCount(1);await expect(ornaments).toBeVisible();
 await page.evaluate(()=>window.scrollTo(0,600));
 await expect(ornaments).toBeVisible();
});
