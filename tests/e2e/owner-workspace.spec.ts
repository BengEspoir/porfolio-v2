import {expect,test} from "@playwright/test";
const sections=["","/projects","/insights","/testimonials","/inbox","/reading-rooms","/analytics","/settings","/workspace","/unknown"];
test("all owner workspace routes deny anonymous access",async({page})=>{
 for(const section of sections){
  const res=await page.goto("/owner"+section);
  await expect(page).toHaveURL(/\/owner\/login$/);
  await expect(page.getByRole("heading",{name:"Owner sign in"})).toBeVisible();
  await expect(page.locator("[data-owner-workspace]")).toHaveCount(0);
  expect(res?.headers()["cache-control"]).toContain("no-store");
 }
});
