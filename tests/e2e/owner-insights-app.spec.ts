import {expect,test} from "@playwright/test";
test("insight and app endpoints require owner authorization",async({request,page})=>{
 for(const url of ["/api/owner/insights","/api/owner/push","/api/owner/manifest"]){const r=await request.get(url);expect(r.status()).toBe(401);expect(r.headers()["cache-control"]).toContain("no-store");}
 const r=await request.post("/api/owner/push",{headers:{Origin:"https://untrusted.example"},data:{action:"subscribe",endpoint:"https://fcm.googleapis.com/example"}});expect(r.status()).toBe(403);
 await page.goto("/");await expect(page.locator('link[rel="manifest"]')).toHaveCount(0);
});
