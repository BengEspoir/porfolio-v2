"use client";
import { useEffect,useRef,useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Wordmark,Icon } from "./Visuals";
import {ThemeToggle} from "@/components/ui/ThemeToggle";
import {WinterOrnaments} from "@/components/ui/WinterOrnaments";
import s from "./site.module.css";
const left=[{label:"Home",href:"/"},{label:"About",href:"/about"},{label:"Expertise",href:"/#expertise"}];
const right=[{label:"Portfolio",href:"/work"},{label:"Process",href:"/process"},{label:"Contact",href:"/contact"}];
export function Navigation(){
 const path=usePathname();const [open,setOpen]=useState(false);const trigger=useRef<HTMLButtonElement>(null);
 const nav=useRef<HTMLElement>(null);
 useEffect(()=>{if(!open)return;const key=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);trigger.current?.focus();}};const outside=(e:PointerEvent)=>{if(!nav.current?.contains(e.target as Node))setOpen(false);};document.addEventListener("keydown",key);document.addEventListener("pointerdown",outside);return()=>{document.removeEventListener("keydown",key);document.removeEventListener("pointerdown",outside);}},[open]);
 const active=(href:string)=>href==="/"?path==="/":href==="/#expertise"?path.startsWith("/expertise/"):path===href||path.startsWith(href+"/");
 return <header className={s.header} id="top">
  <div className={s.navShell}><WinterOrnaments/><nav className={s.nav} aria-label="Main navigation" ref={nav} data-menu-open={open}>
   <div className={s.navGroup}>{left.map(x=><Link key={x.href} href={x.href} className={s.navLink} aria-current={active(x.href)?"page":undefined}>{x.label}</Link>)}</div>
   <Wordmark/>
   <div className={[s.navGroup,s.navRight].join(" ")}>{right.map(x=><Link key={x.href} href={x.href} className={s.navLink} aria-current={active(x.href)?"page":undefined}>{x.label}</Link>)}</div>
   <div className={s.navControls}><ThemeToggle className={s.themeToggle}/><button ref={trigger} type="button" className={s.menuButton} aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open} aria-controls="be-mobile-menu" onClick={()=>setOpen(v=>!v)}><Icon name={open?"menu-open":"menu-closed"}/></button></div>
   <div id="be-mobile-menu" className={s.mobileMenu} inert={!open}>
    {[...left,{label:"Work",href:"/work"},right[1],{label:"Insights",href:"/insights"},right[2]].map((x,i)=><Link key={x.href} href={x.href} style={{transitionDelay:open?i*32+"ms":"0ms"}} aria-current={active(x.href)?"page":undefined} onClick={()=>setOpen(false)}>{x.label}</Link>)}
   </div>
  </nav></div>
 </header>;
}
