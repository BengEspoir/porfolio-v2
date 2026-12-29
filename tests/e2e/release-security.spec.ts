import {expect,test} from "@playwright/test";
const ownerEndpoints=["projects","media?slug=agriculnet","inbox?mode=demo","inbox?mode=preview","access?mode=demo","access?mode=preview","insights","testimonials","analytics?days=7","push","manifest"];
test("anonymous access cannot read protected owner APIs",async({request})=>{
 for(const path of ownerEndpoints){
  const r=await request.get("/api/owner/"+path);
  expect(r.status(),path).toBe(401);expect(r.headers()["cache-control"],path).toContain("no-store");expect(r.headers()["x-robots-tag"],path).toContain("noindex");
 }
});
test("foreign origins cannot mutate owner content",async({request})=>{
 for(const path of ["login","logout","email-otp","projects","media","inbox","access","insights","testimonials","push"]){
  const r=await request.post("/api/owner/"+path,{headers:{Origin:"https://untrusted.example"},data:{}});
  expect(r.status(),path).toBe(403);
 }
});
test("private reading room, unreferenced upload and retired MFA are protected",async({request})=>{
 const room=await request.get("/reading-room/agriculnet");expect(room.status()).toBe(200);expect(room.headers()["x-robots-tag"]).toContain("noindex");expect(room.headers()["cache-control"]).toContain("no-store");
 const image=await request.get("/api/preview-media?slug=agriculnet&name=00000000-0000-4000-8000-000000000000.png");expect(image.status()).toBe(404);
 const retired=await request.post("/api/owner/mfa",{data:{action:"enroll"}});expect(retired.status()).toBe(410);
});
