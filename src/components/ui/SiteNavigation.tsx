"use client";
import {useEffect,useRef,useState,useId} from "react";
import Link from "next/link";
import {usePathname} from "next/navigation";
import {SourceWordmark} from "./Wordmark";
import {MenuButton} from "./MenuButton";
import s from "./source-components.module.css";
const links=[{label:"Home",href:"/"},{label:"About",href:"/about"},{label:"Expertise",href:"/#expertise"},{label:"Portfolio",href:"/work"},{label:"Process",href:"/process"},{label:"Contact",href:"/contact"}] as const;

/** Figma desktop 1238.41×64, tablet 758.97×64, phone 349.84×56, compact 287.06×56. */
export function SiteNavigation(){
 const path=usePathname();const id=useId();const [open,setOpen]=useState(false);
 const nav=useRef<HTMLElement>(null);const button=useRef<HTMLButtonElement>(null);
 useEffect(()=>{
  if(!open)return;
  const escape=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);button.current?.focus();}};
  const outside=(e:PointerEvent)=>{if(!nav.current?.contains(e.target as Node))setOpen(false);};
  document.addEventListener("keydown",escape);document.addEventListener("pointerdown",outside);
  return()=>{document.removeEventListener("keydown",escape);document.removeEventListener("pointerdown",outside);};
 },[open]);
 const active=(href:string)=>href==="/"?path==="/"||path==="/review/components":href==="/#expertise"?path.startsWith("/expertise/"):path===href||path.startsWith(href+"/");
 function group(items:readonly typeof links[number][],side:"left"|"right"){
  return <div className={s.navGroup} data-side={side}>{items.map(x=><Link key={x.href} href={x.href} aria-current={active(x.href)?"page":undefined}>{x.label}</Link>)}</div>;
 }
 return <nav ref={nav} className={s.sourceNav} data-open={open} data-component="navigation" aria-label="Main navigation">
  {group(links.slice(0,3),"left")}
  <SourceWordmark/>
  {group(links.slice(3),"right")}
  <div className={s.mobileTrigger}><MenuButton ref={button} open={open} onToggle={()=>setOpen(v=>!v)} controls={id}/></div>
  <div className={s.sourceMobileMenu} id={id} inert={!open}>
   {links.map((x,i)=><Link key={x.href} href={x.href} aria-current={active(x.href)?"page":undefined} onClick={()=>setOpen(false)} style={{transitionDelay:open?i*35+"ms":"0ms"}}>{x.label}</Link>)}
  </div>
 </nav>;
}
