import {SourceIcon} from "@/components/ui/SourceIcon";
import Link from "next/link";
import {projects,reasons,experience,services,insights} from "@/content/home";
import {Action,Artwork,Icon,SectionHeading,Wordmark} from "./Visuals";
import {ProjectCard} from "./ProjectCard";
import {Faq,TestimonialRail} from "./Interactions";
import s from "./site.module.css";

export function SelectedWork(){
 return <section id="work" className={s.section}><SectionHeading title="Let’s have a look at my portfolio" action="View all projects" href="/work"/><div className={s.projectList}>{projects.map(p=><ProjectCard key={p.slug} project={p}/>)}</div></section>;
}
export function Reasons(){
 return <section id="process" className={s.section}><SectionHeading title="Why work with me?"/><div className={s.reasonDeck} data-be-deck>{reasons.map((r,i)=><div className={s.reasonSlot} key={r.title} data-be-deck-card><article className={s.reasonCard}><span className={s.reasonNumber} aria-hidden="true">0{i+1}</span><div><h3 data-be-reveal>{r.title}</h3><p data-be-reveal>{r.copy}</p></div></article></div>)}</div></section>;
}
export function About(){
 return <section className={[s.section,s.about].join(" ")} id="about"><div className={s.aboutCopy}><p className={s.kicker} data-be-reveal>YAOUNDÉ, CAMEROON</p><h2 data-be-reveal>A little about me</h2><p data-be-reveal>I started in graphic design while studying software engineering. At Grace Branding, my work grew from graphics and WordPress sites to product design and front-end development.</p><div data-be-reveal><Action href="/#experience" blue>More about me</Action></div></div><div className={s.aboutArtwork} data-be-reveal><span/><Artwork name="about-portrait.webp" alt="Illustration of Beng working on his laptop"/></div></section>;
}
export function Experience(){
 return <section className={s.section} id="experience"><SectionHeading title="Experience"/><div className={s.timeline} data-be-timeline>{experience.map(e=><article className={s.timelineRow} key={e.name}><time data-be-reveal>{e.date}</time><span className={s.timelineDot} aria-hidden="true"/><div><h3 data-be-reveal>{e.name}</h3><p className={s.role} data-be-reveal>{e.role}</p><p data-be-reveal>{e.copy}</p></div></article>)}</div><div className={s.quickFacts} data-be-reveal><strong>Quick facts</strong><span><Icon name="location"/>Yaoundé, Cameroon · WAT (UTC+1)</span><span>3+ years in design</span><span>Open to roles, contracts and collaborations</span></div></section>;
}
export function Expertise(){
 return <section className={s.section} id="expertise"><SectionHeading title="How I can help"/><div className={s.serviceGrid}>{services.map(p=><article className={s.serviceCard} data-be-reveal key={p.key}><div className={s.serviceArt}><Artwork name={"glass-"+p.key+".webp"}/></div><div className={s.serviceSheets} aria-hidden="true"><i/><i/></div><div className={s.serviceContent}><span className={s.serviceIcon}><Icon name={p.key+"-icon"}/></span><h3 data-be-reveal>{p.title}</h3><p data-be-reveal>{p.copy}</p><div data-be-reveal><Action href="/#contact">{p.action}</Action></div></div></article>)}</div><div className={s.consultation} data-be-reveal><Action href="/#contact" blue>Request a consultation</Action></div></section>;
}
export {TestimonialRail};
export function Shipped(){
 return <section id="shipped" className={[s.section,s.shipped].join(" ")} data-be-reveal><div className={s.shippedCopy}><p className={s.kicker} data-be-reveal>GRACE BRANDING / VYROQ AI</p><h2 data-be-reveal>What I’ve helped<br/>teams ship</h2><p data-be-reveal>I fixed and retested five meeting controls, including screen sharing and recording. The lead developer released those fixes.</p><div data-be-reveal><Action href="/work/vyroq-ai">Read the Vyroq AI case study</Action></div></div><div className={s.shippedArt}><Artwork name="shipped-dashboard.webp" alt="Vyroq AI dashboard interface"/></div></section>;
}
export function Insights(){
 return <section className={s.section} id="insights"><SectionHeading title="Insights"/><div className={s.insightGrid}>{insights.map(i=><article className={s.insight} key={i.slug} data-be-reveal><div className={s.insightArt}><Artwork name={i.asset+".webp"}/></div><div className={s.insightContent}><p className={s.kicker}>{i.category}</p><h3 data-be-reveal>{i.title}</h3><p data-be-reveal>{i.copy}</p>{i.project?<Link href={"/work/"+i.project}>Read related case study <Icon name="arrow-right"/></Link>:<span className={s.insightPending}>Article preview</span>}</div></article>)}</div></section>;
}
export function FaqSection(){
 return <section className={s.section} id="faq"><SectionHeading title="Frequently asked questions"/><Faq/></section>;
}
export function Footer(){
 return <footer className={s.footer} id="contact"><div className={s.container}><div className={s.footerIntro}><h2 data-be-reveal>Let’s work together.</h2><p data-be-reveal>I’m looking for a full-time product design role. I’m also open to software engineering roles, contracts and collaborations.</p><div className={s.footerActions} data-be-reveal><a href="https://github.com/BengEspoir" target="_blank" rel="noreferrer">Connect on GitHub <Icon name="arrow-right"/></a></div></div><div className={s.footerLinks}><div><Wordmark/><p>Product Designer &amp; Software Engineer</p><p>Yaoundé, Cameroon · WAT (UTC+1)</p></div><div><strong>EXPLORE</strong><div className={s.footerNav}>{[["Home","/"],["About","/#about"],["Work","/work"],["Process","/#process"],["Experience","/#experience"],["Expertise","/#expertise"],["Insights","/#insights"],["FAQ","/#faq"],["Contact","/#contact"]].map(([label,url])=><Link key={label} href={url}>{label}</Link>)}</div><Link href="#top" className={s.backToTop}>Back to top <SourceIcon name="arrow-up" className={s.backToTopIcon}/></Link></div><div><strong>CONNECT</strong><p><a href="https://github.com/BengEspoir" target="_blank" rel="noreferrer">GitHub</a></p><p className={s.templates}>Templates · Coming soon</p></div></div></div></footer>;
}
