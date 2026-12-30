import {test,expect} from "@playwright/test";
import {templates,searchTemplates} from "../../src/content/templates";
test("registry is versioned and searchable",()=>{
 expect(templates.length).toBe(4);
 expect(new Set(templates.map(t=>t.slug)).size).toBe(templates.length);
 for(const t of templates){
  expect(t.version).toBe(1);expect(t.sections).toEqual(["hero","services","about","contact"]);
  for(const color of Object.values(t.theme))expect(color).toMatch(/^#[0-9A-F]{6}$/i);
  expect(t.content.cards).toHaveLength(3);
 }
 expect(searchTemplates("coach","consulting").map(t=>t.slug)).toEqual(["clarity"]);
 expect(searchTemplates("unmatched")).toHaveLength(0);
});
test("catalogue filters and opens the requested responsive preview",async({page})=>{
 await page.goto("/templates");
 await expect(page.getByRole("heading",{name:"Start with a layout that fits."})).toBeVisible();
 await expect(page.getByRole("region",{name:"Available templates"}).getByRole("article")).toHaveCount(4);
 await page.getByRole("button",{name:"Consultants & coaches"}).click();
 await expect(page.getByRole("heading",{name:"Clarity",exact:true})).toBeVisible();
 await expect(page.getByRole("heading",{name:"Atlas",exact:true})).toHaveCount(0);
 await page.getByRole("searchbox").fill("unmatched");
 await expect(page.getByRole("heading",{name:"No matching templates"})).toBeVisible();
 await page.getByRole("button",{name:"Reset filters"}).click();
 await page.getByRole("link",{name:"Explore Atlas"}).click();
 await expect(page).toHaveURL(/\/templates\/atlas$/);
 await page.getByRole("link",{name:"Open live preview"}).click();
 await expect(page.getByRole("heading",{name:"Thoughtful work. Clear impact."})).toBeVisible();
 await page.getByRole("button",{name:"Mobile"}).click();
 await expect(page.getByTestId("template-preview")).toHaveAttribute("data-device","mobile");
 expect(await page.getByTestId("template-preview").evaluate(el=>el.getBoundingClientRect().width)).toBeLessThanOrEqual(391);
 await page.getByRole("button",{name:"Desktop"}).click();
 await expect(page.getByTestId("template-preview")).toHaveAttribute("data-device","desktop");
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1)).toBe(true);
});
test("unknown template is not found",async({page})=>{
 const response=await page.goto("/templates/invalid-template/preview");
 expect(response?.status()).toBe(404);
});
