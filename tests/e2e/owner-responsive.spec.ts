import {expect,test} from "@playwright/test";
// Optional local authenticated state, created by the owner. Never commit it.
const state=process.env.OWNER_E2E_STORAGE_STATE;
test.describe("authenticated owner responsive shell",()=>{
 test.skip(!state,"Requires an owner-created local browser state");
 test.use({storageState:state??{cookies:[],origins:[]}});
 for(const width of [320,390,834,1440]){
  test("navigation and layout at "+width,async({page})=>{
   await page.setViewportSize({width,height:900});
   await page.goto("/owner");
   await expect(page.getByRole("heading",{name:"Overview",exact:true})).toBeVisible();
   const mobile=page.getByRole("navigation",{name:"Mobile owner navigation"});
   const desktop=page.getByRole("navigation",{name:"Owner navigation"});
   if(width<=900){
    await expect(mobile).toBeVisible();await expect(desktop).not.toBeVisible();
    await expect(mobile.getByRole("link")).toHaveCount(5);
    await mobile.getByRole("link",{name:"Workspace",exact:true}).click();
    await expect(page.getByRole("link",{name:/Insights/})).toBeVisible();
    await mobile.getByRole("link",{name:"Access",exact:true}).click();
   }else{
    await expect(desktop).toBeVisible();await expect(mobile).not.toBeVisible();
    await desktop.getByRole("link",{name:"Private access",exact:true}).click();
   }
   await expect(page.getByRole("region",{name:"Private access manager"})).toBeVisible();
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
  });
 }
});
