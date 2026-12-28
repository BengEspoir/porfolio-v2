"use client";
import {useState} from "react";
import {CaseStudyGallery} from "./CaseStudyGallery";
import type {GalleryRecord} from "@/content/work";
import {extendedArtworkReady} from "@/content/extended-artwork";
import {caseStudyArtworkReady} from "@/content/case-artwork";
import d from "./directory.module.css";
const groupLabels={other:"Project designs",mobile:"Mobile onboarding",ios:"iOS",android:"Android",web:"Web designs",dashboard:"Dashboards"} as const;
type Group=keyof typeof groupLabels;
const phaseLabels={onboarding:"Onboarding",trading:"Trading & trust"} as const;
type Phase=keyof typeof phaseLabels;
export function ProjectGallery({images,project,managed=false}:{images:readonly GalleryRecord[];project?:string;managed?:boolean}){
 const [selected,setSelected]=useState(0);
 const groups=Array.from(new Set<Group>(images.map(im=>im.group??"other")));
 const image=images[selected]??images[0];
 if(!image)return <div className={d.missingArt}><strong>Design gallery</strong><p>The original project artwork is awaiting the curated asset upload. The written case study is available below.</p></div>;
 if(!extendedArtworkReady&&!caseStudyArtworkReady)return <CaseStudyGallery images={images}/>;
 const activeGroup=image.group??"other";
 const views=images.map((im,i)=>({im,i})).filter(({im})=>(im.group??"other")===activeGroup);
 const isSequence=activeGroup==="ios"||activeGroup==="android";
 const phases=Array.from(new Set<Phase>(views.map(({im})=>im.phase??"onboarding")));
 const phase=image.phase??"onboarding";
 const sequence=views.filter(({im})=>(im.phase??"onboarding")===phase).map(({im})=>im);
 const activeTitle=managed?"Design screens":project==="dropam"?"Joining a Njangi":phase==="trading"?"Trading and trust":"Getting started";
 const mobileCopy=managed?"Selected artwork from this case study. Choose a screen to inspect it.":project==="dropam"?"Selected screens from the membership request journey. The organiser must accept a request before the member can review a deposit.":phase==="trading"?"Selected buyer and farmer tasks, including harvest listings and identity verification. The native application is a design concept.":sequence.length>1?"Selected screens from welcome through account setup, contact verification and marketplace entry. Intermediate steps are omitted; this is a native-app concept.":"Marketplace preview. Additional onboarding artwork is awaiting the source asset upload.";
 return <section aria-label="Design gallery" data-component="project-gallery">
  {groups.length>1&&<div className={d.filterGroup} role="group" aria-label="Gallery categories" style={{marginBottom:14}}>{groups.map(group=><button key={group} className={d.galleryTab} aria-pressed={activeGroup===group} onClick={()=>setSelected(images.findIndex(im=>(im.group??"other")===group))}>{groupLabels[group]}</button>)}</div>}
  {isSequence?<>
   <div className={d.journeyIntro}><div><h2>{groupLabels[activeGroup]} · {activeTitle}</h2><p>{mobileCopy}</p></div><span>{sequence.length} {sequence.length===1?"screen":"screens"}</span></div>
   {phases.length>1&&<div className={d.filterGroup} role="group" aria-label="Journey stages" style={{marginBottom:18}}>{phases.map(p=><button key={p} className={d.galleryTab} aria-pressed={p===phase} onClick={()=>setSelected(views.find(({im})=>(im.phase??"onboarding")===p)!.i)}>{phaseLabels[p]}</button>)}</div>}
   <CaseStudyGallery key={activeGroup+phase} images={sequence} sourceLayout sequence/>
   <p className={d.galleryCaption}>Select any screen to inspect the original artwork. Sample data only.</p>
  </>:<>
   {views.length>1&&<div className={d.filterGroup} role="group" aria-label="Design views" style={{marginBottom:20}}>{views.map(({im,i})=><button key={im.name} className={d.galleryTab} aria-pressed={selected===i} onClick={()=>setSelected(i)}>{im.label}</button>)}</div>}
   <CaseStudyGallery key={image.name} images={[image]} sourceLayout/>
   <p className={d.galleryCaption}>{image.caption??"Select the artwork to enlarge and inspect the original design."}</p>
  </>}
 </section>;
}
