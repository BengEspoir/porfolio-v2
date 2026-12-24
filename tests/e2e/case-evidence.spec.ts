import {expect,test} from "@playwright/test";
const slugs=["vyroq-ai","agriculnet","dropam","mazal-cosmetics","shanor-cosmetics","oneplace","afriksabify"];
test("every public case has a distinct contribution, status, evidence and limitations",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});
 for(const slug of slugs){
  await page.goto("/work/"+slug);
  await expect(page.locator('[data-component="case-evidence"] dd')).toHaveCount(3);
  await expect(page.getByRole("heading",{name:"Evidence and limitations",exact:true})).toBeVisible();
  await expect(page.getByText("Artwork awaiting upload",{exact:true})).toHaveCount(0);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
});
test("case studies distinguish built and conceptual work",async({page})=>{
 await page.goto("/work/agriculnet");
 await expect(page.locator('[data-component="case-evidence"]')).toContainText("Built web prototype");
 await expect(page.getByRole("complementary",{name:"Evidence and limitations"})).toContainText("iOS and Android designs are concepts");
 await page.goto("/work/dropam");
 await expect(page.locator('[data-component="case-evidence"]')).toContainText("Interactive prototype");
 await expect(page.getByRole("complementary",{name:"Evidence and limitations"})).toContainText("not a live financial service");
});
