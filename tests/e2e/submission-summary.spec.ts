import {expect,test} from "@playwright/test";
test("branded submission design has structured, selectable text and no fake booking",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/review/submission");
 const summary=page.locator('[data-component="submission-summary"]');
 await expect(summary).toBeVisible();
 await expect(summary).toContainText("Consultation request");
 await expect(summary).toContainText("Sample visitor");
 await expect(summary).toContainText("Not booked yet");
 await expect(summary.locator("img")).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
});
