import {expect,test} from "@playwright/test";

test("source components have real text, native circle, and correct structural separation",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.goto("/review/components");
 await expect(page.getByRole("heading",{name:"I start with what people came to do."})).toBeVisible();
 await expect(page.locator('[data-component="reason-card"]')).toHaveCount(4);
 expect(await page.locator('[data-component="reason-card"] img').count()).toBe(0);
 const card=page.locator('[data-component="reason-card"]').first();
 const r=await card.evaluate(el=>({radius:getComputedStyle(el).borderRadius,width:el.getBoundingClientRect().width}));
 expect(r.radius).toBe("28px");
 const viewport=page.viewportSize()!.width;
 const targets:Record<number,number>={1440:609.2,834:371.48,390:349.84,320:287.06};
 expect(Math.abs(r.width-targets[viewport])).toBeLessThan(3);
 const tray=page.locator('[data-component="glass-cta"]').first();
 const expected:Record<number,number>={1440:338.34,834:257.41,390:278.41,320:230.89};
 expect(Math.abs((await tray.boundingBox())!.width-expected[viewport])).toBeLessThan(2);
 await expect(page.locator('[data-component="portrait"] img')).toHaveCount(1);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth>window.innerWidth)).toBe(false);
});
test("glass CTA moves its one highlight between links on hover and focus",async({page})=>{
 await page.goto("/review/components");
 const tray=page.locator('[data-component="glass-cta"]').first();
 await tray.getByRole("link",{name:"Let’s talk"}).hover();
 await expect(tray).toHaveAttribute("data-active","1");
 await tray.getByRole("link",{name:"Explore work"}).hover();
 await expect(tray).toHaveAttribute("data-active","0");
 await tray.getByRole("link",{name:"Let’s talk"}).focus();
 await page.mouse.move(0,0);
 await expect(tray).toHaveAttribute("data-active","1");
});
test("scroll reveals never strand hidden homepage content",async({page})=>{
 await page.goto("/");
 for(const name of ["Let’s have a look at my portfolio","Why work with me?","Experience","How I can help","Frequently asked questions"]){
  const heading=page.getByRole("heading",{name,exact:true});
  await heading.scrollIntoViewIfNeeded();
  await expect(heading).toBeVisible();
  await expect(heading).toHaveCSS("opacity","1",{timeout:3000});
 }
 expect(await page.locator('[data-be-pending="true"]').count()).toBe(0);
});
