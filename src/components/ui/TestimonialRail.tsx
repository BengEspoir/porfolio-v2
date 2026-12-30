"use client";
import {useEffect,useRef,useState} from "react";
import {originalDisplayTestimonials,testimonialInitials,type DisplayTestimonial} from "@/content/managed-testimonials";
import {Artwork} from "@/components/site/Visuals";
import s from "@/components/site/site.module.css";

type Controller={select:(index:number)=>void;pause:(ms:number)=>void};
/** Continuous cyclic motion, with real pagination and no drag-only controls.
 * Identical visual copies surround the original accessible set. The scroll
 * offset is normalized by exactly one set, so the seam is invisible.
 */
export function TestimonialRail({records=originalDisplayTestimonials}:{records?:readonly DisplayTestimonial[]}={}){
 const count=records.length;
 const section=useRef<HTMLElement>(null),rail=useRef<HTMLDivElement>(null);
 const controller=useRef<Controller|null>(null),indexRef=useRef(0);
 const [active,setActive]=useState(0);
 useEffect(()=>{
  const el=rail.current,host=section.current;if(!el||!host||!count)return;
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0,timer=0,last=0,pos=0,base=0,cycle=0,step=0,holdUntil=0;
  let loop=false,visible=false,hover=false,focus=false,writing=false,disposed=false;
  const reduced=()=>media.matches||document.documentElement.dataset.beMotionPaused==="true";
  const modulo=(n:number,m:number)=>((n%m)+m)%m;
  const originals=()=>Array.from(el!.querySelectorAll<HTMLElement>('[data-quote-set="original"]'));
  const slots=()=>Array.from(el!.querySelectorAll<HTMLElement>("[data-quote-index]"));
  // Measure the stable, untransformed slot, never the visual surface.
  // The first quarter may leave the viewport before shrink begins.
  function updateScales(){
   const start=el!.scrollLeft,end=start+el!.clientWidth;
   const minimum=window.innerWidth<=760?.84:.90;
   const paused=reduced();
   for(const card of slots()){
    const width=card.offsetWidth;if(!width)continue;
    const left=card.offsetLeft,right=left+width;
    const visible=Math.max(0,Math.min(end,right)-Math.max(start,left));
    const clipped=1-visible/width;
    const p=Math.max(0,Math.min(1,(clipped-.25)/.50));
    const eased=p*p*(3-2*p);
    const scale=paused?1:1-(1-minimum)*eased;
    card.style.setProperty("--quote-scale",scale.toFixed(4));
   }
  }
  function center(card:HTMLElement){return card.offsetLeft+card.offsetWidth/2-el!.clientWidth/2;}
  function updateActive(){
   updateScales();
   const cards=originals();if(!cards.length)return;
   let nearest=0,best=Infinity;
   for(let i=0;i<cards.length;i++){
    const distance=Math.abs(center(cards[i])-el!.scrollLeft);
    const d=loop?Math.min(distance,Math.abs(distance-cycle),Math.abs(distance+cycle)):distance;
    if(d<best){nearest=i;best=d;}
   }
   if(indexRef.current!==nearest){indexRef.current=nearest;setActive(nearest);}
  }
  function measure(){
   const previous=indexRef.current;
   stop();
   loop=!reduced()&&count>1;
   el!.dataset.quoteLoop=String(loop);
   const cards=originals();
   if(!cards.length)return;
   // Clones are laid out only after hydration, and are always aria-hidden.
   base=center(cards[0]);const copy=el!.querySelector<HTMLElement>('[data-quote-set="after"][data-quote-index="0"]');
   cycle=loop&&copy?center(copy)-base:0;
   step=cards.length>1?center(cards[1])-base:cards[0].offsetWidth;
   if(cycle<=0){loop=false;el!.dataset.quoteLoop="false";base=center(cards[0]);}
   pos=center(cards[Math.min(previous,cards.length-1)]);
   el!.scrollTo({left:pos,behavior:"instant"});last=0;
   updateActive();schedule();
  }
  function canRun(){return !disposed&&loop&&visible&&!hover&&!focus&&!document.hidden&&!reduced()&&performance.now()>=holdUntil;}
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;last=0;}
  function schedule(){
   if(!canRun()){stop();return;}
   if(!frame)frame=requestAnimationFrame(tick);
  }
  function tick(now:number){
   frame=0;if(!canRun()){last=0;return;}
   if(last){
    const dt=Math.min(64,now-last)/1000;
    // Slower than the services ribbon; give the quotes time to be read.
    const speed=window.innerWidth<=600?16:26;
    pos+=dt*speed;
    if(pos>=base+cycle)pos-=cycle;
    if(pos<base)pos+=cycle;
    writing=true;el!.scrollLeft=pos;writing=false;
    updateActive();
   }else{
    pos=base+modulo(el!.scrollLeft-base,cycle);
    el!.scrollLeft=pos;updateActive();
   }
   last=now;schedule();
  }
  function pause(ms:number){
   holdUntil=performance.now()+ms;stop();window.clearTimeout(timer);
   timer=window.setTimeout(()=>{holdUntil=0;schedule();},ms);
  }
  function select(index:number){
   pause(9000);const i=modulo(index,count),cards=originals();if(!cards[i])return;
   indexRef.current=i;setActive(i);
   const target=center(cards[i]);
   const candidates=loop?[target-cycle,target,target+cycle]:[target];
   const valid=candidates.filter(x=>x>=0&&x<=el!.scrollWidth-el!.clientWidth+1);
   const destination=valid.reduce((best,x)=>Math.abs(x-el!.scrollLeft)<Math.abs(best-el!.scrollLeft)?x:best,target);
   el!.scrollTo({left:destination,behavior:reduced()?"instant":"smooth"});
  }
  function onScroll(){if(!writing&&!frame)pos=el!.scrollLeft;updateActive();}
  function enter(){hover=true;stop();}
  function leave(){hover=false;schedule();}
  function focusIn(){focus=true;stop();}
  function focusOut(e:FocusEvent){if(!host!.contains(e.relatedTarget as Node|null)){focus=false;schedule();}}
  function touch(e:PointerEvent){if(e.pointerType!=="mouse")pause(9000);}
  function onVisibility(){schedule();}
  function onKey(e:KeyboardEvent){if(e.target!==el)return;if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();select(indexRef.current+(e.key==="ArrowRight"?1:-1));}}
  const obs="IntersectionObserver" in window?new IntersectionObserver(es=>{visible=es.some(e=>e.isIntersecting);schedule();},{threshold:.12}):null;
  if(obs)obs.observe(el);else visible=true;
  const resize="ResizeObserver" in window?new ResizeObserver(measure):null;
  resize?.observe(el);
  controller.current={select,pause};
  el.addEventListener("scroll",onScroll,{passive:true});el.addEventListener("keydown",onKey);el.addEventListener("pointerdown",touch,{passive:true});
  host.addEventListener("mouseenter",enter);host.addEventListener("mouseleave",leave);host.addEventListener("focusin",focusIn);host.addEventListener("focusout",focusOut);
  document.addEventListener("visibilitychange",onVisibility);window.addEventListener("resize",measure,{passive:true});window.addEventListener("be-motion-preference",measure);media.addEventListener("change",measure);
  measure();
  return()=>{disposed=true;stop();window.clearTimeout(timer);obs?.disconnect();resize?.disconnect();controller.current=null;el.removeEventListener("scroll",onScroll);el.removeEventListener("keydown",onKey);el.removeEventListener("pointerdown",touch);host.removeEventListener("mouseenter",enter);host.removeEventListener("mouseleave",leave);host.removeEventListener("focusin",focusIn);host.removeEventListener("focusout",focusOut);document.removeEventListener("visibilitychange",onVisibility);window.removeEventListener("resize",measure);window.removeEventListener("be-motion-preference",measure);media.removeEventListener("change",measure);delete el.dataset.quoteLoop;};
 },[count,records]);
 function cards(set:"before"|"original"|"after"){
  const clone=set!=="original";
  return records.map((t,i)=><article key={set+"-"+t.id} className={s.testimonial} data-quote-set={set} data-quote-index={i} aria-hidden={clone?true:undefined}>
   <div className={s.testimonialSurface} data-quote-surface>
    <div className={s.testimonialPerson}><div className={s.testimonialAvatar}>{t.portrait?<Artwork name={t.portrait+".webp"}/>:<span className={s.testimonialInitials} aria-hidden="true">{testimonialInitials(t.name)}</span>}</div><div><strong>{t.name}</strong><span>{t.role}</span></div></div>
    {t.rating!==null&&<div className={s.rating} aria-label={t.rating+" out of 5 stars"}><span aria-hidden="true">{"★".repeat(t.rating)}{"☆".repeat(5-t.rating)}</span> {t.rating.toFixed(1)}</div>}{t.paraphrased&&(t.managed||t.rating!==5)&&<p className={s.testimonialParaphrase}>Paraphrased feedback</p>}
    <blockquote>{t.paraphrased?t.quote:"“"+t.quote+"”"}</blockquote>
   </div>
  </article>);
 }
 if(count===0)return null;
 return <section ref={section} className={s.testimonials} id="testimonials" data-component="testimonial-loop">
  <div className={s.testimonialBg}><Artwork name="testimonials-background.webp"/></div>
  <h2 data-be-reveal>Testimonies that speak my results</h2>
  <div ref={rail} className={s.testimonialRail} tabIndex={0} role="region" aria-label="Testimonials. Use the pagination dots or left and right arrow keys.">
   {count>1&&cards("before")}{cards("original")}{count>1&&cards("after")}
  </div>
  <div className={s.testimonialPagination} role="group" aria-label="Choose testimonial">
   {records.map((t,i)=><button key={t.id} type="button" aria-label={"Show testimonial by "+t.name} aria-current={active===i?"true":undefined} data-active={active===i} onClick={()=>controller.current?.select(i)}><span/></button>)}
  </div>
 </section>;
}
