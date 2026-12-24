import {expect,test} from "@playwright/test";
test("interior page links resolve with real content",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});
 for(const [path,title] of [["/about","About me"],["/process","How I work"],["/expertise/product-design","Product design"],["/expertise/software-engineering","Software engineering"],["/insights","Notes from my work"],["/contact","Let’s work together."]]){
  await page.goto(path);await expect(page.getByRole("heading",{level:1})).toHaveText(title);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
 await page.goto("/insights");await page.getByRole("link",{name:/When should a seller verify their identity/}).click();await expect(page.getByRole("heading",{level:1})).toHaveText("When should a seller verify their identity?");
});
test("trust strip unfolds and stays settled",async({page})=>{
 await page.goto("/");const strip=page.locator('[data-component="trust-strip"]');await strip.scrollIntoViewIfNeeded();await expect(strip).toHaveAttribute("data-trust-state","settled",{timeout:3000});
 await page.evaluate(()=>scrollTo(0,0));await expect(strip).toHaveAttribute("data-trust-state","settled");
});
test("Christmas introduction is brief and once per tab",async({page})=>{
 await page.clock.setFixedTime(new Date("2026-12-24T20:00:00Z"));await page.goto("/");
 await expect(page.locator('[data-component="christmas-welcome"]')).toHaveCount(0,{timeout:3000});
 await page.reload();await expect(page.locator('[data-component="christmas-welcome"]')).toHaveCount(0);
});
