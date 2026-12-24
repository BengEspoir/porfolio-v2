import type {Metadata} from "next";
import {InteriorPage,PageIntro} from "@/components/site/InteriorPage";
import {Action} from "@/components/site/Visuals";
import {contactOptions} from "@/content/contact";
import p from "@/components/site/interior.module.css";
export const metadata:Metadata={title:"Contact — Beng Espoir"};
export default function ContactPage(){
 return <InteriorPage><PageIntro eyebrow="CONTACT" title="Let’s work together." intro="I’m open to full-time roles, contracts and collaborations. Choose the conversation you want to have."/><section className={p.contactGrid} aria-label="Contact options">{contactOptions.map(item=><article key={item.title} className={p.contactCard} data-be-reveal><h2>{item.title}</h2><p>{item.description}</p><Action href={item.href} blue>{item.action}</Action></article>)}</section><p className={p.contactNote}>Start a project brief, or open WhatsApp with a draft message. You choose whether to send anything.</p></InteriorPage>;
}
