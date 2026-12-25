import {expect,test} from "@playwright/test";
test("hero copy uses scroll progress, not page-load animation",async({page})=>{
 await page.emulateMedia({reducedMotion:"no-preference"});await page.goto("/");
 const primary=page.locator('[data-component="hero-typewriter"][data-copy="primary"]');
 const secondary=page.locator('[data-component="hero-typewriter"][data-copy="secondary"]');
 await expect(primary).toHaveCount(1);await expect(secondary).toHaveCount(1);
 await expect.poll(()=>page.locator("html").getAttribute("data-be-motion")).toBe("true");
 const state=()=>page.locator('[data-component="hero-typewriter"] [aria-hidden="true"] span[style]').evaluateAll(els=>els.map(e=>({opacity:Number(getComputedStyle(e).opacity),animation:getComputedStyle(e).animationName})));
 const initial=await state();expect(initial.length).toBeGreaterThan(100);expect(initial.every(x=>x.animation==="none")).toBeTruthy();
 await page.waitForTimeout(350);expect(await state()).toEqual(initial);
 await page.evaluate(()=>window.scrollTo(0,window.innerWidth<=600?33:48));
 await expect.poll(async()=>{const x=await state();return x.some(c=>c.opacity>.9)&&x.some(c=>c.opacity<.5)}).toBeTruthy();
 await page.evaluate(()=>window.scrollTo(0,150));
 await expect.poll(async()=>Math.min(...(await state()).map(x=>x.opacity))).toBeGreaterThan(.99);
});
test("reduced motion keeps both complete paragraphs visible",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/");
 const copy=page.locator('[data-component="hero-typewriter"]');await expect(copy).toHaveCount(2);
 await expect.poll(()=>copy.locator("span[style]").evaluateAll(els=>Math.min(...els.map(e=>Number(getComputedStyle(e).opacity))))).toBe(1);
});
test("project context is separate from product type; no unsupported case added",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/work");
 const nav=page.getByRole("navigation",{name:"Project context"});
 const cards=page.getByRole("link",{name:/Read .+ case study/});
 const zoro=await page.getByRole("link",{name:"Read Zoro Bids case study"}).count();
 await expect(cards).toHaveCount(7+zoro);
 await nav.getByRole("link",{name:"Academic",exact:true}).click();await expect(cards).toHaveCount(1);
 await expect(page.getByRole("link",{name:"Read AgriculNet case study"})).toBeVisible();
 await nav.getByRole("link",{name:"Independent",exact:true}).click();await expect(cards).toHaveCount(1+zoro);
 await expect(page.getByRole("link",{name:"Read Dropam case study"})).toBeVisible();
 await nav.getByRole("link",{name:"Professional",exact:true}).click();await expect(cards).toHaveCount(5);
 await page.getByRole("navigation",{name:"Project categories"}).getByRole("link",{name:"SaaS",exact:true}).click();await expect(cards).toHaveCount(2);
 await page.goto("/work/oneplace");
 await expect(page.getByRole("heading",{level:1})).toHaveText("One marketplace, two ways in");
 if(zoro)await expect(page.getByRole("group",{name:"Gallery categories"})).toBeVisible();
 else await expect(page.getByText("The original project artwork is awaiting the curated asset upload.")).toBeVisible();
});
