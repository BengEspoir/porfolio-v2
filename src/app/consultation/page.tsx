import type {Metadata} from "next";
import {publicMetadata} from "@/server/seo";
import {InteriorPage,PageIntro} from "@/components/site/InteriorPage";
import {ActionButton} from "@/components/ui/ActionButton";
import {configuredConsultationBookingUrl,consultationProvider} from "@/content/consultation";
import c from "@/components/ui/contact-forms.module.css";

export const metadata:Metadata=publicMetadata("/consultation","Consultation","Discuss your product goals, design and engineering needs with Beng Espoir. View consultation availability.");
export const dynamic="force-dynamic";

export default function ConsultationPage(){
 const bookingUrl=configuredConsultationBookingUrl(process.env.PORTFOLIO_CONSULTATION_BOOKING_URL);
 const provider=bookingUrl?consultationProvider(bookingUrl):undefined;
 return <InteriorPage>
  <PageIntro eyebrow="CONTACT / CONSULTATION" title="Let’s talk about your project." intro="Discuss your goals, the product you’re building and the support you need." back={{href:"/contact",label:"Back to Contact"}}/>
  <div className={c.cvLayout} data-component="consultation-booking">
   <section className={c.cvPanel} aria-labelledby="consultation-title">
    <p className={c.kicker}>CONSULTATION</p>
    <h2 id="consultation-title">{bookingUrl?"Choose a time that works for you.":"Request a consultation."}</h2>
    <p className={c.intro}>{bookingUrl?`View current availability on my ${provider} booking page. Select a time, enter your details there and complete the booking.`:"Online scheduling is not available here yet. Send a project brief and request a consultation; I can follow up by email."}</p>
    <div className={c.actions}>{bookingUrl?<ActionButton href={bookingUrl} variant="blue">View available times</ActionButton>:<ActionButton href="/project-brief" variant="blue">Prepare a project brief</ActionButton>}</div>
    {bookingUrl&&<p className={c.intro} style={{marginTop:18}}>You will continue on {provider}. Your appointment is only confirmed after completing the booking there. No calendar details are submitted to this portfolio.</p>}
    {bookingUrl&&<div className={c.cvFallback}><p>Prefer to send project details first?</p><ActionButton href="/project-brief">Prepare a project brief</ActionButton></div>}
   </section>
   <aside className={c.cvAside} aria-labelledby="consultation-next"><p className={c.kicker}>WHAT HAPPENS NEXT</p><h2 id="consultation-next">A focused conversation.</h2><p>We can discuss product design, engineering, an existing product or an idea you want to explore.</p><p>{bookingUrl?`${provider} manages your appointment and meeting details. Refer to the booking confirmation for any changes or cancellation.`:"A project brief is a request, not a confirmed appointment."}</p></aside>
  </div>
 </InteriorPage>;
}
