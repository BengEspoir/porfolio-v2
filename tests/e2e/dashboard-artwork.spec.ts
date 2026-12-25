import {expect,test} from "@playwright/test";
test("dashboard artwork is gated until the verified package exists",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/work?category=dashboards");
 const cards=page.locator('[data-component="directory-card"]');
 const zoro=page.getByRole("link",{name:"Read Zoro Bids case study"});
 const ready=await zoro.count()>0;
 await expect(cards).toHaveCount(ready?4:2);
 if(!ready)return;
 const cases=[["Vyroq AI",2,"Light theme"],["AgriculNet",4,"Farmer workspace"],["OnePlace",1,"Marketplace dashboard"],["Zoro Bids",1,"2024 dashboard recreation"]] as const;
 for(const [name,count,label] of cases){
  await page.goto("/work?category=dashboards");
  const link=page.getByRole("link",{name:"Read "+name+" case study"});
  await expect(link).toBeVisible();
  await expect(link.locator('img')).toHaveCount(1);
  await expect(link).toHaveAttribute("href",/\?view=dashboard$/);
  await link.click();
  const gallery=page.locator('[data-component="project-gallery"]');
  await expect(gallery).toBeVisible();
  if(count>1)await expect(gallery.getByRole("group",{name:"Design views"}).getByRole("button")).toHaveCount(count);
  await expect(gallery.getByRole("button",{name:"Enlarge "+label,exact:true})).toBeVisible();
  const img=gallery.locator("img").first();
  await expect.poll(()=>img.evaluate((e:HTMLImageElement)=>e.naturalWidth)).toBeGreaterThan(0);
 }
});
test("OnePlace authentic gallery is separate from Zoro Bids",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/work/oneplace");
 const categories=page.getByRole("group",{name:"Gallery categories"});
 if(!await categories.count())return;
 await expect(categories.getByRole("button",{name:"Mobile onboarding"})).toBeVisible();
 await expect(page.getByRole("group",{name:"Design views"}).getByRole("button")).toHaveCount(2);
 await categories.getByRole("button",{name:"Web designs"}).click();
 await expect(page.getByRole("group",{name:"Design views"}).getByRole("button")).toHaveCount(8);
 await categories.getByRole("button",{name:"Dashboards"}).click();
 await expect(page.getByRole("button",{name:"Enlarge Marketplace dashboard"})).toBeVisible();
 await expect(page.getByText(/Zoro Bids/)).toHaveCount(0);
});
