import {expect,test} from "@playwright/test";
import {configuredConsultationBookingUrl} from "../../src/content/consultation";
test("all available project cards and source filters",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/work");
 const zoro=await page.getByRole("link",{name:"Read Zoro Bids case study"}).count();
 await expect(page.getByRole("link",{name:/Read .+ case study/})).toHaveCount(7+zoro);
 await page.getByRole("navigation",{name:"Project categories"}).getByRole("link",{name:"Mobile apps",exact:true}).click();
 await expect(page.getByRole("link",{name:/Read .+ case study/})).toHaveCount(3);
 await page.getByRole("navigation",{name:"Project categories"}).getByRole("link",{name:"SaaS",exact:true}).click();
 await expect(page.getByRole("link",{name:/Read .+ case study/})).toHaveCount(2);
 await page.getByRole("navigation",{name:"Project categories"}).getByRole("link",{name:/Templates/}).click();
 await expect(page.getByRole("heading",{name:"Coming soon",exact:true})).toBeVisible();
});
test("six-step branch and honest message review",async({page})=>{
 await page.route("**/api/project-brief",async route=>{if(route.request().method()==="GET")await route.fulfill({json:{available:true}});else await route.fulfill({status:200,json:{ok:true}});});
 await page.goto("/project-brief");
 await page.getByRole("radio",{name:"Engineering",exact:true}).check();await page.getByRole("button",{name:"Continue"}).click();
 await page.getByRole("radio",{name:"An idea",exact:true}).check();await page.getByRole("button",{name:"Continue"}).click();
 await page.getByRole("radio",{name:"API integration",exact:true}).check();await page.getByRole("button",{name:"Continue"}).click();
 await page.getByLabel("Describe the goal").fill("Help users check their order.");await page.getByRole("button",{name:"Continue"}).click();
 await page.getByRole("radio",{name:"Request a consultation",exact:true}).check();await page.getByRole("button",{name:"Continue"}).click();
 await expect(page.getByRole("heading",{name:"Check your brief"})).toBeVisible();await page.getByRole("button",{name:"Add contact details"}).click();
 await page.getByLabel("Name",{exact:true}).fill("Sample person");await page.getByLabel("Email",{exact:true}).fill("sample@example.com");await page.getByRole("button",{name:"Review message"}).click();
 await expect(page.getByRole("heading",{name:"Message prepared"})).toBeVisible();await expect(page.getByRole("button",{name:"Send request"})).toBeEnabled();await page.getByRole("button",{name:"Send request"}).click();await expect(page.getByRole("heading",{name:"Request sent"})).toBeVisible();await expect(page.getByText("Your consultation request was accepted for email delivery. No meeting has been booked.")).toBeVisible();
 const booking=page.getByRole("link",{name:"Choose an available time",exact:true});
 if(configuredConsultationBookingUrl(process.env.PORTFOLIO_CONSULTATION_BOOKING_URL))await expect(booking).toHaveAttribute("href","/consultation");
 else await expect(booking).toHaveCount(0);
});
test("desktop trust waits for pointer and spreads",async({page},testInfo)=>{
 test.skip(testInfo.project.name!=="desktop","Fine pointer only");await page.goto("/");await page.mouse.move(0,0);
 const trust=page.locator('[data-component="trust-strip"]');await page.evaluate(()=>{const t=document.querySelector('[data-component="trust-strip"]')!;window.scrollBy(0,t.getBoundingClientRect().top-innerHeight*.58);});
 await expect(trust).toHaveAttribute("data-trust-state","folded");
 await trust.locator('[data-trust-slot="mentors"]').hover();
 await expect(trust).toHaveAttribute("data-trust-trigger","hover");
 await expect(trust).toHaveAttribute("data-trust-state","settled",{timeout:2500});
});

test("Shan’Or replaces Motherly and is categorized as web work",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/work?category=web");
 await expect(page.getByRole("link",{name:"Read Shan’Or Cosmetics case study"})).toBeVisible();
 await expect(page.getByRole("link",{name:"Read Motherly case study"})).toHaveCount(0);
 await page.getByRole("link",{name:"Read Shan’Or Cosmetics case study"}).click();
 await expect(page.getByRole("heading",{level:1})).toHaveText("Putting together a WordPress beauty storefront");
 await expect(page.getByRole("link",{name:"View live website",exact:true})).toHaveAttribute("href","https://shanorcosmetics.com/");
});

test("live cosmetics cases keep a single original storefront preview and close with the live website",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});
 for(const [slug,url,art] of [["mazal-cosmetics","https://mazalcosmetics.com/","mazal-full.webp"],["shanor-cosmetics","https://shanorcosmetics.com/","shanor-full.webp"]]){
  await page.goto("/work/"+slug);
  const preview=page.locator('[data-component="storefront-preview"]');
  await expect(preview.locator("img")).toHaveCount(1);
  await expect(preview.locator("img")).toHaveAttribute("src","/media/"+art);
  await expect.poll(()=>preview.locator("img").evaluate((e:HTMLImageElement)=>e.naturalWidth)).toBeGreaterThan(0);
  await expect(page.locator('[data-component="project-gallery"]')).toHaveCount(0);
  await expect(page.getByRole("link",{name:"View live website",exact:true})).toHaveCount(1);
  await expect(page.locator('[data-component="case-closing-actions"]').getByRole("link",{name:"View live website",exact:true})).toHaveAttribute("href",url);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 }
});
