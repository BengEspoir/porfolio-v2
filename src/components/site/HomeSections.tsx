import {SourceIcon} from "@/components/ui/SourceIcon";
import {ReasonDeck} from "@/components/ui/ReasonDeck";
import {ServiceCard} from "@/components/ui/ServiceCard";
import {InsightCard} from "@/components/ui/InsightCard";
import {contactOptions} from "@/content/contact";
import type {ReasonCardProps} from "@/components/ui/ReasonCard";
import {MotionToggle} from "./MotionEnhancements";
import {FooterSocials} from "@/components/ui/FooterSocials";
import Link from "next/link";
import {projects,reasons,experience,services,insights} from "@/content/home";
import {Action,Artwork,Icon,SectionHeading,Wordmark} from "./Visuals";
import {ProjectCard} from "./ProjectCard";
import {PublishedProjectCard} from "./PublishedProjectCard";
import type {WorkRecord} from "@/content/work";
import {Faq,TestimonialRail} from "./Interactions";
import s from "./site.module.css";

export function SelectedWork({records}:{records?:readonly WorkRecord[]}={}){
 return <section id="work" className={s.section}><SectionHeading title="Let’s have a look at my portfolio" action="View all projects" href="/work"/><div className={s.projectList}>{records?records.map(p=><PublishedProjectCard key={p.slug} project={p}/>):projects.map(p=><ProjectCard key={p.slug} project={p}/>)}</div></section>;
}
export function Reasons(){
 return <section id="process" className={s.section}><SectionHeading title="Why work with me?"/><ReasonDeck reasons={reasons.map((r,i)=>({...r,number:(i+1) as ReasonCardProps["number"]}))}/></section>;
}
export function About(){
 return <section className={[s.section,s.about].join(" ")} id="about"><div className={s.aboutCopy}><p className={s.kicker} data-be-reveal>YAOUNDÉ, CAMEROON</p><h2 data-be-reveal>A little about me</h2><p data-be-reveal>I started in graphic design while studying software engineering. At Grace Branding, my work grew from graphics and WordPress sites to product design and front-end development.</p><div data-be-reveal><Action href="/about" blue>More about me</Action></div></div><div className={s.aboutArtwork} data-be-reveal><span/><Artwork name="about-portrait.webp" alt="Illustration of Beng working on his laptop"/></div></section>;
}
export function Experience(){
 return <section className={s.section} id="experience"><SectionHeading title="Experience"/><div className={s.timeline} data-be-timeline>{experience.map(e=><article className={s.timelineRow} key={e.name} data-be-experience><time>{e.date}</time><span className={s.timelineDot} aria-hidden="true"/><div><h3>{e.name}</h3><p className={s.role}>{e.role}</p><p>{e.copy}</p></div></article>)}</div><div className={s.quickFacts} data-be-reveal><strong>Quick facts</strong><span><Icon name="location"/>Yaoundé, Cameroon · WAT (UTC+1)</span><span>3+ years in design</span><span>Open to roles, contracts and collaborations</span></div></section>;
}
export function Expertise(){
 return <section className={s.section} id="expertise"><SectionHeading title="How I can help"/><div className={s.serviceGrid}>{services.map(p=><ServiceCard key={p.key} service={p}/>)}</div><div className={s.consultation} data-be-reveal><Action href="/project-brief" blue>Request a consultation</Action></div></section>;
}
export {TestimonialRail};
export function Shipped(){
 return <section id="shipped" className={[s.section,s.shipped].join(" ")} data-be-reveal data-component="shipped-case"><div className={s.shippedCopy}><p className={s.kicker} data-be-reveal>GRACE BRANDING / VYROQ AI</p><h2 data-be-reveal>What I’ve helped<br/>teams ship</h2><p data-be-reveal>I fixed and retested five meeting controls, including screen sharing and recording. The lead developer released those fixes.</p><div data-be-reveal><Action href="/work/vyroq-ai">Read full case study</Action></div></div><Link href="/work/vyroq-ai" className={s.shippedArt} aria-label="Read full Vyroq AI case study"><Artwork name="shipped-dashboard.webp" alt="Vyroq AI dashboard interface"/></Link></section>;
}
export function Insights({records}:{records?:readonly import("@/content/managed-insights").InsightEntry[]}={}){
 return <section className={s.section} id="insights"><SectionHeading title="Insights" action="View all insights" href="/insights"/><div className={s.insightGrid}>{records?records.map(i=><InsightCard key={i.slug} item={{slug:i.slug,...i.document}} managed={i.managed}/>):insights.map(i=><InsightCard key={i.slug} item={i}/>)}</div></section>;
}
export function FaqSection(){
 return <section className={s.section} id="faq"><SectionHeading title="Frequently asked questions"/><Faq/></section>;
}
export function Footer(){
 return <footer className={s.footer} id="contact"><div className={s.container}><div className={s.footerIntro}><h2 data-be-reveal>Let’s work together.</h2><p data-be-reveal>I’m looking for a full-time product design role. I’m also open to software engineering roles, contracts and collaborations.</p><div className={s.footerActions} data-be-reveal>{contactOptions.map((item,i)=><a key={item.title} href={item.href} target={item.href.startsWith("https:")?"_blank":undefined} rel={item.href.startsWith("https:")?"noreferrer":undefined} data-footer-action={i}>{["Hire me","Discuss a project","Send a message"][i]} <Icon name="arrow-right"/></a>)}</div></div><div className={s.footerLinks}><div><Wordmark/><p>Product Designer &amp; Software Engineer</p><p>Yaoundé, Cameroon · WAT (UTC+1)</p></div><div><strong>EXPLORE</strong><div className={s.footerNav}>{[["Home","/"],["About","/about"],["Work","/work"],["Process","/process"],["Experience","/about#experience"],["Expertise","/#expertise"],["Insights","/insights"],["FAQ","/#faq"],["Contact","/contact"]].map(([label,url])=><Link key={label} href={url}>{label}</Link>)}</div><Link href="#top" className={s.backToTop}>Back to top <SourceIcon name="arrow-up" className={s.backToTopIcon}/></Link></div><div><strong>CONNECT</strong><FooterSocials/><p className={s.templates}>Templates · Coming soon</p><MotionToggle/></div></div><div className={s.footerCopyright}><p>© 2026 Beng Espoir. All rights reserved. <Link href="/privacy">Privacy and analytics</Link></p></div></div></footer>;
}
