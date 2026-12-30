import {expect,test} from "@playwright/test";
test("Preview SEO uses canonical public URLs and remains noindex",async({page,request})=>{
 for(const path of ["/","/about","/work","/work/vyroq-ai","/insights","/insights/payment-stalls","/process","/contact"]){
  const r=await page.goto(path);expect(r?.status()).toBe(200);
  await expect(page.locator('link[rel="canonical"]')).toHaveCount(1);
  const href=await page.locator('link[rel="canonical"]').getAttribute("href");
  expect(new URL(href??"",page.url()).href).toBe(new URL(path,"https://bengespoir.vercel.app").href);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content",/noindex/);
  expect(r?.headers()["x-robots-tag"]).toContain("noindex");
 }
 await page.goto("/about");const schema=await page.locator('script[type="application/ld+json"]').textContent();expect(JSON.parse(schema??"{}")["@graph"].some((x:{"@type":string})=>x["@type"]==="ProfilePage")).toBe(true);
 const robots=await request.get("/robots.txt");expect(await robots.text()).toContain("Disallow: /");
 const sitemap=await request.get("/sitemap.xml");expect(await sitemap.text()).not.toContain("<loc>");
 const privatePage=await request.get("/reading-room/agriculnet");expect(privatePage.headers()["x-robots-tag"]).toContain("noindex");
});
