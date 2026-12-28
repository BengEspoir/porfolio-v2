import {expect,test} from "@playwright/test";
test("anonymous project draft requests are rejected",async({request})=>{
 const r=await request.get("/api/owner/projects");
 expect(r.status()).toBe(401);
 expect(r.headers()["cache-control"]).toContain("no-store");
 const write=await request.post("/api/owner/projects",{headers:{Origin:"https://untrusted.example"},data:{action:"remove",slug:"test",revision:1}});
 expect(write.status()).toBe(403);
});
