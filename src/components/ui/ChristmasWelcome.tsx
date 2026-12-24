"use client";
import {useLayoutEffect,useState} from "react";
import s from "@/components/site/site.module.css";

/** Seasonal, non-blocking, one-second introduction. Cameroon calendar dates. */
export function ChristmasWelcome(){
 const [visible,setVisible]=useState(false);
 useLayoutEffect(()=>{
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  if(media.matches||window.location.hash||window.scrollY>8)return;
  try{
   const now=new Intl.DateTimeFormat("en",{timeZone:"Africa/Douala",month:"numeric",day:"numeric"}).formatToParts(new Date());
   const month=Number(now.find(p=>p.type==="month")?.value),day=Number(now.find(p=>p.type==="day")?.value);
   if(month!==12||day<24||day>26||sessionStorage.getItem("be-christmas-welcome-v1"))return;
   sessionStorage.setItem("be-christmas-welcome-v1","1");
   if(localStorage.getItem("be-reduce-motion")==="1")return;
  }catch{return;}
  setVisible(true);document.documentElement.dataset.beWelcome="true";
  let closed=false;
  function dismiss(){if(closed)return;closed=true;setVisible(false);document.documentElement.removeAttribute("data-be-welcome");}
  const timer=window.setTimeout(dismiss,1000);
  function key(e:KeyboardEvent){if(e.key==="Escape")dismiss();}
  function scroll(){if(window.scrollY>8)dismiss();}
  function preference(){if(media.matches||document.documentElement.dataset.beMotionPaused==="true")dismiss();}
  window.addEventListener("keydown",key);window.addEventListener("scroll",scroll,{passive:true});window.addEventListener("be-motion-preference",preference);media.addEventListener("change",preference);
  return()=>{window.clearTimeout(timer);window.removeEventListener("keydown",key);window.removeEventListener("scroll",scroll);window.removeEventListener("be-motion-preference",preference);media.removeEventListener("change",preference);document.documentElement.removeAttribute("data-be-welcome");};
 },[]);
 return visible?<div className={s.christmasWelcome} aria-hidden="true" data-component="christmas-welcome"><div><span>Merry Christmas</span><strong>Welcome.</strong></div></div>:null;
}
