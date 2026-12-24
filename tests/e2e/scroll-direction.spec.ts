import {expect,test} from "@playwright/test";

test("downward entrances do not replay on reverse scroll",async({page})=>{
 await page.goto("/");
 const heading=page.getByRole("heading",{name:"Let’s have a look at my portfolio",exact:true});
 await heading.scrollIntoViewIfNeeded();
 await expect(heading).toHaveAttribute("data-be-reveal-state","entered");
 await expect(heading).toHaveCSS("opacity","1",{timeout:3000});
 await page.evaluate(()=>window.scrollTo(0,0));
 await heading.scrollIntoViewIfNeeded();
 await expect(heading).toHaveAttribute("data-be-reveal-state","entered");
 await expect(heading).toHaveCSS("opacity","1");
 expect(await page.locator('[data-be-pending="true"]').count()).toBe(0);
});

test("reduced motion and footer arrow",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.goto("/");
 const back=page.getByRole("link",{name:"Back to top",exact:true});
 await back.scrollIntoViewIfNeeded();
 await expect(back.locator("svg g")).toHaveAttribute("transform","rotate(-90 12 12)");
 await back.click();
 await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBeLessThan(10);
});
