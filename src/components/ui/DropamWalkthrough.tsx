"use client";
import {useEffect,useRef,useState} from "react";
import {Artwork} from "@/components/site/Visuals";
import {SourceIcon} from "./SourceIcon";
import {extendedArtworkReady} from "@/content/extended-artwork";
import d from "./directory.module.css";
const steps=[
 {title:"Choose a group",copy:"Explore Campus Loop from the discovery screen.",action:"Open group"},
 {title:"Read the rules",copy:"Compare the weekly amount with the deposit and the late fee.",action:"Check terms"},
 {title:"Review the request",copy:"This excerpt skips account and identity checks. The organiser still needs to accept the request.",action:"Send demo request"},
 {title:"Wait for a decision",copy:"The member has sent a request. No money has moved.",action:"Show offer"},
 {title:"A seat is offered",copy:"The organiser offered a seat. The member can now review the deposit.",action:"Start again"}
] as const;
export function DropamWalkthrough(){
 const [open,setOpen]=useState(false),[step,setStep]=useState(0),[platform,setPlatform]=useState<"ios"|"android">("ios");
 const modal=useRef<HTMLDialogElement>(null),trigger=useRef<HTMLButtonElement>(null);
 useEffect(()=>{const el=modal.current;if(!el)return;if(open&&!el.open)el.showModal();else if(!open&&el.open)el.close();},[open]);
 const item=steps[step];
 return <div className={d.walkthroughLaunch} data-be-reveal><button ref={trigger} type="button" className={d.primaryButton} onClick={()=>{setStep(0);setOpen(true);}} aria-haspopup="dialog">Try the guided prototype <SourceIcon name="arrow-right"/></button><dialog ref={modal} className={d.walkthrough} aria-label="Dropam guided prototype" onClose={()=>{setOpen(false);trigger.current?.focus();}} onClick={e=>{if(e.target===e.currentTarget)setOpen(false);}}>
  <div className={d.walkthroughHeader}><span>DROPAM · {String(step+1).padStart(2,"0")} / 05</span><button type="button" onClick={()=>setOpen(false)} aria-label="Close prototype">×</button></div>
  <div className={d.walkthroughBody}><div className={d.walkthroughText}><h2>{item.title}</h2><p>{item.copy}</p><div role="group" aria-label="Platform" className={d.filterGroup}><button className={d.galleryTab} aria-pressed={platform==="ios"} onClick={()=>setPlatform("ios")}>iOS</button><button className={d.galleryTab} aria-pressed={platform==="android"} onClick={()=>setPlatform("android")}>Android</button></div><p className={d.galleryCaption}>Guided prototype · Sample data only</p><div className={d.walkthroughActions}>{step>0&&<button className={d.secondaryButton} onClick={()=>setStep(s=>s-1)}>Back</button>}<button className={d.primaryButton} onClick={()=>setStep(s=>(s+1)%steps.length)}>{item.action}<SourceIcon name="arrow-right"/></button></div></div>
  <div className={d.walkthroughArt}>{extendedArtworkReady?<div className={d.walkthroughPhone}><Artwork name={"dropam-"+platform+"-"+(step+1)+".webp"} alt={item.title+" · "+platform+" screen"}/></div>:<p>Original screen artwork awaits the asset upload. You can still explore all five steps.</p>}</div></div>
 </dialog></div>;
}
