import {expect,test} from "@playwright/test";
test("reading room request is reviewed and does not grant access",async({page})=>{
 await page.route("**/api/project-brief",async route=>{if(route.request().method()==="GET")return route.fulfill({json:{available:true}});const input=route.request().postDataJSON();expect(input.kind).toBe("access");expect(input.scope).toBe("agriculnet");return route.fulfill({json:{ok:true}});});
 await page.goto("/reading-room/agriculnet");
 await page.getByLabel("Full name").fill("Reading Room QA");await page.getByLabel("Email address").fill("qa@example.com");await page.getByLabel("Reason for access").fill("Review academic evidence.");
 await page.getByRole("button",{name:"Review request"}).click();await expect(page.getByRole("heading",{name:"Review your request"})).toBeVisible();
 await page.getByRole("button",{name:"Send access request"}).click();await expect(page.getByRole("heading",{name:"Access requested"})).toBeVisible();
 await expect(page.getByText("Access is not granted automatically.",{exact:false})).toBeVisible();
 await expect(page.locator('[data-component="private-reading-content"]')).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
});
test("private material is shown only after an authorized response",async({page})=>{
 let allowed=false;await page.route("**/api/reading-room",async route=>{expect(route.request().method()).toBe("POST");expect(route.request().postDataJSON().slug).toBe("agriculnet");return route.fulfill({status:allowed?200:403,json:allowed?{ok:true,title:"QA fixture",sections:[{title:"Test",copy:"Synthetic private material"}],expiresAt:"2027-01-01T00:00:00Z"}:{ok:false,error:"Access could not be verified."}});});
 await page.goto("/reading-room/agriculnet");await expect(page.getByText("Synthetic private material")).toHaveCount(0);
 await page.getByLabel("Access code").fill("a".repeat(64));await page.getByRole("button",{name:"Open reading room"}).click();await expect(page.getByRole("alert")).toContainText("Access could not be verified");
 allowed=true;await page.getByLabel("Access code").fill("b".repeat(64));await page.getByRole("button",{name:"Open reading room"}).click();await expect(page.getByText("Synthetic private material")).toBeVisible();
 await page.getByRole("button",{name:"Close private material"}).click();await expect(page.getByText("Synthetic private material")).toHaveCount(0);
});
