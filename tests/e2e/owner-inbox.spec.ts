import {expect,test} from "@playwright/test";
test("anonymous inbox requests are denied",async({request})=>{
 for(const mode of ["demo","preview"]){const res=await request.get("/api/owner/inbox?mode="+mode);expect(res.status()).toBe(401);expect(res.headers()["cache-control"]).toContain("no-store");}
 const write=await request.post("/api/owner/inbox",{headers:{Origin:"https://untrusted.example"},data:{mode:"demo",id:"00000000-0000-4000-8000-000000000601",status:"closed",expectedStatus:"new"}});expect(write.status()).toBe(403);
});
