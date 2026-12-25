import {expect,test} from "@playwright/test";
test("four distinct testimonials, correct source attribution and equal base geometry",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});await page.goto("/");
 const rail=page.locator('[data-component="testimonial-loop"]');
 const cards=rail.locator('[data-quote-set="original"]');
 await expect(cards).toHaveCount(4);
 await expect(cards.first()).toContainText("Engr. Yuyen Kiniben Tanlaka");
 await expect(cards.first()).toContainText("Grace Branding");
 await expect(cards.first()).not.toContainText("Paraphrased feedback");
 await expect(cards.first().locator('[aria-label="5 out of 5 stars"]')).toContainText("5.0");
 await expect(cards.first()).toContainText("Mazal Cosmetics");
 await expect(cards.first().locator('img')).toHaveAttribute("src",/mentor-1/);
 await expect(rail.getByRole("group",{name:"Choose testimonial"}).getByRole("button")).toHaveCount(4);
 const sizes=await cards.evaluateAll(nodes=>nodes.map(n=>({w:(n as HTMLElement).offsetWidth,h:(n as HTMLElement).offsetHeight})));
 expect(Math.max(...sizes.map(n=>n.w))-Math.min(...sizes.map(n=>n.w))).toBeLessThanOrEqual(1);
 expect(Math.max(...sizes.map(n=>n.h))-Math.min(...sizes.map(n=>n.h))).toBeLessThanOrEqual(1);
});
test("stable slots stay full size until quarter clipped, then shrink",async({page})=>{
 await page.emulateMedia({reducedMotion:"no-preference"});await page.goto("/");
 const rail=page.getByRole("region",{name:/Testimonials\. Use/});
 await expect(rail).toHaveAttribute("data-quote-loop","true");
 await rail.focus();
 const slot=rail.locator('[data-quote-set="original"][data-quote-index="1"]');
 const move=async(fraction:number)=>{await rail.evaluate((el,fraction)=>{
  const card=el.querySelector<HTMLElement>('[data-quote-set="original"][data-quote-index="1"]')!;
  (el as HTMLElement).scrollTo({left:fraction<0?card.offsetLeft+card.offsetWidth/2-el.clientWidth/2:card.offsetLeft+card.offsetWidth*fraction,behavior:"instant"});
 },fraction);};
 const scale=()=>slot.evaluate(el=>Number((el as HTMLElement).style.getPropertyValue("--quote-scale")));
 await move(-1);await expect.poll(scale).toBeCloseTo(1,3);
 await move(.20);await expect.poll(scale).toBeCloseTo(1,3);
 await move(.55);await expect.poll(scale).toBeLessThan(.98);
 await move(-1);await expect.poll(scale).toBeCloseTo(1,3);
});
