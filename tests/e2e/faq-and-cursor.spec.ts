import {expect,test} from "@playwright/test";
test("all three original FAQ categories, 5/10 and answers",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/");
 const faq=page.locator('[data-component="faq-categories"]');
 for(const category of ["Recruiters","Clients","General"]){
  await faq.getByRole("button",{name:category,exact:true}).click();
  await expect(faq.getByRole("button",{name:category,exact:true})).toHaveAttribute("aria-pressed","true");
  await expect(faq.locator("details")).toHaveCount(5);
  await faq.getByRole("button",{name:"Show all 10 questions"}).click();
  await expect(faq.locator("details")).toHaveCount(10);
  await faq.locator("summary").first().click();
  await expect(faq.locator("details").first()).toHaveAttribute("open","");
 }
});
test("shipped artwork has a real case study link",async({page})=>{
 await page.goto("/");const card=page.locator('[data-component="shipped-case"]');
 await expect(card.getByRole("link",{name:"Read full case study",exact:true})).toHaveAttribute("href","/work/vyroq-ai");
 await expect(card.getByRole("link",{name:"Read full Vyroq AI case study"})).toHaveAttribute("href","/work/vyroq-ai");
});
