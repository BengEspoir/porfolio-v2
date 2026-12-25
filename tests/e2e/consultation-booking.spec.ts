import {expect,test} from "@playwright/test";
import {consultationBookingUrl} from "../../src/content/consultation";

test("only HTTPS Google appointment schedule links are accepted",()=>{
 const direct="https://calendar.google.com/calendar/appointments/schedules/AcZssExample?gv=true";
 const short="https://calendar.app.google/Example123";
 expect(consultationBookingUrl(direct)).toBe(direct);
 expect(consultationBookingUrl(short)).toBe(short);
 for(const value of [undefined,"","https://calendar.google.com/calendar/u/0/r","https://calendar.google.com/calendar/appointments/schedules/","https://calendar.google.com.evil.example/calendar/appointments/schedules/test","http://calendar.app.google/Example123","https://user:pass@calendar.app.google/Example123","https://calendar.app.google/Example123?email=test@example.com","https://calendar.app.google/Example123#secret","javascript:alert(1)"])expect(consultationBookingUrl(value)).toBeUndefined();
});

test("consultation page uses real provider configuration or an honest request fallback",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.goto("/consultation");
 const panel=page.locator('[data-component="consultation-booking"]');
 await expect(panel).toBeVisible();
 const bookingUrl=consultationBookingUrl(process.env.PORTFOLIO_CONSULTATION_BOOKING_URL);
 if(bookingUrl){
  await expect(panel.getByRole("link",{name:"View available times",exact:true})).toHaveAttribute("href",bookingUrl);
  await expect(panel).toContainText("only confirmed after completing the booking");
 }else{
  await expect(panel.getByRole("link",{name:"View available times",exact:true})).toHaveCount(0);
  await expect(panel).toContainText("Online scheduling is not available");
 }
 await expect(panel.getByRole("link",{name:"Prepare a project brief",exact:true})).toHaveAttribute("href","/project-brief");
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBeTruthy();
 await page.goto("/contact");
 const shortcut=page.getByRole("region",{name:"Consultation booking"});
 if(bookingUrl)await expect(shortcut.getByRole("link",{name:"Book a consultation"})).toHaveAttribute("href","/consultation");
 else await expect(shortcut).toHaveCount(0);
});
