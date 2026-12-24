"use client";
import {useEffect,useRef,useState} from "react";
import Link from "next/link";
import {recruiterFaq,testimonials} from "@/content/home";
import {Artwork,Icon} from "./Visuals";
import s from "./site.module.css";

/** Motion controller for scroll effects. All content has a visible, static fallback. */
export function SiteMotion(){
 useEffect(()=>{
  const root=document.documentElement; const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  const revealEls=Array.from(document.querySelectorAll<HTMLElement>("[data-be-reveal]"));
  let observer:IntersectionObserver|undefined;let frame=0;
  const clear=()=>{observer?.disconnect();revealEls.forEach(el=>{el.removeAttribute("data-be-pending");el.removeAttribute("data-be-shown");});};
  const initialize=()=>{
   clear();root.removeAttribute("data-be-motion");
   if(media.matches)return;
   root.setAttribute("data-be-motion","true");
   if("IntersectionObserver" in window){
    observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting){const el=entry.target as HTMLElement;el.removeAttribute("data-be-pending");el.setAttribute("data-be-shown","true");observer?.unobserve(el);}}},{threshold:0.06,rootMargin:"0px 0px -2% 0px"});
    revealEls.forEach(el=>{if(el.getBoundingClientRect().top>window.innerHeight*.94)el.setAttribute("data-be-pending","true");observer?.observe(el);});
   }
  };
  const update=()=>{
   const v=media.matches?1:Math.min(1,Math.max(0,window.scrollY/(window.innerWidth<=600?66:96)));
   root.style.setProperty("--be-hero-progress",String(v));
   root.style.setProperty("--be-title-scale",String(.87+.13*v));
   root.style.setProperty("--be-title-offset",(1-v)*20+"px");
   root.style.setProperty("--be-title-ink",v<.02?"#7e8fa7":"rgb("+Math.round(126+(23-126)*v)+" "+Math.round(143+(23-143)*v)+" "+Math.round(167+(23-167)*v)+")");
   for(const deck of document.querySelectorAll<HTMLElement>("[data-be-deck]")){
    const r=deck.getBoundingClientRect(),width=window.innerWidth;
    const p=media.matches?1:Math.min(1,Math.max(0,(window.innerHeight*.88-r.top)/(window.innerHeight*.68)));
    const cards=deck.querySelectorAll<HTMLElement>("[data-be-deck-card]");
    cards.forEach((slot,i)=>{const card=slot.firstElementChild as HTMLElement|null;if(!card)return;const b=slot.getBoundingClientRect();const local=Math.min(1,Math.max(0,(p-i*.13)/.61));const eased=1-Math.pow(1-local,3);const rest=1-eased;
     const x=width<=600?0:(r.left+r.width/2-b.left-b.width/2)*rest;
     const y=width<=600?0:(r.top+Math.min(r.height/2,250)-b.top-b.height/2)*rest;
     card.style.setProperty("--deck-x",x+"px");card.style.setProperty("--deck-y",y+"px");card.style.setProperty("--deck-r",(width<=600?0:(i%2===0?-1:1)*(3+i)*rest)+"deg");});
   }
   for(const line of document.querySelectorAll<HTMLElement>("[data-be-timeline]")){
    const r=line.getBoundingClientRect();
    const p=media.matches?1:Math.min(1,Math.max(0,(window.innerHeight*.67-r.top)/Math.max(1,r.height)));
    line.style.setProperty("--timeline-progress",String(p));
   }
  };
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update);};
  const preference=()=>{initialize();schedule();};initialize();schedule();window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule,{passive:true});media.addEventListener("change",preference);
  return()=>{clear();root.removeAttribute("data-be-motion");root.style.setProperty("--be-hero-progress","1");root.style.setProperty("--be-title-scale","1");root.style.setProperty("--be-title-offset","0px");root.style.removeProperty("--be-title-ink");cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);media.removeEventListener("change",preference);};
 },[]);
 return null;
}
const terms=["UX Design","App Design","Web Development","Wireframing","User Research","Design Systems","Prototyping","Front-end Development","API Integration","Software Architecture","Software Testing"];
export function ServicesRibbon(){
 const [paused,setPaused]=useState(false);
 return <section className={s.ribbon} aria-label="Design and engineering services" data-paused={paused}>
  <div className={s.ribbonTrack}><div className={s.ribbonLoop}>{[0,1].map(n=><div key={n} className={s.ribbonSet} aria-hidden={n===1?true:undefined}>{terms.map(t=><span key={t}>{t}<i aria-hidden="true"/></span>)}</div>)}</div></div>
  <button type="button" className={s.ribbonPause} onClick={()=>setPaused(v=>!v)} aria-label={paused?"Resume services animation":"Pause services animation"}>{paused?"Play":"Pause"}</button>
 </section>;
}
export function TestimonialRail(){
 const rail=useRef<HTMLDivElement>(null);const [paused,setPaused]=useState(false);const [inView,setInView]=useState(false);const [focus,setFocus]=useState(false);
 useEffect(()=>{const el=rail.current;if(!el||!("IntersectionObserver" in window))return;const o=new IntersectionObserver(es=>setInView(es.some(e=>e.isIntersecting)),{threshold:.1});o.observe(el);return()=>o.disconnect()},[]);
 function step(direction:number){const el=rail.current;if(!el)return;const first=el.firstElementChild as HTMLElement|null;if(!first)return;const w=first.getBoundingClientRect().width+24;const max=el.scrollWidth-el.clientWidth;const next=direction>0&&el.scrollLeft>=max-4?0:direction<0&&el.scrollLeft<4?max:Math.max(0,Math.min(max,el.scrollLeft+w*direction));el.scrollTo({left:next,behavior:window.matchMedia("(prefers-reduced-motion: reduce)").matches?"instant":"smooth"});}
 useEffect(()=>{if(paused||focus||!inView)return;const id=window.setInterval(()=>{if(document.hidden||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;const el=rail.current;const child=el?.firstElementChild as HTMLElement|null;if(!el||!child)return;const max=el.scrollWidth-el.clientWidth;el.scrollTo({left:el.scrollLeft>=max-4?0:Math.min(max,el.scrollLeft+child.offsetWidth+24),behavior:"smooth"});},12000);return()=>window.clearInterval(id);},[paused,focus,inView]);
 return <section className={s.testimonials} id="testimonials">
  <div className={s.testimonialBg}><Artwork name="testimonials-background.webp"/></div>
  <h2 data-be-reveal>Testimonies that speak my results</h2>
  <div ref={rail} className={s.testimonialRail} onPointerEnter={()=>setFocus(true)} onPointerLeave={()=>setFocus(false)} onFocusCapture={()=>setFocus(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocus(false)}} tabIndex={0} aria-label="Testimonials">
   {testimonials.map(t=><article key={t.name} className={s.testimonial}>
    <div className={s.testimonialPerson}><div className={s.testimonialAvatar}><Artwork name={t.portrait+".webp"}/></div><div><strong>{t.name}</strong><span>{t.role}</span></div></div>
    <div className={s.rating} aria-label="5 out of 5 stars"><span aria-hidden="true">★★★★★</span> 5.0</div>
    <blockquote>“{t.quote}”</blockquote>
   </article>)}
  </div>
  <div className={s.railControls}><button type="button" aria-label="Previous testimonial" onClick={()=>step(-1)}><Icon name="arrow-right" className={s.reverse}/></button><button type="button" onClick={()=>setPaused(v=>!v)}>{paused?"Play":"Pause"}</button><button type="button" aria-label="Next testimonial" onClick={()=>step(1)}><Icon name="arrow-right"/></button></div>
 </section>;
}
export function Faq(){
 const [more,setMore]=useState(false);
 return <div className={s.faqList}><div className={s.faqTabs}><span>Recruiters</span></div>
  {recruiterFaq.slice(0,more?10:5).map(item=><details key={item.q} className={s.faqItem} data-be-reveal><summary>{item.q}<span aria-hidden="true">+</span></summary><div><p>{item.a}</p></div></details>)}
  <button className={s.faqMore} type="button" onClick={()=>setMore(v=>!v)}>{more?"Show fewer questions":"Show all 10 questions"}<Icon name="arrow-down"/></button>
 </div>;
}
export function AskEspoir(){
 const [visible,setVisible]=useState(false);const [open,setOpen]=useState(false);const dialog=useRef<HTMLDialogElement>(null);const trigger=useRef<HTMLButtonElement>(null);const [answer,setAnswer]=useState<string|null>(null);
 useEffect(()=>{const el=document.getElementById("shipped");if(!el||!("IntersectionObserver" in window))return;const obs=new IntersectionObserver(es=>{if(es.some(x=>x.isIntersecting)){setVisible(true);obs.disconnect();}},{rootMargin:"0px 0px -23% 0px"});obs.observe(el);return()=>obs.disconnect();},[]);
 useEffect(()=>{const d=dialog.current;if(!d)return;if(open&&!d.open)d.showModal();if(!open&&d.open)d.close();},[open]);
 const questions=[{q:"What roles are you interested in?",a:recruiterFaq[1].a},{q:"What have you built from scratch?",a:recruiterFaq[2].a},{q:"Are you open to remote work?",a:recruiterFaq[9].a}];
 return <>
  <button type="button" ref={trigger} className={[s.askTrigger,visible?s.askVisible:""].join(" ")} aria-expanded={open} onClick={()=>{setOpen(true);setAnswer(null)}}><span className={s.askAvatar}><Artwork name="ask-avatar.webp"/></span>Ask Espoir</button>
  <dialog className={s.askDialog} ref={dialog} onClose={()=>{setOpen(false);trigger.current?.focus()}}><div className={s.askDialogHeader}><strong>Ask Espoir</strong><button type="button" onClick={()=>setOpen(false)} aria-label="Close Ask Espoir">×</button></div><p>What would you like to know about my work?</p>{questions.map(item=><button type="button" className={s.askQuestion} key={item.q} onClick={()=>setAnswer(item.a)}>{item.q}</button>)}{answer&&<p className={s.askAnswer} aria-live="polite">{answer}</p>}<Link href="/#contact" onClick={()=>setOpen(false)}>Let’s get in touch</Link></dialog>
 </>;
}
