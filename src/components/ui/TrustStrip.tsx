"use client";
import {useLayoutEffect,useRef} from "react";
import Link from "next/link";
import {Artwork,Icon} from "@/components/site/Visuals";
import s from "@/components/site/site.module.css";

/** Desktop: an actual waiting stack, released by the mentor group's pointer.
 * Touch: release when the group reaches the reading zone. Focus and reduced
 * motion always expose the information. The final composition never collapses.
 */
export function TrustStrip(){
 const root=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{
  const el=root.current;if(!el)return;
  const [left,middle,right]=Array.from(el.querySelectorAll<HTMLElement>("[data-trust-slot]"));
  if(!left||!middle||!right)return;
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  const fine=window.matchMedia("(hover: hover) and (pointer: fine)");
  let started=false,frame=0,timer=0;
  const reduced=()=>media.matches||document.documentElement.dataset.beMotionPaused==="true";
  function settle(){
   started=true;window.clearTimeout(timer);
   el!.dataset.trustState="settled";el!.style.setProperty("--trust-opacity","1");
   for(const slot of [left,right])slot.style.setProperty("--trust-x","0px");
  }
  function fold(){
   if(started)return;
   const centre=middle.offsetLeft+middle.offsetWidth/2;
   left.style.setProperty("--trust-x",(centre-left.offsetLeft-left.offsetWidth/2)+"px");
   right.style.setProperty("--trust-x",(centre-right.offsetLeft-right.offsetWidth/2)+"px");
   el!.style.setProperty("--trust-opacity","0");
   el!.dataset.trustState="folded";
  }
  function launch(trigger:string){
   if(started)return;
   if(reduced()){settle();return;}
   // Flush the genuine stacked layout before changing its destination.
   el!.getBoundingClientRect();
   started=true;el!.dataset.trustTrigger=trigger;el!.dataset.trustState="unfolding";
   for(const slot of [left,right])slot.style.setProperty("--trust-x","0px");
   el!.style.setProperty("--trust-opacity","1");
   timer=window.setTimeout(settle,950);
  }
  function check(){
   frame=0;const box=el!.getBoundingClientRect(),vh=window.innerHeight;
   el!.dataset.trustVisible=String(box.bottom>0&&box.top<vh);
   if(reduced()||box.bottom<=0){settle();return;}
   if(started)return;
   if(fine.matches){
    if(middle.matches(":hover")&&box.top<vh&&box.bottom>0)launch("hover");
    // Do not fire merely because the section entered at the bottom of the
    // desktop viewport. Allow a visitor to discover the stacked interaction.
    else if(box.top<vh*.22&&box.bottom>0)launch("scroll-past");
   }else if(box.top<vh*.70&&box.bottom>0)launch("touch-scroll");
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(check);}
  function resize(){fold();schedule();}
  function hover(){if(fine.matches)launch("hover");}
  function focus(){launch("focus");}
  if(reduced()||el.getBoundingClientRect().bottom<=0)settle();else fold();
  schedule();
  middle.addEventListener("pointerenter",hover);middle.addEventListener("pointermove",hover);el.addEventListener("focusin",focus);
  window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",resize,{passive:true});
  window.addEventListener("be-motion-preference",schedule);media.addEventListener("change",schedule);fine.addEventListener("change",schedule);
  return()=>{cancelAnimationFrame(frame);window.clearTimeout(timer);middle.removeEventListener("pointerenter",hover);middle.removeEventListener("pointermove",hover);el.removeEventListener("focusin",focus);window.removeEventListener("scroll",schedule);window.removeEventListener("resize",resize);window.removeEventListener("be-motion-preference",schedule);media.removeEventListener("change",schedule);fine.removeEventListener("change",schedule);el.style.removeProperty("--trust-opacity");left.style.removeProperty("--trust-x");right.style.removeProperty("--trust-x");el.removeAttribute("data-trust-state");el.removeAttribute("data-trust-visible");el.removeAttribute("data-trust-trigger");};
 },[]);
 return <div className={s.trust} ref={root} data-component="trust-strip">
  <div className={s.trustSlot} data-trust-slot="location"><div className={s.location}><Icon name="location"/><span>Yaoundé, Cameroon</span></div></div>
  <div className={s.trustSlot} data-trust-slot="mentors"><Link href="/#testimonials" className={s.mentorLink}><span className={s.mentors} aria-hidden="true">{[1,2,3,4,5].map(n=><span key={n}><Artwork name={"mentor-"+n+".webp"}/></span>)}</span><strong>Trusted by mentors and peers</strong><Icon name="arrow-down"/></Link></div>
  <div className={s.trustSlot} data-trust-slot="availability"><div className={s.availability}><span className={s.availabilitySignal} aria-hidden="true"/>Available for projects</div></div>
 </div>;
}
