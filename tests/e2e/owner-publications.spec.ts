import {expect,test} from "@playwright/test";
test("unpublished image requests do not expose draft media",async({request})=>{
 const res=await request.get("/api/preview-media?slug=agriculnet&name=00000000-0000-4000-8000-000000000000.png");
 expect(res.status()).toBe(404);expect(res.headers()["cache-control"]).toContain("no-store");
});
test("anonymous project publication blocked",async({request})=>{
 const res=await request.post("/api/owner/projects",{headers:{Origin:"https://untrusted.example"},data:{action:"publish",slug:"agriculnet",revision:1,publicationId:null}});
 expect(res.status()).toBe(403);
});
