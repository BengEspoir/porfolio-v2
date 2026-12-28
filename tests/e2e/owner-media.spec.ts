import {expect,test} from "@playwright/test";
test("draft media cannot be listed or served anonymously",async({request})=>{
 const list=await request.get("/api/owner/media?slug=agriculnet");expect(list.status()).toBe(401);
 const image=await request.get("/api/owner/media?slug=agriculnet&name=00000000-0000-4000-8000-000000000000.png");expect(image.status()).toBe(401);expect(image.headers()["cache-control"]).toContain("no-store");
 const post=await request.post("/api/owner/media?slug=agriculnet",{headers:{Origin:"https://untrusted.example"},data:"invalid"});expect(post.status()).toBe(403);
});
