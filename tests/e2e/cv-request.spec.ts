import {expect,test} from "@playwright/test";

test("CV request is a dedicated route from About and Contact",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.goto("/about");
 await page.getByRole("main").getByRole("link",{name:"Request my CV",exact:true}).click();
 await expect(page).toHaveURL(/\/request-cv$/);
 await expect(page.getByRole("heading",{level:1})).toHaveText("Request my CV");
 await page.goto("/contact");
 await page.getByRole("main").getByRole("link",{name:"Request my CV",exact:true}).click();
 await expect(page).toHaveURL(/\/request-cv$/);
});

test("CV form validates, reviews, edits and submits the specific request",async({page})=>{
 await page.route("**/api/project-brief",async route=>{
  if(route.request().method()==="GET")return route.fulfill({json:{available:true}});
  const doc=route.request().postDataJSON();
  expect(doc.kind).toBe("cv");expect(doc.name).toBe("Sample Recruiter");expect(doc.email).toBe("recruiter@example.com");expect(doc.organization).toBe("Sample Company");expect(doc.goal).toBe("Product Designer opportunity");expect(doc.website).toBe("");expect(doc.requestId).toBeTruthy();
  await route.fulfill({json:{ok:true}});
 });
 await page.goto("/request-cv");
 const panel=page.locator('[data-component="cv-request"]');
 const progress=panel.getByRole("progressbar",{name:"CV request progress"});
 await expect(progress).toHaveAttribute("aria-valuetext","Step 1 of 2");
 await expect(progress.locator('[data-state="current"]')).toHaveCount(1);
 await expect(progress.locator('[data-state="upcoming"]')).toHaveCount(1);
 await expect(panel.getByRole("button",{name:"Review request"})).toBeDisabled();
 await panel.getByLabel("Full name",{exact:true}).fill("Sample Recruiter");
 await panel.getByLabel("Email address",{exact:true}).fill("recruiter@example.com");
 await panel.getByLabel("Company or organization (optional)",{exact:true}).fill("Sample Company");
 await panel.getByLabel("Role or opportunity",{exact:true}).fill("Product Designer opportunity");
 await panel.getByRole("button",{name:"Review request"}).click();
 await expect(panel).toContainText("Sample Company");
 await expect(progress).toHaveAttribute("aria-valuetext","Step 2 of 2");
 await expect(progress.locator('[data-state="complete"]')).toHaveCount(1);
 await expect(progress.locator('[data-state="current"]')).toHaveCount(1);
 await expect(progress.locator('[data-state="upcoming"]')).toHaveCount(0);
 await panel.getByRole("button",{name:"Edit details"}).click();
 await expect(panel.getByLabel("Role or opportunity",{exact:true})).toHaveValue("Product Designer opportunity");
 await expect(progress).toHaveAttribute("aria-valuetext","Step 1 of 2");
 await panel.getByRole("button",{name:"Review request"}).click();
 await panel.getByRole("button",{name:"Send CV request"}).click();
 await expect(panel.getByRole("heading",{name:"Request sent"})).toBeVisible();
 await expect(progress).toHaveAttribute("aria-valuetext","Completed, 2 of 2 steps");
 await expect(progress.locator('[data-state="complete"]')).toHaveCount(2);
});

test("CV request handles unavailable email honestly at narrow widths",async({page})=>{
 await page.setViewportSize({width:320,height:740});
 await page.route("**/api/project-brief",route=>route.fulfill({json:{available:false}}));
 await page.goto("/request-cv");
 const panel=page.locator('[data-component="cv-request"]');
 await panel.getByLabel("Full name",{exact:true}).fill("Sample Recruiter");
 await panel.getByLabel("Email address",{exact:true}).fill("recruiter@example.com");
 await panel.getByLabel("Role or opportunity",{exact:true}).fill("Engineering role");
 await panel.getByRole("button",{name:"Review request"}).click();
 await expect(panel.getByRole("button",{name:"Send CV request"})).toBeDisabled();
 await expect(panel.getByRole("link",{name:/Open email draft|Continue in WhatsApp/})).toBeVisible();
 await expect(panel.getByRole("heading",{name:"Request sent"})).toHaveCount(0);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
});
