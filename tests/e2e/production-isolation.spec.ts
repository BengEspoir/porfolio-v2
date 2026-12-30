import {expect,test} from "@playwright/test";
test("unverified callers cannot enter either environment's owner APIs",async({request})=>{
 for(const route of ["inbox?mode=production","access?mode=production","projects","insights","testimonials","push","analytics?days=7","manifest"]){
 const r=await request.get("/api/owner/"+route);expect(r.status(),route).toBe(401);expect(r.headers()["cache-control"]).toContain("no-store");
 }
});
test("public privacy notice is reachable",async({page})=>{await page.goto("/privacy");await expect(page.getByRole("heading",{name:"Privacy and analytics",exact:true})).toBeVisible();});
