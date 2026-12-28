"use client";
import {TrustStrip} from "@/components/ui/TrustStrip";
import {useLayoutEffect,useRef,type CSSProperties,type ReactNode} from "react";
import {MetricGroup} from "@/components/ui/MetricGroup";
import {GlassCTA} from "@/components/ui/GlassCTA";
import {Artwork} from "./Visuals";
import s from "./site.module.css";
const primaryLines=["I help teams design","and build with clarity."] as const;
const secondaryLines=["I design and build web and mobile apps, from the words on a button to the code behind it."] as const;
/** Reserve full text geometry without rendering any untyped letter.
 * Both sentences are independently paced, with the same completion time. */
function TypedHeroCopy({lines,kind}:{lines:readonly string[];kind:"primary"|"secondary"}){
 const full=lines.join(" "),total=Array.from(full).length;
 let offset=0;
 return <p className={s.typedCopy} data-component="hero-typewriter" data-copy={kind}><span className="be-sr-only">{full}</span><span aria-hidden="true" className={s.typedText}>{lines.map((line,li)=><span className={s.typedLine} key={li}>{line.split(" ").map((word,wi)=>{
  const chars=Array.from(word),start=offset;offset+=chars.length+1;
  return <span key={wi} className={s.typedWord}>{chars.map((letter,i)=><span key={i} className={s.typedChar} data-hero-letter="" data-hero-last-letter={kind==="secondary"&&start+i===total-1?"":undefined} style={{"--be-char-delay":Math.round(40+2250*(start+i)/Math.max(1,total-1))+"ms"} as CSSProperties}>{letter}</span>)}</span>;
 }).reduce<ReactNode[]>((items,word,i)=>i?[...items," ",word]:[word],[])}</span>)}</span></p>;
}
export function Hero(){
 const hero=useRef<HTMLElement>(null);
 useLayoutEffect(()=>{
  const el=hero.current;if(!el)return;
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  const root=document.documentElement;
  const reduced=()=>{if(media.matches||root.dataset.beMotionPaused==="true")return true;try{return localStorage.getItem("be-reduce-motion")==="1";}catch{return false;}};
  let started=false;
  function settle(){started=true;el!.dataset.heroTyping="done";}
  function start(){
   if(started)return;
   if(reduced()){settle();return;}
   if(window.scrollY<3)return;
   // Restored/deep-linked pages already past the hero should remain readable.
   if(el!.getBoundingClientRect().bottom<=0){settle();return;}
   started=true;el!.dataset.heroTyping="typing";
  }
  // No autoplay. A restored scroll position or explicit anchor is not an
  // entrance gesture. Once the first real scroll starts the letters, finish
  // at a readable cadence even if the visitor makes a fast swipe or stops.
  if(reduced()||window.scrollY>3||window.location.hash){settle();}
  function preference(){if(reduced())settle();}
  function finish(event:AnimationEvent){
   if(event.target instanceof HTMLElement&&event.target.hasAttribute("data-hero-last-letter"))settle();
  }
  window.addEventListener("scroll",start,{passive:true});
  window.addEventListener("be-motion-preference",preference);
  media.addEventListener("change",preference);
  el.addEventListener("animationend",finish);
  return()=>{window.removeEventListener("scroll",start);window.removeEventListener("be-motion-preference",preference);media.removeEventListener("change",preference);el.removeEventListener("animationend",finish);};
 },[]);
 return <section ref={hero} className={[s.container,s.hero].join(" ")} data-be-hero data-hero-typing="pending" aria-labelledby="hero-title">
  <noscript><style>{'[data-be-hero] [data-hero-letter]{visibility:visible!important;opacity:1!important;transform:none!important;animation:none!important}'}</style></noscript>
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
