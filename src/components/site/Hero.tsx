"use client";
import {useState} from "react";
import Link from "next/link";
import {CountUp} from "@/components/motion/CountUp";
import {Artwork,Icon} from "./Visuals";
import s from "./site.module.css";
function HeroActions(){
 const [hover,setHover]=useState<0|1>(0);
 return <div className={s.heroActions} data-active={hover} onPointerLeave={()=>setHover(0)} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setHover(0)}}>
  <span className={s.heroHighlight} aria-hidden="true"/>
  <Link className={s.heroWork} href="/#work" onPointerEnter={()=>setHover(0)} onFocus={()=>setHover(0)}><span>Explore work</span><span className={s.heroArrow}><Icon name="arrow-right"/></span></Link>
  <Link className={s.heroTalk} href="/#contact" onPointerEnter={()=>setHover(1)} onFocus={()=>setHover(1)}>Let’s talk</Link>
 </div>;
}
export function Hero(){
 return <section className={[s.container,s.hero].join(" ")} data-be-hero aria-labelledby="hero-title">
  <div className={s.ornaments} aria-hidden="true">{["one","two","three"].map(x=><span key={x} className={s["ornament_"+x as keyof typeof s]}><Artwork name={"ornament-"+x+".svg"}/></span>)}</div>
  <p className={s.greeting} data-be-reveal>Hi, I’m Beng Espoir.</p>
  <h1 className={s.roles} id="hero-title"><span>PRODUCT DESIGNER</span><span>SOFTWARE ENGINEER</span></h1>
  <div className={s.heroComposition}>
   <div className={s.heroSideLeft}>
    <div className={s.snowflake} aria-hidden="true"><Artwork name="snowflake.svg"/></div>
    <p data-be-reveal><span>I help teams decide</span><span>what to build first.</span></p>
   </div>
   <div className={s.portraitFrame}>
    <div className={s.blueDisc} aria-hidden="true"/>
    <div className={s.portrait}><Artwork name="portrait.webp" alt="Beng Espoir in a blue sweater" priority/></div>
    <HeroActions/>
   </div>
   <div className={s.heroSideRight}>
    <div className={s.snowflake} aria-hidden="true"><Artwork name="snowflake.svg"/></div>
    <p data-be-reveal>I design and build web and mobile apps, from the words on a button to the code behind it.</p>
   </div>
  </div>
  <div className={s.metrics}>
   {[{value:3,suffix:"+",label:"Years in design"},{value:10,suffix:"+",label:"Projects completed"},{value:2,suffix:"",label:"Startups I’ve worked with"}].map(m=><div className={s.metric} key={m.label} data-be-reveal>
    <span className={s.laurel} aria-hidden="true"><Artwork name="laurel-left.svg"/></span>
    <div className={s.metricText}><strong><CountUp value={m.value} suffix={m.suffix}/></strong><span>{m.label}</span></div>
    <span className={s.laurel} aria-hidden="true"><Artwork name="laurel-right.svg"/></span>
   </div>)}
  </div>
  <div className={s.trust}>
   <div className={s.location} data-be-reveal><Icon name="location"/><span>Yaoundé, Cameroon</span></div>
   <Link href="/#testimonials" className={s.mentorLink} data-be-reveal><span className={s.mentors} aria-hidden="true">{[1,2,3,4,5].map(n=><span key={n} style={{animationDelay:n*55+"ms"}}><Artwork name={"mentor-"+n+".webp"}/></span>)}</span><strong>Trusted by mentors and peers</strong><Icon name="arrow-down"/></Link>
   <div className={s.availability} data-be-reveal><span aria-hidden="true"/>Available for projects</div>
  </div>
 </section>;
}
