import {expect,test} from "@playwright/test";
test("testimonial editing endpoints require a verified owner",async({request,page})=>{
 const r=await request.get("/api/owner/testimonials");expect(r.status()).toBe(401);expect(r.headers()["cache-control"]).toContain("no-store");
 const w=await request.post("/api/owner/testimonials",{headers:{Origin:"https://untrusted.example"},data:{action:"publish",slug:"mentor-1",revision:1,publicationId:null}});expect(w.status()).toBe(403);
 await page.goto("/owner/testimonials");await expect(page).toHaveURL(/\/owner\/login$/);
});
