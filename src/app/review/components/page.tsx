import type {Metadata} from "next";
import {SiteMotion} from "@/components/site/Interactions";
import {ActionButton} from "@/components/ui/ActionButton";
import {GlassCTA} from "@/components/ui/GlassCTA";
import {SourceWordmark} from "@/components/ui/Wordmark";
import {SiteNavigation} from "@/components/ui/SiteNavigation";
import {PortraitComposition} from "@/components/ui/PortraitComposition";
import {MetricGroup} from "@/components/ui/MetricGroup";
import {ReasonGrid,type ReasonCardProps} from "@/components/ui/ReasonCard";
import {FeaturedProjectCard} from "@/components/ui/FeaturedProjectCard";
import {projects,reasons} from "@/content/home";
import s from "@/components/site/site.module.css";
import r from "./review.module.css";

export const metadata:Metadata={title:"BE component review",robots:{index:false,follow:false}};
const metrics=[{value:3,suffix:"+",label:"Years in design"},{value:10,suffix:"+",label:"Projects completed"},{value:2,label:"Startups I’ve worked with"}] as const;
const reasonData=reasons.map((reason,index)=>({...reason,number:(index+1) as ReasonCardProps["number"]}));

/** Independent component review; never use this review layout as the public homepage. */
export default function ComponentReview(){
 return <div className={s.site}><main className={r.review}>
  <header className={r.heading}><p>BE / COMPONENT REVIEW · 01</p><h1>Original component implementation</h1><p>Actual React components, CSS geometry and individual source artwork. Test at 1440, 834, 390 and 320 px. No flattened portfolio sections.</p><a href="/review/components">Replay entrances</a></header>
  <section className={r.group}><h2>01 — Wordmark &amp; navigation</h2><div className={r.dark}><SourceWordmark/></div><SiteNavigation/></section>
  <section className={r.group}><h2>02 — Action buttons &amp; glass CTA</h2><div className={r.actions}><ActionButton href="/#work">View all projects</ActionButton><ActionButton href="/#contact" variant="blue">Request a consultation</ActionButton></div><div className={r.ctaStage}><GlassCTA/></div></section>
  <section className={r.group}><h2>03 — Portrait composition</h2><PortraitComposition/></section>
  <section className={r.group}><h2>04 — Project figures</h2><MetricGroup metrics={metrics}/></section>
  <section className={r.group}><h2>05 — Reason cards</h2><ReasonGrid reasons={reasonData}/></section>
  <section className={r.group}><h2>06 — Featured project cards</h2><div className={r.projects}>{projects.map(p=><FeaturedProjectCard key={p.slug} href={"/work/"+p.slug} theme={p.tone} title={p.title} category={p.category} summary={p.summary} artwork={{desktop:"/media/"+p.asset+"-desktop.webp",phone:"/media/"+p.asset+"-phone.webp",secondary:"/media/"+p.asset+"-secondary.webp",extra:p.asset==="agriculnet"?"/media/agriculnet-extra.webp":undefined}}/>)}</div></section>
  <footer className={r.heading}><a href="/">Return to existing homepage</a><p>Draft component review. The remaining component families and production assembly are pending.</p></footer>
 </main><SiteMotion/></div>;
}
