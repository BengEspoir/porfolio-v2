import {expect,test} from "@playwright/test";
test("private access cannot be managed anonymously",async({request,page})=>{
 const r=await request.get("/api/owner/access?mode=demo");expect(r.status()).toBe(401);expect(r.headers()["cache-control"]).toContain("no-store");
 const actual=await request.get("/api/owner/access?mode=preview");expect(actual.status()).toBe(401);
 const write=await request.post("/api/owner/access",{headers:{Origin:"https://untrusted.example"},data:{mode:"demo",action:"issue",id:"00000000-0000-4000-8000-000000000604",hours:24}});expect(write.status()).toBe(403);
 await page.goto("/owner/workspace");await expect(page).toHaveURL(/\/owner\/login$/);
});
