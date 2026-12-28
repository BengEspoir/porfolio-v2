import {expect,test} from "@playwright/test";
test("anonymous users cannot enter email verification",async({page})=>{
 await page.goto("/owner/security");await expect(page).toHaveURL(/\/owner\/login$/);
 await expect(page.getByRole("heading",{name:"Owner sign in"})).toBeVisible();
});
test("email OTP rejects cross-origin requests",async({request})=>{
 const r=await request.post("/api/owner/email-otp",{headers:{Origin:"https://untrusted.example"},data:{action:"send"}});
 expect(r.status()).toBe(403);expect(r.headers()["cache-control"]).toContain("no-store");
});
test("authenticator API retired",async({request})=>{
 const r=await request.post("/api/owner/mfa",{data:{action:"enroll"}});expect(r.status()).toBe(410);
});
