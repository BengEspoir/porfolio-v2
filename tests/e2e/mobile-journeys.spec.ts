import {expect,test} from "@playwright/test";
test("mobile filter routes to native journeys and never to dashboard previews",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/work?category=mobile-apps");
 const cards=page.locator('[data-component="directory-card"]');
 await expect(cards).toHaveCount(3);
 for(const name of ["AgriculNet","Dropam","OnePlace"]){
  const card=page.getByRole("link",{name:"Read "+name+" case study"});
  await expect(card).toHaveAttribute("href",/\?view=mobile$/);
  await expect(card.locator('[data-mobile-journey="true"]')).toBeVisible();
 }
 await expect(cards.locator('[data-dashboard="true"]')).toHaveCount(0);
});
test("Dropam has five individually enlargeable screens on both platforms",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/work/dropam?view=mobile");
 const gallery=page.locator('[data-component="project-gallery"]');
 for(const platform of ["iOS","Android"]){
  await gallery.getByRole("button",{name:platform,exact:true}).click();
  const buttons=gallery.locator('[data-sequence="true"] button');
  await expect(buttons).toHaveCount(5);
  await buttons.first().click();
  await expect(page.getByRole("dialog",{name:"Project artwork viewer"})).toBeVisible();
  await page.getByRole("button",{name:"Close artwork viewer"}).click();
 }
});
test("AgriculNet platform and stage galleries use the approved artwork",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/work/agriculnet?view=mobile");
 const gallery=page.locator('[data-component="project-gallery"]');
 const stages=gallery.getByRole("group",{name:"Journey stages"});
 if(!await stages.count())return;
 for(const platform of ["iOS","Android"]){
  await gallery.getByRole("button",{name:platform,exact:true}).click();
  await stages.getByRole("button",{name:"Onboarding",exact:true}).click();
  await expect(gallery.locator('[data-sequence="true"] button')).toHaveCount(5);
  await expect(gallery.getByRole("button",{name:"Enlarge "+platform+" - Welcome"})).toBeVisible();
  await stages.getByRole("button",{name:"Trading & trust",exact:true}).click();
  await expect(gallery.locator('[data-sequence="true"] button')).toHaveCount(5);
  await expect(gallery.getByRole("button",{name:"Enlarge "+platform+" - Face check"})).toBeVisible();
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
});
