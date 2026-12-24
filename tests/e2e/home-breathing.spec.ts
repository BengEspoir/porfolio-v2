import {expect,test} from "@playwright/test";

test("hero leaves breathing room between portrait, metrics and trust strip",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/");
 const metrics=page.locator('[data-component="metrics"]');
 const trust=page.locator('[data-component="trust-strip"]');
 const m=await metrics.boundingBox(),t=await trust.boundingBox();
 expect(m&&t).toBeTruthy();if(m&&t)expect(t.y-m.y-m.height).toBeGreaterThan(45);
});
test("service cards keep three independently rendered layers",async({page})=>{
 await page.goto("/");
 const cards=page.locator('[data-component="service-card"]');
 await expect(cards).toHaveCount(2);
 for(const name of ["back","middle","front"])await expect(cards.first().locator('[data-service-layer="'+name+'"]')).toHaveCount(1);
 await cards.first().scrollIntoViewIfNeeded();
 await cards.first().hover();
 await expect.poll(async()=>cards.first().locator('[data-service-layer="back"]').evaluate(el=>getComputedStyle(el).transform)).not.toBe("none");
});
test("testimonial dots select real records and no duplicate accessible quotes",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/");
 const section=page.locator('[data-component="testimonial-loop"]');
 await expect(section.locator('[data-quote-set="original"]')).toHaveCount(3);
 await expect(section.getByRole("button",{name:/Show testimonial by/})).toHaveCount(3);
 const dots=section.getByRole("button",{name:/Show testimonial by/});
 await dots.nth(1).click();await expect(dots.nth(1)).toHaveAttribute("aria-current","true");
 await expect(section.getByRole("button",{name:/Next|Previous|Pause|Play/})).toHaveCount(0);
});
test("Ask Espoir uses an inline vector with separately addressable eyes",async({page})=>{
 await page.goto("/");
 const avatar=page.locator('[data-component="ask-avatar-vector"]');
 await expect(avatar).toHaveCount(1);
 await expect(avatar.locator("[data-avatar-eye]")).toHaveCount(2);
 await expect(avatar.locator("image")).toHaveCount(0);
});
