import {expect,test} from "@playwright/test";
test("anonymous users cannot enter MFA or workspace",async({page})=>{
 await page.goto("/owner/security");await expect(page).toHaveURL(/\/owner\/login$/);
 await expect(page.getByRole("heading",{name:"Owner sign in"})).toBeVisible();
 await expect(page.getByText("Generate setup key")).toHaveCount(0);
});
test("MFA endpoint rejects cross-origin requests",async({request})=>{
 const r=await request.post("/api/owner/mfa",{headers:{Origin:"https://untrusted.example"},data:{action:"enroll"}});
 expect(r.status()).toBe(403);expect(r.headers()["cache-control"]).toContain("no-store");
});
