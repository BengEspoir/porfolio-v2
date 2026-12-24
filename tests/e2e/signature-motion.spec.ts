import {expect,test} from "@playwright/test";

test("desktop laptop-height deck deals four independent cards and settles",async({page},testInfo)=>{
 test.skip(testInfo.project.name!=="desktop","Desktop signature sequence");
 await page.setViewportSize({width:1440,height:720});
 await page.goto("/");
 const deck=page.locator('[data-component="reason-deck"]');
 await expect(deck).toHaveAttribute("data-deck-mode","deal");
 await page.evaluate(()=>document.fonts.ready);
 await page.evaluate(()=>{const el=document.querySelector('[data-component="reason-deck"]')!;window.scrollBy(0,el.getBoundingClientRect().top-104);});
 await expect(deck).toHaveAttribute("data-deck-step","0");
 const positions=await deck.locator('[data-component="reason-card"]').evaluateAll(cards=>cards.map(c=>{const b=c.getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2};}));
 expect(Math.max(...positions.map(p=>p.x))-Math.min(...positions.map(p=>p.x))).toBeLessThan(50);
 for(let i=1;i<=4;i++){
  await page.evaluate(i=>{const el=document.querySelector('[data-component="reason-deck"]') as HTMLElement;const interval=Math.min(225,Math.max(120,innerHeight*.215));window.scrollBy(0,el.getBoundingClientRect().top-104+interval*i+3);},i);
  await expect(deck).toHaveAttribute("data-deck-step",String(i));
  if(i<4){const stage=deck.locator(":scope > div").first();await expect.poll(async()=>Math.abs((await stage.boundingBox())!.y-104)).toBeLessThan(2);}
 }
 await page.evaluate(()=>{const el=document.querySelector('[data-component="reason-deck"]') as HTMLElement;window.scrollBy(0,el.getBoundingClientRect().top-104+parseFloat(el.style.getPropertyValue("--deck-travel"))+2);});
 await expect(deck).toHaveAttribute("data-deck-fit","1.000");
 const transforms=await deck.locator('[data-component="reason-card"]').evaluateAll(cards=>cards.map(c=>getComputedStyle(c).transform));
 expect(transforms.every(t=>t==="none"||t==="matrix(1, 0, 0, 1, 0, 0)")).toBeTruthy();
});

test("trust anchor stays centered and label remains upright",async({page})=>{
 await page.goto("/");
 const trust=page.locator('[data-component="trust-strip"]');
 await trust.scrollIntoViewIfNeeded();
 const centre=trust.locator('[data-trust-slot="mentors"]');
 const a=await centre.boundingBox();
 await page.evaluate(()=>{const el=document.querySelector('[data-component="trust-strip"]')!;window.scrollBy(0,el.getBoundingClientRect().top-innerHeight*.55);});
 await expect(trust).toHaveAttribute("data-trust-state","settled");
 const b=await centre.boundingBox();expect(Math.abs(a!.x-b!.x)).toBeLessThan(1);
 expect(await trust.locator('[data-trust-slot="availability"]>div').evaluate(el=>getComputedStyle(el).rotate)).toBe("none");
});

test("artwork zoom is a real keyboard-accessible dialog",async({page})=>{
 await page.goto("/work/agriculnet");
 const preview=page.getByRole("button",{name:"Enlarge AgriculNet desktop design"});
 await preview.click();
 const dialog=page.getByRole("dialog",{name:"Project artwork viewer"});
 await expect(dialog).toBeVisible();
 await dialog.getByRole("button",{name:"Zoom in",exact:true}).click();
 await expect(dialog.getByRole("button",{name:"Zoom out",exact:true})).toBeVisible();
 await page.keyboard.press("Escape");
 await expect(dialog).not.toBeVisible();
 await expect(preview).toBeFocused();
});
