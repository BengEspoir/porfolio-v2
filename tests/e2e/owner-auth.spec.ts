import {expect,test} from "@playwright/test";
test("anonymous users cannot enter the owner workspace",async({page})=>{
 await page.goto("/owner");
 await expect(page).toHaveURL(/\/owner\/login$/);
 await expect(page.getByRole("heading",{name:"Owner sign in"})).toBeVisible();
 await expect(page.getByRole("heading",{name:"Welcome to your workspace."})).toHaveCount(0);
 await expect(page.getByRole("link",{name:"Back to public portfolio"})).toHaveAttribute("href","/");
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
});
test("forged cookies do not grant owner access",async({page,context,baseURL})=>{
 await context.addCookies([{name:"__Host-be-owner",value:"invalid.invalid.invalid",url:baseURL!,httpOnly:true,secure:true,sameSite:"Strict"}]);
 await page.goto("/owner");await expect(page).toHaveURL(/\/owner\/login$/);
});
test("anonymous cross-origin login and logout requests are blocked",async({request})=>{
 for(const path of ["/api/owner/login","/api/owner/logout"]){
  const res=await request.post(path,{headers:{Origin:"https://untrusted.example"},data:{email:"qa@example.com",password:"not-a-real-password"}});
  expect(res.status()).toBe(403);expect(res.headers()["cache-control"]).toContain("no-store");
 }
});
