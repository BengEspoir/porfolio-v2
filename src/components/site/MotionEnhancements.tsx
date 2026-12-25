"use client";
import {useEffect,useRef,useState} from "react";
import {SourceIcon} from "@/components/ui/SourceIcon";
import s from "./site.module.css";

/** One discreet site-wide motion preference replaces per-carousel play buttons. */
export function MotionToggle(){
 const [paused,setPaused]=useState(false);
 useEffect(()=>{
  try{
   const off=localStorage.getItem("be-reduce-motion")==="1";
   setPaused(off);
   if(off){document.documentElement.dataset.beMotionPaused="true";window.dispatchEvent(new Event("be-motion-preference"));}
  }catch{/* The OS preference still applies. */}
 },[]);
 const toggle=()=>{
  const next=!paused;setPaused(next);
  if(next)document.documentElement.dataset.beMotionPaused="true";
  else document.documentElement.removeAttribute("data-be-motion-paused");
  try{localStorage.setItem("be-reduce-motion",next?"1":"0");}catch{/* Session fallback */}
  window.dispatchEvent(new Event("be-motion-preference"));
 };
 return <button type="button" aria-pressed={paused} className={s.motionToggle} onClick={toggle}>{paused?"Resume motion":"Reduce motion"}</button>;
}

/** Contextual brand cursor, never replaces the system cursor or intercepts input. */
export function ProjectCursor(){
 const cursor=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const el=cursor.current;if(!el)return;
  const fine=window.matchMedia("(hover: hover) and (pointer: fine)");
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0,x=0,y=0,visible=false;
  const selector='[data-component="featured-project"],[data-component="directory-card"],[data-component="shipped-case"]';
  const hide=()=>{visible=false;el.removeAttribute("data-visible");};
  function move(e:PointerEvent){
   if(!fine.matches||reduced.matches||document.documentElement.dataset.beMotionPaused==="true"||e.pointerType!=="mouse"||!(e.target instanceof Element)||!e.target.closest(selector)){hide();return;}
   visible=true;x=e.clientX;y=e.clientY;
   if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(!visible)return;const w=el!.offsetWidth,h=el!.offsetHeight;el!.style.transform="translate3d("+Math.min(window.innerWidth-w-8,x+18)+"px,"+Math.min(window.innerHeight-h-8,y+18)+"px,0)";el!.dataset.visible="true";});
  }
  document.addEventListener("pointermove",move,{passive:true});
  document.addEventListener("pointerleave",hide);window.addEventListener("blur",hide);window.addEventListener("scroll",hide,{passive:true});window.addEventListener("be-motion-preference",hide);
  return()=>{cancelAnimationFrame(frame);document.removeEventListener("pointermove",move);document.removeEventListener("pointerleave",hide);window.removeEventListener("blur",hide);window.removeEventListener("scroll",hide);window.removeEventListener("be-motion-preference",hide);};
 },[]);
 return <div ref={cursor} aria-hidden="true" className={s.projectCursor}><span>Read full case study</span><SourceIcon name="arrow-stack"/></div>;
}
