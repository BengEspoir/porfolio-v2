"use client";

import {useEffect,useRef} from "react";
import styles from "./motion.module.css";

type Props={value:number;suffix?:string;duration?:number};

/** Visible in-view zero-to-value count. SSR and screen readers always get the
 * real final value; no inaccessible live announcements of intermediate digits. */
export function CountUp({value,suffix="",duration=1600}:Props){
 const host=useRef<HTMLSpanElement>(null);
 const number=useRef<HTMLSpanElement>(null);
 useEffect(()=>{
  const el=host.current, text=number.current;
  if(!el||!text||!Number.isSafeInteger(value)||value<1)return;
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0,started=false,done=false;
  const final=String(value);
  const reduced=()=>media.matches||document.documentElement.dataset.beMotionPaused==="true";
  function settle(){
   done=true;cancelAnimationFrame(frame);text!.textContent=final;
  }
  function start(){
   if(started||done)return;
   if(reduced()){settle();return;}
   started=true;text!.textContent="0";el!.dataset.countState="running";
   const t0=performance.now();
   function tick(now:number){
    if(done)return;
    if(reduced()){settle();return;}
    // Linear steps make 0,1,2,3 perceptible, with a short initial hold.
    const p=Math.min(1,Math.max(0,(now-t0-120)/Math.max(1,duration-120)));
    text!.textContent=String(Math.min(value,Math.floor(value*p)));
    if(p<1)frame=requestAnimationFrame(tick);
    else{settle();el!.dataset.countState="complete";}
   }
   frame=requestAnimationFrame(tick);
  }
  function check(){
   if(done||started)return;
   if(reduced()){settle();return;}
   const r=el!.getBoundingClientRect();
   if(r.bottom<=0){settle();return;}
   if(r.top<window.innerHeight*.92&&r.bottom>0)start();
   else text!.textContent="0";
  }
  function preference(){if(reduced())settle();}
  check();
  window.addEventListener("scroll",check,{passive:true});window.addEventListener("resize",check,{passive:true});
  media.addEventListener("change",preference);window.addEventListener("be-motion-preference",preference);
  return()=>{settle();window.removeEventListener("scroll",check);window.removeEventListener("resize",check);media.removeEventListener("change",preference);window.removeEventListener("be-motion-preference",preference);el.removeAttribute("data-count-state");};
 },[value,duration]);
 return <span className={styles.metric} ref={host} data-component="count-up" data-final={value}>
  <span className="be-sr-only">{value}{suffix}</span>
  <span aria-hidden="true" className={styles.metricVisual}>
   <span className={styles.metricSizer}>{value}</span><span ref={number} className={styles.metricNumber} data-count-number>{value}</span>
  </span><span aria-hidden="true">{suffix}</span>
 </span>;
}
