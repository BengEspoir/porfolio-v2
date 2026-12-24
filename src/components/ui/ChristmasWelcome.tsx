"use client";
import {useLayoutEffect,useState,type CSSProperties} from "react";
import s from "@/components/site/site.module.css";

/** Seasonal, non-blocking, 1.65-second introduction. Cameroon calendar dates. */
export function ChristmasWelcome(){
 const [visible,setVisible]=useState(false);
 useLayoutEffect(()=>{
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  if(media.matches||window.location.hash||window.scrollY>8)return;
  try{
   const now=new Intl.DateTimeFormat("en",{timeZone:"Africa/Douala",month:"numeric",day:"numeric"}).formatToParts(new Date());
   const month=Number(now.find(p=>p.type==="month")?.value),day=Number(now.find(p=>p.type==="day")?.value);
   if(month!==12||day<24||day>26||sessionStorage.getItem("be-christmas-welcome-v2"))return;
   sessionStorage.setItem("be-christmas-welcome-v2","1");
   if(localStorage.getItem("be-reduce-motion")==="1")return;
  }catch{return;}
  setVisible(true);document.documentElement.dataset.beWelcome="true";
  let closed=false;
  function dismiss(){if(closed)return;closed=true;setVisible(false);document.documentElement.removeAttribute("data-be-welcome");}
  const timer=window.setTimeout(dismiss,1650);
  function key(e:KeyboardEvent){if(e.key==="Escape")dismiss();}
  function scroll(){if(window.scrollY>8)dismiss();}
  function preference(){if(media.matches||document.documentElement.dataset.beMotionPaused==="true")dismiss();}
  window.addEventListener("keydown",key);window.addEventListener("scroll",scroll,{passive:true});window.addEventListener("be-motion-preference",preference);media.addEventListener("change",preference);
  return()=>{window.clearTimeout(timer);window.removeEventListener("keydown",key);window.removeEventListener("scroll",scroll);window.removeEventListener("be-motion-preference",preference);media.removeEventListener("change",preference);document.documentElement.removeAttribute("data-be-welcome");};
 },[]);
 return visible?<div className={s.christmasWelcome} aria-hidden="true" data-component="christmas-welcome"><div className={s.festiveParticles}>{Array.from({length:42},(_,i)=><span key={i} data-particle={i%3} style={{"--particle-x":((i*37+7)%101)+"%","--particle-drift":((i*29)%181-90)+"px","--particle-spin":((i*71)%640-320)+"deg","--particle-delay":((i*37)%270)+"ms","--particle-duration":(1050+(i*43)%400)+"ms","--particle-color":["#FFFFFF","#F8D77D","#BDD8FF","#F6BC45"][i%4]} as CSSProperties}/>)}</div><div className={s.christmasMessage}><span className={s.seasonGreeting}><svg className={s.santaHat} viewBox="0 0 76 53" aria-hidden="true"><path d="M9 38C17 13 33 2 51 7C65 11 65 27 62 31C55 23 46 24 44 33L39 43Z" fill="#D9363E"/><path d="M10 35C17 20 32 8 45 9C33 19 27 27 25 40Z" fill="#EC5A58"/><path d="M6 37Q25 33 43 40Q49 45 43 51Q25 46 8 49Q0 46 6 37Z" fill="#FFF"/><circle cx="63" cy="31" r="9" fill="#FFF"/><path d="M8 45Q24 42 43 47" stroke="#DCE8F8" strokeWidth="2" fill="none" strokeLinecap="round"/></svg>Merry Christmas</span><strong>Welcome.</strong></div></div>:null;
}
