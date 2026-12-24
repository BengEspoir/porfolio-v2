"use client";
import {useState} from "react";
import {CaseStudyGallery} from "./CaseStudyGallery";
import type {GalleryRecord} from "@/content/work";
import {extendedArtworkReady} from "@/content/extended-artwork";
import d from "./directory.module.css";
export function ProjectGallery({images}:{images:readonly GalleryRecord[]}){
 const [selected,setSelected]=useState(0);
 if(!images.length)return <div className={d.missingArt}><strong>Design gallery</strong><p>The original project artwork is awaiting the curated asset upload. The written case study is available below.</p></div>;
 if(!extendedArtworkReady)return <CaseStudyGallery images={images}/>;
 return <section aria-label="Design gallery"><div className={d.filterGroup} role="group" aria-label="Design views" style={{marginBottom:20}}>{images.length>1&&images.map((im,i)=><button key={im.name} className={d.galleryTab} aria-pressed={selected===i} onClick={()=>setSelected(i)}>{im.label}</button>)}</div><CaseStudyGallery key={images[selected].name} images={[images[selected]]} sourceLayout/><p className={d.galleryCaption}>Select the artwork to enlarge and inspect the original design.</p></section>;
}
