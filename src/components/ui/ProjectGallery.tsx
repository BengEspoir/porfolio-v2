"use client";
import {useState} from "react";
import {CaseStudyGallery} from "./CaseStudyGallery";
import type {GalleryRecord} from "@/content/work";
import {extendedArtworkReady} from "@/content/extended-artwork";
import {caseStudyArtworkReady} from "@/content/case-artwork";
import d from "./directory.module.css";
const groupLabels={other:"Project designs",mobile:"Mobile onboarding",web:"Web designs",dashboard:"Dashboards"} as const;
type Group=keyof typeof groupLabels;
export function ProjectGallery({images}:{images:readonly GalleryRecord[]}){
 const [selected,setSelected]=useState(0);
 const groups=Array.from(new Set<Group>(images.map(im=>im.group??"other")));
 const image=images[selected]??images[0];
 if(!image)return <div className={d.missingArt}><strong>Design gallery</strong><p>The original project artwork is awaiting the curated asset upload. The written case study is available below.</p></div>;
 if(!extendedArtworkReady&&!caseStudyArtworkReady)return <CaseStudyGallery images={images}/>;
 const activeGroup=image.group??"other";
 const views=images.map((im,i)=>({im,i})).filter(({im})=>(im.group??"other")===activeGroup);
 return <section aria-label="Design gallery" data-component="project-gallery">
  {groups.length>1&&<div className={d.filterGroup} role="group" aria-label="Gallery categories" style={{marginBottom:14}}>{groups.map(group=><button key={group} className={d.galleryTab} aria-pressed={activeGroup===group} onClick={()=>setSelected(images.findIndex(im=>(im.group??"other")===group))}>{groupLabels[group]}</button>)}</div>}
  {views.length>1&&<div className={d.filterGroup} role="group" aria-label="Design views" style={{marginBottom:20}}>{views.map(({im,i})=><button key={im.name} className={d.galleryTab} aria-pressed={selected===i} onClick={()=>setSelected(i)}>{im.label}</button>)}</div>}
  <CaseStudyGallery key={image.name} images={[image]} sourceLayout/>
  <p className={d.galleryCaption}>{image.caption??"Select the artwork to enlarge and inspect the original design."}</p>
 </section>;
}
