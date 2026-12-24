"use client";
import {useState} from "react";
import Link from "next/link";
import {SourceIcon} from "./SourceIcon";
import s from "./source-components.module.css";

/** Source tray 338.34×66 / 257.41×56 / 278.41×58 / 230.89×58.
 * One shared moving highlight, two genuine links. Focus remains independent of hover.
 */
export function GlassCTA({workHref="/#work",talkHref="/#contact"}:{workHref?:string;talkHref?:string}){
 const [hover,setHover]=useState<0|1|null>(null);
 const [focus,setFocus]=useState<0|1|null>(null);
 const active=hover??focus??0;
 return <div className={s.glassCTA} data-active={active} data-component="glass-cta" onPointerLeave={()=>setHover(null)}
  onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setFocus(null)}}>
  <span className={s.ctaHighlight} aria-hidden="true"/>
  <Link href={workHref} className={s.ctaWork} onPointerEnter={e=>{if(e.pointerType!=="touch")setHover(0)}} onFocus={()=>setFocus(0)}>
   <span>Explore work</span><span className={s.ctaArrow}><SourceIcon name="arrow-right"/></span>
  </Link>
  <Link href={talkHref} className={s.ctaTalk} onPointerEnter={e=>{if(e.pointerType!=="touch")setHover(1)}} onFocus={()=>setFocus(1)}>Let’s talk</Link>
 </div>;
}
