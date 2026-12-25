import {expect,test} from "@playwright/test";
import {consultationBookingUrl,configuredConsultationBookingUrl,publicConsultationBookingUrl,consultationProvider} from "../../src/content/consultation";

test("only HTTPS supported provider appointment links are accepted",()=>{
 const direct="https://calendar.google.com/calendar/appointments/schedules/AcZssExample?gv=true";
 const short="https://calendar.app.google/Example123";
 expect(consultationBookingUrl(direct)).toBe(direct);
 expect(consultationBookingUrl(short)).toBe(short);
 expect(consultationBookingUrl(publicConsultationBookingUrl)).toBe(publicConsultationBookingUrl);
 expect(consultationProvider(publicConsultationBookingUrl)).toBe("Calendly");
 expect(consultationProvider(direct)).toBe("Google Calendar");
 expect(configuredConsultationBookingUrl(undefined)).toBe(publicConsultationBookingUrl);
 expect(configuredConsultationBookingUrl("")).toBeUndefined();
 expect(configuredConsultationBookingUrl("https://example.com")).toBeUndefined();
 for(const value of [undefined,"","https://calendly.com/mbengespoir","https://calendly.com/mbengespoir/consultation-with-beng-espoir/2026-12-28T16:30:00Z","https://calendly.com/mbengespoir/consultation-with-beng-espoir?email=test@example.com","https://calendly.com.evil.example/mbengespoir/consultation","https://calendar.google.com/calendar/u/0/r","https://calendar.google.com/calendar/appointments/schedules/","https://calendar.google.com.evil.example/calendar/appointments/schedules/test","http://calendar.app.google/Example123","https://user:pass@calendar.app.google/Example123","https://calendar.app.google/Example123?email=test@example.com","https://calendar.app.google/Example123#secret","javascript:alert(1)"])expect(consultationBookingUrl(value)).toBeUndefined();
});

test("consultation page uses real provider configuration or an honest request fallback",async({page})=>{
 await page.emulateMedia({reducedMotion:"reduce"});
 await page.goto("/consultation");
 const panel=page.locator('[data-component="consultation-booking"]');
 await expect(panel).toBeVisible();
 const bookingUrl=configuredConsultationBookingUrl(process.env.PORTFOLIO_CONSULTATION_BOOKING_URL);
 if(bookingUrl){
  await expect(panel.getByRole("link",{name:"View available times",exact:true})).toHaveAttribute("href",bookingUrl);
  await expect(panel).toContainText("only confirmed after completing the booking");
  await expect(panel).toContainText("You will continue on "+consultationProvider(bookingUrl));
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
