import type {Metadata} from "next";
import {InteriorPage} from "@/components/site/InteriorPage";
import {Action,Artwork} from "@/components/site/Visuals";
import {experience} from "@/content/home";
import {aboutParagraphs} from "@/content/interior";
import {whatsappMessage} from "@/content/contact";
import p from "@/components/site/interior.module.css";
export const metadata:Metadata={title:"About — Beng Espoir"};
export default function AboutPage(){
 return <InteriorPage className={p.aboutMain}>
  <section className={p.aboutHero}>
   <div className={p.aboutText}><p className={p.eyebrow} data-be-reveal>YAOUNDÉ, CAMEROON / WAT</p><h1 data-be-reveal>About me</h1>{aboutParagraphs.map(text=><p key={text} data-be-reveal>{text}</p>)}<div className={p.actions} data-be-reveal><Action href={whatsappMessage("Hi Beng Espoir, could you share your CV with me?")} blue>Request my CV</Action><Action href="/work">Explore my work</Action></div></div>
   <div className={p.aboutPortrait} data-be-reveal><div className={p.aboutDisc}/><div className={p.aboutPhoto}><Artwork name="portrait.webp" alt="Beng Espoir in a blue sweater"/></div></div>
  </section>
  <section id="experience" className={p.experienceSection}><h2 className={p.sectionHeading} data-be-reveal>Experience</h2><div className={p.experienceList}>{experience.map(e=><article className={p.experienceRow} key={e.name} data-be-reveal><time className={p.experienceDate}><span aria-hidden="true">✳</span>{e.date}</time><div><h3 data-be-reveal>{e.name}</h3><p className={p.experienceRole}>{e.role}</p></div><p data-be-reveal>{e.copy}</p></article>)}</div></section>
  <section className={p.education}><h2 className={p.sectionHeading} data-be-reveal>Education</h2><h3 data-be-reveal>Software Engineering</h3><p data-be-reveal>Bachelor’s degree · CITEC Higher Institute of Technology and Management · 2023–2026</p><p data-be-reveal>My final-year project was AgriculNet, a cash-crop marketplace for Cameroon.</p><h3 data-be-reveal>Tools I work with</h3><p data-be-reveal>Figma, HTML, CSS, JavaScript, React, Tailwind CSS, Android Studio, WordPress, Git and GitHub.</p></section>
 </InteriorPage>;
}
