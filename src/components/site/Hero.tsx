"use client";
import {TrustStrip} from "@/components/ui/TrustStrip";
import type {CSSProperties,ReactNode} from "react";
import {MetricGroup} from "@/components/ui/MetricGroup";
import {GlassCTA} from "@/components/ui/GlassCTA";
import {Artwork} from "./Visuals";
import s from "./site.module.css";
const primaryLines=["I help teams decide","what to build first."] as const;
const secondaryLines=["I design and build web and mobile apps, from the words on a button to the code behind it."] as const;
/** Each paragraph shares the role headline's scroll progress. Reserve all
 * text geometry, normalize the two lengths, and expose the complete sentence
 * to assistive technology. No timer, hydration-triggered animation or replay. */
function TypedHeroCopy({lines,kind}:{lines:readonly string[];kind:"primary"|"secondary"}){
 const full=lines.join(" "),total=Array.from(full).length;
 let offset=0;
 return <p className={s.typedCopy} data-component="hero-typewriter" data-copy={kind}><span className="be-sr-only">{full}</span><span aria-hidden="true" className={s.typedText}>{lines.map((line,li)=><span className={s.typedLine} key={li}>{line.split(" ").map((word,wi)=>{
  const chars=Array.from(word),start=offset;offset+=chars.length+1;
  return <span key={wi} className={s.typedWord}>{chars.map((letter,i)=><span key={i} className={s.typedChar} style={{"--be-char-start":.84*(start+i)/Math.max(1,total-1)} as CSSProperties}>{letter}</span>)}</span>;
 }).reduce<ReactNode[]>((items,word,i)=>i?[...items," ",word]:[word],[])}</span>)}</span></p>;
}
export function Hero(){
 return <section className={[s.container,s.hero].join(" ")} data-be-hero aria-labelledby="hero-title">
  <p className={s.greeting} data-be-reveal>Hi, I’m Beng Espoir.</p>
  <h1 className={s.roles} id="hero-title"><span>PRODUCT DESIGNER</span><span>SOFTWARE ENGINEER</span></h1>
  <div className={s.heroComposition}>
   <div className={s.heroSideLeft}>
    <div className={s.snowflake} aria-hidden="true"><Artwork name="snowflake.svg"/></div>
    <TypedHeroCopy lines={primaryLines} kind="primary"/>
   </div>
   <div className={s.portraitFrame}>
    <div className={s.blueDisc} aria-hidden="true"/>
    <div className={s.portrait}><Artwork name="portrait.webp" alt="Beng Espoir in a blue sweater" priority/></div>
    <div className={s.heroActionsMount}><GlassCTA/></div>
   </div>
   <div className={s.heroSideRight}>
    <div className={s.snowflake} aria-hidden="true"><Artwork name="snowflake.svg"/></div>
    <TypedHeroCopy lines={secondaryLines} kind="secondary"/>
   </div>
  </div>
  <div className={s.metricMount}>
   <MetricGroup metrics={[{value:3,suffix:"+",label:"Years in design"},{value:10,suffix:"+",label:"Projects completed"},{value:2,label:"Startups I’ve worked with"}]}/>
  </div>
  <TrustStrip/>
 </section>;
}
