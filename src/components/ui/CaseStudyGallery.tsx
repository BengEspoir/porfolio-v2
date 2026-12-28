"use client";
import {useEffect,useRef,useState} from "react";
import Image from "next/image";
import {Artwork} from "@/components/site/Visuals";
import s from "@/components/site/site.module.css";

export type GalleryImage={src?:string;name:string;alt:string;width:number;height:number;kind:"desktop"|"mobile";label?:string};
/** Honest zoom affordance for the existing case-study artwork, using a native modal. */
export function CaseStudyGallery({images,sourceLayout=false,sequence=false}:{images:readonly GalleryImage[];sourceLayout?:boolean;sequence?:boolean}){
 const [selected,setSelected]=useState<number|null>(null),[zoomed,setZoomed]=useState(false);
 const dialog=useRef<HTMLDialogElement>(null),origin=useRef<HTMLButtonElement|null>(null),scroll=useRef<HTMLDivElement>(null);
 const item=selected===null?null:images[selected];
 useEffect(()=>{
  const d=dialog.current;if(!d)return;
  if(selected!==null&&!d.open)d.showModal();
  else if(selected===null&&d.open)d.close();
 },[selected]);
 function close(){setSelected(null);setZoomed(false);}
 function toggleZoom(){setZoomed(v=>!v);if(scroll.current)scroll.current.scrollTo({left:0,top:0,behavior:"instant"});}
 return <>
  <div className={s.caseGallery} data-source-layout={sourceLayout?"true":undefined} data-sequence={sequence?"true":undefined} data-be-reveal>
   {images.map((im,i)=>{
    const button=<button key={im.name} type="button" className={[s.galleryImageButton,im.kind==="desktop"?s.caseDesktop:s.caseMobile].join(" ")} style={sourceLayout?{"--gallery-ratio":im.width+"/"+im.height,"--gallery-width":Math.min(1040,580*im.width/im.height)+"px"} as React.CSSProperties:undefined} aria-label={"Enlarge "+im.alt} aria-haspopup="dialog" data-be-cursor="zoom-in" onClick={e=>{origin.current=e.currentTarget;setZoomed(false);setSelected(i);}}><Artwork name={im.name} src={im.src} alt={im.alt}/></button>;
    return sequence?<figure key={im.name} className={s.journeyScreen}>{button}<figcaption><span>{String(i+1).padStart(2,"0")} /</span> {im.label??im.alt}</figcaption></figure>:button;
   })}
  </div>
  <dialog ref={dialog} className={s.galleryDialog} aria-label="Project artwork viewer" onClose={()=>{setSelected(null);setZoomed(false);origin.current?.focus();}} onClick={e=>{if(e.target===e.currentTarget)close();}}>
   {item&&<>
    <div className={s.galleryHeader}><strong>{item.alt}</strong><button type="button" aria-label="Close artwork viewer" onClick={close}>×</button></div>
    <div className={s.galleryScroll} ref={scroll}>
     <button type="button" className={s.galleryZoomImage} style={{"--zoom-width":Math.max(1000,item.width*1.35)+"px"} as React.CSSProperties} data-be-cursor={zoomed?"zoom-out":"zoom-in"} data-zoomed={zoomed} aria-label={zoomed?"Zoom out":"Zoom in"} onClick={toggleZoom}>
      <Image src={item.src??"/media/"+item.name} alt={item.alt} width={item.width} height={item.height} unoptimized/>
     </button>
    </div><p className={s.galleryHint}>{zoomed?"Scroll to inspect the enlarged artwork. Click to zoom out.":"Click the artwork to zoom in. Press Escape to close."}</p>
   </>}
  </dialog>
 </>;
}
