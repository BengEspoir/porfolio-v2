import {expect,test} from "@playwright/test";
test("analytics aggregates are owner-only and no production records exposed",async({request})=>{const r=await request.get("/api/owner/analytics?days=7");expect(r.status()).toBe(401);expect(r.headers()["cache-control"]).toContain("no-store");});
