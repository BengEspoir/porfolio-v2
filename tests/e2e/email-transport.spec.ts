import {expect,test} from "@playwright/test";
test("email readiness reveals no secrets and invalid requests never send",async({request,baseURL})=>{
 const readiness=await request.get("/api/project-brief");expect(readiness.ok()).toBeTruthy();
 const data=await readiness.json();expect(Object.keys(data)).toEqual(["available"]);expect(typeof data.available).toBe("boolean");
 const res=await request.post("/api/project-brief",{headers:{Origin:baseURL!},data:{kind:"quote",email:"bad address"}});
 expect([400,403,503]).toContain(res.status());
 const cross=await request.post("/api/project-brief",{headers:{Origin:"https://invalid.example"},data:{}});
 expect([403,503]).toContain(cross.status());
});
