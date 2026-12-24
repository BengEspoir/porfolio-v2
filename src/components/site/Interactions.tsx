"use client";
import {useEffect,useRef,useState,type PointerEvent as ReactPointerEvent} from "react";
import Link from "next/link";
import {recruiterFaq,testimonials} from "@/content/home";
import {Artwork,Icon} from "./Visuals";
import s from "./site.module.css";
import {createDirectionalReveal} from "@/components/motion/directionalReveal";

/** Motion controller for scroll effects. All content has a visible, static fallback. */
export function SiteMotion(){
 useEffect(()=>{
  const root=document.documentElement;
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  const elements=Array.from(document.querySelectorAll<HTMLElement>("[data-be-reveal]"));
  const reveals=createDirectionalReveal(elements);
  let frame=0;
  let allowEntrance=false;
  const reduced=()=>media.matches||root.dataset.beMotionPaused==="true";
  const update=()=>{
   // Never set a hidden pending state. First downward entry is the only
   // trigger for body entrances. Restored/upward content is already settled.
   reveals.update(allowEntrance&&!reduced());
   allowEntrance=false;
   const raw=reduced()?1:Math.min(1,Math.max(0,window.scrollY/(window.innerWidth<=600?66:96)));
   const p=raw*raw*(3-2*raw);
   root.style.setProperty("--be-hero-progress",String(p));
   root.style.setProperty("--be-title-scale",String(.87+.13*p));
   root.style.setProperty("--be-title-offset",(1-p)*20+"px");
   root.style.setProperty("--be-title-ink","rgb("+Math.round(126+(23-126)*p)+" "+Math.round(143+(23-143)*p)+" "+Math.round(167+(23-167)*p)+")");
   // The line and every date/role/body group share one scroll position.
   for(const line of document.querySelectorAll<HTMLElement>("[data-be-timeline]")){
    const r=line.getBoundingClientRect();
    const rows=Array.from(line.querySelectorAll<HTMLElement>("[data-be-experience]"));
    if(!rows.length)continue;
    const points=rows.map(row=>row.offsetTop+15);
    const length=Math.max(1,points[points.length-1]-points[0]);
    const cursor=window.innerHeight*.86-r.top;
    const travel=Math.min(145,Math.max(85,window.innerHeight*.155));
    const progress=reduced()?1:Math.min(1,Math.max(0,(cursor-points[0])/length));
    line.style.setProperty("--timeline-length",length+"px");
    line.style.setProperty("--timeline-progress",String(progress));
    for(let i=0;i<rows.length;i++){
     const p=reduced()?1:Math.min(1,Math.max(0,(cursor-points[i]+24)/travel));
     rows[i].style.setProperty("--experience-progress",String(p*p*(3-2*p)));
    }
   }
  };
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;update();});};
  const onScroll=()=>{allowEntrance=true;schedule();};
  const onResize=()=>{reveals.settle();schedule();};
  const preference=()=>{
   if(reduced())root.removeAttribute("data-be-motion");
   else root.setAttribute("data-be-motion","true");
   reveals.settle();schedule();
  };
  const onPageShow=(event:PageTransitionEvent)=>{if(event.persisted){reveals.settle();schedule();}};
  if(!reduced())root.setAttribute("data-be-motion","true");
  reveals.start(!reduced());
  update();
  window.addEventListener("scroll",onScroll,{passive:true});
  window.addEventListener("resize",onResize,{passive:true});
  window.addEventListener("pageshow",onPageShow);
  media.addEventListener("change",preference);
  window.addEventListener("be-motion-preference",preference);
  return()=>{
   reveals.dispose();cancelAnimationFrame(frame);
   root.removeAttribute("data-be-motion");
   for(const key of ["--be-hero-progress","--be-title-scale","--be-title-offset","--be-title-ink"])root.style.removeProperty(key);
   window.removeEventListener("scroll",onScroll);
   window.removeEventListener("resize",onResize);
   window.removeEventListener("pageshow",onPageShow);
   media.removeEventListener("change",preference);
   window.removeEventListener("be-motion-preference",preference);
  };
 },[]);
 return null;
}
const terms=["UX Design","App Design","Web Development","Wireframing","User Research","Design Systems","Prototyping","Front-end Development","API Integration","Software Architecture","Software Testing"];
export function ServicesRibbon(){
 const region=useRef<HTMLElement>(null);const [inView,setInView]=useState(false);
 useEffect(()=>{const el=region.current;if(!el)return;if(!("IntersectionObserver" in window)){setInView(true);return;}const obs=new IntersectionObserver(entries=>setInView(entries.some(e=>e.isIntersecting)));obs.observe(el);return()=>obs.disconnect();},[]);
 return <section ref={region} className={s.ribbon} aria-label="Design and engineering services" data-paused={!inView} tabIndex={0}>
  <div className={s.ribbonTrack}><div className={s.ribbonLoop}>{[0,1].map(n=><div key={n} className={s.ribbonSet} aria-hidden={n===1?true:undefined}>{terms.map(t=><span key={t}>{t}<i aria-hidden="true"/></span>)}</div>)}</div></div>
 </section>;
}
export function TestimonialRail(){
 const rail=useRef<HTMLDivElement>(null);
 const [inView,setInView]=useState(false),[hover,setHover]=useState(false),[focus,setFocus]=useState(false);
 const drag=useRef<{id:number;x:number;left:number;active:boolean}|null>(null);
 useEffect(()=>{const el=rail.current;if(!el)return;if(!("IntersectionObserver" in window)){setInView(true);return;}const o=new IntersectionObserver(es=>setInView(es.some(e=>e.isIntersecting)),{threshold:.1});o.observe(el);return()=>o.disconnect()},[]);
 function step(direction:number){
  const el=rail.current;if(!el)return;
  const first=el.firstElementChild as HTMLElement|null;if(!first)return;
  const gap=parseFloat(getComputedStyle(el).columnGap)||0,w=first.offsetWidth+gap,max=el.scrollWidth-el.clientWidth;
  const next=direction>0&&el.scrollLeft>=max-4?0:direction<0&&el.scrollLeft<4?max:Math.max(0,Math.min(max,el.scrollLeft+w*direction));
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.dataset.beMotionPaused==="true";
  el.scrollTo({left:next,behavior:reduced?"instant":"smooth"});
 }
 useEffect(()=>{
  if(!inView||hover||focus)return;
  const id=window.setInterval(()=>{
   if(document.hidden||drag.current||document.documentElement.dataset.beMotionPaused==="true"||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
   const el=rail.current,first=el?.firstElementChild as HTMLElement|null;if(!el||!first)return;
   const gap=parseFloat(getComputedStyle(el).columnGap)||0,max=el.scrollWidth-el.clientWidth;
   el.scrollTo({left:el.scrollLeft>=max-4?0:Math.min(max,el.scrollLeft+first.offsetWidth+gap),behavior:"smooth"});
  },12000);return()=>window.clearInterval(id);
 },[inView,hover,focus]);
 function down(e:ReactPointerEvent<HTMLDivElement>){
  if(e.pointerType!=="mouse"||e.button!==0)return;
  drag.current={id:e.pointerId,x:e.clientX,left:e.currentTarget.scrollLeft,active:false};
  e.currentTarget.setPointerCapture(e.pointerId);
 }
 function move(e:ReactPointerEvent<HTMLDivElement>){
  const d=drag.current;if(!d||d.id!==e.pointerId)return;
  const dx=e.clientX-d.x;
  if(Math.abs(dx)>5)d.active=true;
  if(d.active){e.currentTarget.dataset.dragging="true";e.currentTarget.scrollLeft=d.left-dx;e.preventDefault();}
 }
 function up(e:ReactPointerEvent<HTMLDivElement>){
  const d=drag.current;if(!d||d.id!==e.pointerId)return;
  drag.current=null;delete e.currentTarget.dataset.dragging;
  if(e.currentTarget.hasPointerCapture(e.pointerId))e.currentTarget.releasePointerCapture(e.pointerId);
 }
 return <section className={s.testimonials} id="testimonials">
  <div className={s.testimonialBg}><Artwork name="testimonials-background.webp"/></div>
  <h2 data-be-reveal>Testimonies that speak my results</h2>
  <div ref={rail} className={s.testimonialRail} onPointerEnter={()=>setHover(true)} onPointerLeave={()=>setHover(false)}
   onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onLostPointerCapture={up}
   onFocusCapture={()=>setFocus(true)} onBlurCapture={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocus(false)}}
   onKeyDown={e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();step(e.key==="ArrowRight"?1:-1);}}}
   tabIndex={0} role="region" aria-label="Testimonials. Drag or swipe horizontally, or use the left and right arrow keys.">
   {testimonials.map(t=><article key={t.name} className={s.testimonial}>
    <div className={s.testimonialPerson}><div className={s.testimonialAvatar}><Artwork name={t.portrait+".webp"}/></div><div><strong>{t.name}</strong><span>{t.role}</span></div></div>
    <div className={s.rating} aria-label="5 out of 5 stars"><span aria-hidden="true">★★★★★</span> 5.0</div>
    <blockquote>“{t.quote}”</blockquote>
   </article>)}
  </div>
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
 useEffect(()=>{
  const el=document.getElementById("shipped");if(!el)return;
  let frame=0;let shown=false;
  const check=()=>{frame=0;if(!shown&&el.getBoundingClientRect().top<=window.innerHeight*.77){shown=true;setVisible(true);}};
  const schedule=()=>{if(!frame&&!shown)frame=requestAnimationFrame(check);};
  schedule();window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule,{passive:true});
  return()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);};
 },[]);
 useEffect(()=>{const d=dialog.current;if(!d)return;if(open&&!d.open)d.showModal();if(!open&&d.open)d.close();},[open]);
 const questions=[{q:"What roles are you interested in?",a:recruiterFaq[1].a},{q:"What have you built from scratch?",a:recruiterFaq[2].a},{q:"Are you open to remote work?",a:recruiterFaq[9].a}];
 return <>
  <button type="button" ref={trigger} className={[s.askTrigger,visible?s.askVisible:""].join(" ")} aria-expanded={open} onClick={()=>{setOpen(true);setAnswer(null)}}><span className={s.askAvatar}><Artwork name="ask-avatar.webp"/></span>Ask Espoir</button>
  <dialog className={s.askDialog} ref={dialog} onClose={()=>{setOpen(false);trigger.current?.focus()}}><div className={s.askDialogHeader}><strong>Ask Espoir</strong><button type="button" onClick={()=>setOpen(false)} aria-label="Close Ask Espoir">×</button></div><p>What would you like to know about my work?</p>{questions.map(item=><button type="button" className={s.askQuestion} key={item.q} onClick={()=>setAnswer(item.a)}>{item.q}</button>)}{answer&&<p className={s.askAnswer} aria-live="polite">{answer}</p>}<Link href="/#contact" onClick={()=>setOpen(false)}>Let’s get in touch</Link></dialog>
 </>;
}
