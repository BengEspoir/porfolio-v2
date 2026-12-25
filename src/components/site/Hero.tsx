"use client";
import {TrustStrip} from "@/components/ui/TrustStrip";
import type {CSSProperties,ReactNode} from "react";
import {MetricGroup} from "@/components/ui/MetricGroup";
import {GlassCTA} from "@/components/ui/GlassCTA";
import {Artwork} from "./Visuals";
import s from "./site.module.css";
const heroLines=["I help teams decide","what to build first."] as const;
function TypedHeroCopy(){
 let offset=0;
 return <p className={s.typedCopy} data-component="hero-typewriter"><span className="be-sr-only">I help teams decide what to build first.</span><span aria-hidden="true" className={s.typedText}>{heroLines.map((line,li)=><span className={s.typedLine} key={line}>{line.split(" ").map((word,wi)=>{
  const start=offset;offset+=word.length+1;
  return <span key={wi} className={s.typedWord}>{Array.from(word).map((letter,i)=><span key={i} className={s.typedChar} style={{"--be-char-delay":(250+(start+i)*43+li*90)+"ms"} as CSSProperties}>{letter}</span>)}</span>;
 }).reduce<ReactNode[]>((items,word,i)=>i?[...items," ",word]:[word],[])}</span>)}</span></p>;
}
export function Hero(){
 return <section className={[s.container,s.hero].join(" ")} data-be-hero aria-labelledby="hero-title">
  <p className={s.greeting} data-be-reveal>Hi, I’m Beng Espoir.</p>
  <h1 className={s.roles} id="hero-title"><span>PRODUCT DESIGNER</span><span>SOFTWARE ENGINEER</span></h1>
  <div className={s.heroComposition}>
   <div className={s.heroSideLeft}>
    <div className={s.snowflake} aria-hidden="true"><Artwork name="snowflake.svg"/></div>
    <TypedHeroCopy/>
   </div>
   <div className={s.portraitFrame}>
    <div className={s.blueDisc} aria-hidden="true"/>
    <div className={s.portrait}><Artwork name="portrait.webp" alt="Beng Espoir in a blue sweater" priority/></div>
    <div className={s.heroActionsMount}><GlassCTA/></div>
   </div>
   <div className={s.heroSideRight}>
    <div className={s.snowflake} aria-hidden="true"><Artwork name="snowflake.svg"/></div>
    <p data-be-reveal>I design and build web and mobile apps, from the words on a button to the code behind it.</p>
   </div>
  </div>
  <div className={s.metricMount}>
   <MetricGroup metrics={[{value:3,suffix:"+",label:"Years in design"},{value:10,suffix:"+",label:"Projects completed"},{value:2,label:"Startups I’ve worked with"}]}/>
  </div>
  <TrustStrip/>
 </section>;
}
