import {test,expect} from "@playwright/test";
test("review layout engine adapts source content and navigation",async({page})=>{
 await page.goto("/template-lab/P01-08A/home");
 await expect(page.getByRole("heading",{name:"A clearer checkout."})).toBeVisible();
 await page.getByLabel("Name",{exact:true}).fill("Test Designer");
 await expect(page.getByRole("button",{name:"Test Designer",exact:true})).toBeVisible();
 await page.getByLabel("Hero layout").selectOption("overlay");
 await expect(page.locator('[data-layout="overlay"]')).toBeVisible();
 await page.getByLabel("Preview width").selectOption("320");
 await page.getByRole("button",{name:"Menu",exact:true}).click();
 await page.getByRole("button",{name:"Cases",exact:true}).click();
 await expect(page.locator('[data-page="offerings"]')).toBeVisible();
 await page.getByRole("button",{name:/Discovery/}).click();
 await expect(page.locator('[data-page="detail"]')).toBeVisible();
 await page.getByRole("button",{name:"Reset preview"}).click();
 await expect(page.locator('[data-layout="split"]')).toBeVisible();
 await expect(page.getByRole("button",{name:"Ask Espoir",exact:true})).toBeVisible();
});
test("direct review pages and invalid identifiers",async({page})=>{
 await page.goto("/template-lab/P05-06A/offerings");
 await expect(page.getByRole("heading",{name:"Plans",exact:true})).toBeVisible();
 const r=await page.goto("/template-lab/invalid/home");expect(r?.status()).toBe(404);
});