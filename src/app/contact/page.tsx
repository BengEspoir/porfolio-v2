import type {Metadata} from "next";
import {publicMetadata} from "@/server/seo";
import {InteriorPage,PageIntro} from "@/components/site/InteriorPage";
import {ContactForms} from "@/components/ui/ContactForms";
import {configuredConsultationBookingUrl} from "@/content/consultation";
export const metadata:Metadata=publicMetadata("/contact","Contact","Contact Beng Espoir about product design and software engineering roles, contracts or collaborations.");
export default async function ContactPage({searchParams}:{searchParams:Promise<{intent?:string|string[]}>}){
 const {intent}=await searchParams;
 const kind=intent==="hiring"?"hiring":intent==="message"?"contact":null;
 // Direct email is intentionally visible to the visitor as a mailto link,
 // while the inbox destination and all credentials stay server-configured.
 const email=process.env.PORTFOLIO_INBOX;
 const emailHref=email&&/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)?"mailto:"+email:undefined;
 return <InteriorPage><PageIntro eyebrow="CONTACT" title="Let’s work together." intro="I’m open to full-time roles, contracts and collaborations. Choose the conversation you want to have."/><ContactForms key={kind??"contact-page"} initialKind={kind} emailHref={emailHref} bookingEnabled={Boolean(configuredConsultationBookingUrl(process.env.PORTFOLIO_CONSULTATION_BOOKING_URL))}/></InteriorPage>;
}
