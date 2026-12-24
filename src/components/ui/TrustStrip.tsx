"use client";
import {useLayoutEffect,useRef} from "react";
import Link from "next/link";
import {Artwork,Icon} from "@/components/site/Visuals";
import s from "@/components/site/site.module.css";

/** Three final grid cells; the two outer content groups travel from the centre.
 * The mentor group is the fixed anchor. Only the availability dot pulses. */
export function TrustStrip(){
 const root=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{
  const el=root.current;if(!el)return;
  const slots=Array.from(el.querySelectorAll<HTMLElement>("[data-trust-slot]"));
  const left=slots[0],middle=slots[1],right=slots[2];if(!left||!middle||!right)return;
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0;
  function update(){
   const box=el!.getBoundingClientRect(),vh=window.innerHeight;
   const reduced=media.matches||document.documentElement.dataset.beMotionPaused==="true";
   const raw=reduced?1:Math.max(0,Math.min(1,(vh*.98-box.top)/(vh*.30)));
   const p=raw*raw*(3-2*raw);
   const centre=middle.offsetLeft+middle.offsetWidth/2;
   left.style.setProperty("--trust-x",(centre-left.offsetLeft-left.offsetWidth/2)*(1-p)+"px");
   right.style.setProperty("--trust-x",(centre-right.offsetLeft-right.offsetWidth/2)*(1-p)+"px");
   el!.style.setProperty("--trust-opacity",String(.06+.94*Math.max(0,Math.min(1,(p-.24)/.76))));
   el!.dataset.trustState=p>=.995?"settled":"unfolding";
   el!.dataset.trustVisible=String(box.bottom>0&&box.top<vh);
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;update();});}
  update();
  window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule,{passive:true});
  window.addEventListener("be-motion-preference",schedule);media.addEventListener("change",schedule);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);window.removeEventListener("be-motion-preference",schedule);media.removeEventListener("change",schedule);el.style.removeProperty("--trust-opacity");left.style.removeProperty("--trust-x");right.style.removeProperty("--trust-x");el.removeAttribute("data-trust-state");el.removeAttribute("data-trust-visible");};
 },[]);
 return <div className={s.trust} ref={root} data-component="trust-strip">
  <div className={s.trustSlot} data-trust-slot="location"><div className={s.location}><Icon name="location"/><span>Yaoundé, Cameroon</span></div></div>
  <div className={s.trustSlot} data-trust-slot="mentors"><Link href="/#testimonials" className={s.mentorLink}><span className={s.mentors} aria-hidden="true">{[1,2,3,4,5].map(n=><span key={n}><Artwork name={"mentor-"+n+".webp"}/></span>)}</span><strong>Trusted by mentors and peers</strong><Icon name="arrow-down"/></Link></div>
  <div className={s.trustSlot} data-trust-slot="availability"><div className={s.availability}><span className={s.availabilitySignal} aria-hidden="true"/>Available for projects</div></div>
 </div>;
}
