import {expect,test} from "@playwright/test";

test("both hero paragraphs have hidden glyphs until scroll, then type gradually",async({page})=>{
 await page.emulateMedia({reducedMotion:"no-preference"});
 await page.addInitScript(()=>{sessionStorage.setItem("be-christmas-welcome-v2","1");localStorage.removeItem("be-reduce-motion");});
 await page.goto("/");
 const hero=page.locator("[data-be-hero]");
 await expect(hero).toHaveAttribute("data-hero-typing","pending");
 const primary=hero.locator('[data-copy="primary"] [data-hero-letter]');
 const supporting=hero.locator('[data-copy="secondary"] [data-hero-letter]');
 async function shownCount(selector:string){return hero.locator(selector).evaluateAll(nodes=>nodes.filter(node=>{const c=getComputedStyle(node);return c.visibility==="visible"&&Number(c.opacity)>.5;}).length);}
 const p='[data-copy="primary"] [data-hero-letter]',s='[data-copy="secondary"] [data-hero-letter]';
 await page.waitForTimeout(400);
 expect(await shownCount(p)).toBe(0);expect(await shownCount(s)).toBe(0);
 await page.evaluate(()=>window.scrollTo(0,90));
 await expect(hero).toHaveAttribute("data-hero-typing","typing");
 await expect.poll(()=>shownCount(p)).toBeGreaterThan(0);
 expect(await shownCount(p)).toBeLessThan(await primary.count());
 expect(await shownCount(s)).toBeLessThan(await supporting.count());
 await expect.poll(()=>shownCount(p),{timeout:5000}).toBe(await primary.count());
 await expect.poll(()=>shownCount(s),{timeout:5000}).toBe(await supporting.count());
 await expect(hero).toHaveAttribute("data-hero-typing","done");
 await page.evaluate(()=>window.scrollTo(0,0));
 expect(await shownCount(p)).toBe(await primary.count());
});

test("reduced motion preserves both complete paragraphs immediately",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/");
 const hero=page.locator("[data-be-hero]");await expect(hero).toHaveAttribute("data-hero-typing","done");
 await expect(hero.locator('[data-copy="primary"] .be-sr-only')).toHaveText("I help teams design and build with clarity.");
 for(const kind of ["primary","secondary"]){const chars=hero.locator('[data-copy="'+kind+'"] [data-hero-letter]');expect(await chars.evaluateAll(nodes=>nodes.every(node=>getComputedStyle(node).visibility==="visible"&&getComputedStyle(node).opacity==="1"))).toBeTruthy();}
});
