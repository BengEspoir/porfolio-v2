import {expect,test} from "@playwright/test";
test("public content remains available without JavaScript",async({browser},testInfo)=>{
 const viewport=testInfo.project.use.viewport??{width:390,height:844};const context=await browser.newContext({javaScriptEnabled:false,viewport});
 try{const page=await context.newPage();await page.goto("http://127.0.0.1:3000/");await expect(page.getByRole("heading",{level:1})).toContainText("SOFTWARE ENGINEER");await expect(page.getByRole("heading",{name:"Let’s have a look at my portfolio"})).toBeVisible();}finally{await context.close();}
});
test("brand token remains intact",async({page})=>{await page.goto("/");const brand=await page.evaluate(()=>getComputedStyle(document.documentElement).getPropertyValue("--be-brand").trim().toLowerCase());expect(brand).toBe("#1769ff")});
