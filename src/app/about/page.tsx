import type {Metadata} from "next";
import {publicMetadata} from "@/server/seo";
import {AboutSchema} from "@/components/site/SeoJsonLd";
import {InteriorPage} from "@/components/site/InteriorPage";
import {Action,Artwork} from "@/components/site/Visuals";
import {Experience} from "@/components/site/HomeSections";
import {WorkflowBasket} from "@/components/ui/WorkflowBasket";
import {aboutParagraphs} from "@/content/interior";
import p from "@/components/site/interior.module.css";
export const metadata:Metadata=publicMetadata("/about","About","Get to know Beng Espoir, a product designer and software engineer based in Yaoundé, Cameroon. Explore my background, experience and approach to building products.");
export default function AboutPage(){
 return <InteriorPage className={p.aboutMain}><AboutSchema/>
  <section className={p.aboutHero}>
   <div className={p.aboutText}><p className={p.eyebrow} data-be-reveal>YAOUNDÉ, CAMEROON / WAT</p><h1 data-be-reveal>About me</h1>{aboutParagraphs.slice(0,2).map(text=><p key={text} data-be-reveal>{text}</p>)}<div className={p.actions} data-be-reveal><Action href="/request-cv" blue>Request my CV</Action><Action href="/work">Explore my work</Action></div></div>
   <div className={p.aboutPortrait} data-be-reveal><div className={p.aboutDisc}/><div className={p.aboutPhoto}><Artwork name="portrait.webp" alt="Beng Espoir in a blue sweater"/></div></div>
  </section>
  <section className={p.aboutStory} aria-labelledby="about-story"><div><p className={p.eyebrow} data-be-reveal>THE JOURNEY SO FAR</p><h2 id="about-story" data-be-reveal>My story.</h2></div><div className={p.aboutStoryCopy}>{aboutParagraphs.slice(2).map(text=><p key={text} data-be-reveal>{text}</p>)}</div></section>
  <Experience/>
  <WorkflowBasket/>
  <section className={p.education} aria-labelledby="education-heading"><h2 id="education-heading" className={p.sectionHeading} data-be-reveal>Higher education</h2><div className={p.educationCard} data-be-reveal><div><span className={p.educationDate}>2023–2026</span><h3>Bachelor’s degree in Software Engineering</h3><p>My final-year project was AgriculNet, a cash-crop marketplace for Cameroon, where I brought product design and software engineering together.</p></div><div className={p.educationMilestone}><span>Graduation · 2026</span><strong>Engr. Beng Espoir.</strong><p>A milestone marking my graduation in Software Engineering and the beginning of the next chapter.</p></div></div></section>
 </InteriorPage>;
}
