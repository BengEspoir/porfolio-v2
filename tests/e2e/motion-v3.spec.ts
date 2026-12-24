import {expect,test} from "@playwright/test";
test("homepage uses native metric vectors and the shared glass card",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/");
 const metrics=page.locator('[data-component="metrics"]');
 await expect(metrics.locator('svg[data-component="laurel"]')).toHaveCount(6);
 await expect(metrics.locator("img")).toHaveCount(0);
 const project=page.locator('[data-component="featured-project"]').first();
 await expect(project.locator('[data-component="project-glass"] h3')).toHaveText("Vyroq AI");
 await expect(project.locator('[data-component="project-glass"] img')).toHaveCount(0);
 const arrow=project.locator('[data-component="project-arrow"]');const glyph=arrow.locator("svg");
 const a=await arrow.boundingBox(),b=await glyph.boundingBox();expect(a&&b).toBeTruthy();
 if(a&&b){expect(Math.abs(a.x+a.width/2-b.x-b.width/2)).toBeLessThan(1);expect(Math.abs(a.y+a.height/2-b.y-b.height/2)).toBeLessThan(1);}
 await expect(page.getByRole("button",{name:"Pause services animation"})).toHaveCount(0);
 await expect(page.getByRole("region",{name:/Testimonials. Drag/})).toBeVisible();
});
test("numeric entrance reaches all real final values",async({page})=>{
 await page.goto("/");const metrics=page.locator('[data-component="metrics"]');
 await metrics.scrollIntoViewIfNeeded();await expect(metrics.locator('[data-final="10"] [data-count-number]')).toHaveText("10",{timeout:4000});
 await expect(metrics.locator('[data-final="3"] [data-count-number]')).toHaveText("3");
 await expect(metrics.locator('[data-final="2"] [data-count-number]')).toHaveText("2");
});
test("deck has four live HTML cards and reduced-motion fallback",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/");
 const deck=page.locator('[data-component="reason-deck"]');
 await expect(deck.locator('[data-component="reason-card"]')).toHaveCount(4);
 await expect(deck.locator('[data-component="reason-card"] img')).toHaveCount(0);
});
