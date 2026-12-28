import type {Metadata} from "next";
import {publicMetadata} from "@/server/seo";
import {InteriorPage,PageIntro} from "@/components/site/InteriorPage";
import {CVRequestForm} from "@/components/ui/CVRequestForm";
import c from "@/components/ui/contact-forms.module.css";

export const metadata:Metadata=publicMetadata("/request-cv","Request my CV","Request Beng Espoir’s CV for a product design, software engineering or related professional opportunity.");

export default function RequestCVPage(){
 const email=process.env.PORTFOLIO_INBOX;
 const emailHref=email&&/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)?"mailto:"+email:undefined;
 return <InteriorPage>
  <PageIntro eyebrow="ABOUT / CAREER" title="Request my CV" intro="Hiring for a role or exploring a professional opportunity? Tell me a little about it and where I can reach you." back={{href:"/about",label:"Back to About"}}/>
  <div className={c.cvLayout}>
   <CVRequestForm emailHref={emailHref}/>
   <aside className={c.cvAside} aria-labelledby="cv-next"><p className={c.kicker}>WHAT HAPPENS NEXT</p><h2 id="cv-next">A personal response.</h2><p>I review requests and share my CV by email when relevant to the opportunity.</p><p>Your contact details and the information about the role are used to respond to this request. This is not a public CV download.</p></aside>
  </div>
 </InteriorPage>;
}
