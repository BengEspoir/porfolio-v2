import {expect,test} from "@playwright/test";
test("separate visitor review and inbox rendering; responsive text",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.goto("/review/submission");
 const review=page.locator('[data-component="review-brief-card"]');
 await expect(review).toBeVisible();
 await expect(review).toContainText("Product design");
 await expect(review).toContainText("Not booked yet");
 await expect(review).toContainText("Sample visitor");
 await expect(review.locator("img")).toHaveCount(2);
 await expect(page.locator('[data-component="submission-summary"]')).toBeVisible();
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
});
test("short direct message, optional channels and honest success",async({page})=>{
 await page.route("**/api/project-brief",async route=>{
  if(route.request().method()==="GET")await route.fulfill({json:{available:true}});
  else{const doc=route.request().postDataJSON();expect(doc.kind).toBe("contact");expect(doc.goal).toBe("I would like to discuss a collaboration.");expect(doc.scope).toBe("");await route.fulfill({json:{ok:true}});}
 });
 await page.goto("/contact");
 await expect(page.getByRole("link",{name:"WhatsApp",exact:true}).first()).toBeVisible();
 await page.getByRole("button",{name:"Send a message",exact:true}).click();
 const dialog=page.getByRole("dialog");
 await expect(dialog.getByRole("heading",{name:"Send a message"})).toBeVisible();
 await dialog.getByLabel("Name",{exact:true}).fill("Sample visitor");
 await dialog.getByLabel("Email",{exact:true}).fill("visitor@example.com");
 await dialog.getByLabel("Message",{exact:true}).fill("I would like to discuss a collaboration.");
 await dialog.getByRole("button",{name:"Review message"}).click();
 await expect(dialog.locator('[data-component="review-brief-card"]')).toHaveCount(0);
 await dialog.getByRole("button",{name:"Edit details"}).click();
 await expect(dialog.getByLabel("Message",{exact:true})).toHaveValue("I would like to discuss a collaboration.");
 await dialog.getByRole("button",{name:"Review message"}).click();
 await dialog.getByRole("button",{name:"Send message",exact:true}).click();
 await expect(dialog.getByRole("heading",{name:"Message sent"})).toBeVisible();
 await dialog.getByRole("button",{name:"Done"}).click();
 await expect(dialog).toHaveCount(0);
 await page.getByRole("button",{name:"Tell me about the role"}).click();
 await expect(page.getByRole("dialog").getByRole("heading",{name:"Tell me about the role"})).toBeVisible();
 await page.keyboard.press("Escape");
 await expect(page.getByRole("dialog")).toHaveCount(0);
});
