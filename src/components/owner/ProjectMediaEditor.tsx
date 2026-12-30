"use client";
import {useEffect,useRef,useState} from "react";
import {mediaHref,uploadedName,type DraftMedia,type MediaRef,type DraftGalleryImage} from "@/content/project-drafts";
import s from "./projects.module.css";
import {OwnerIcon} from "./OwnerIcon";
type Props={slug:string;revision:number;archived:boolean;media:DraftMedia;onChange:(m:DraftMedia)=>void;disabled:boolean;onUploadState:(busy:boolean)=>void};
const match=(a:MediaRef|null,b:MediaRef)=>a?.source===b.source&&a.name===b.name;
export function ProjectMediaPreview({slug,media}:{slug:string;media:DraftMedia}){
 return <div className={s.mediaGrid}>{([["Desktop cover",media.desktop],["Mobile cover",media.mobile]] as const).map(([label,ref])=>ref&&typeof ref==="object"?<figure key={String(label)} className={s.mediaCard}><img src={mediaHref(slug,ref)} alt={String(label)} loading="lazy"/><figcaption>{String(label)}</figcaption></figure>:null)}{media.gallery.map(g=><figure key={g.source+":"+g.name} className={s.mediaCard}><img src={mediaHref(slug,g)} alt={g.alt} loading="lazy"/><figcaption><strong>{g.label}</strong>{g.caption&&<p>{g.caption}</p>}</figcaption></figure>)}</div>;
}
export function ProjectMediaEditor({slug,revision,archived,media,onChange,disabled,onUploadState}:Props){
 const [library,setLibrary]=useState<MediaRef[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const fileRef=useRef<HTMLInputElement>(null),latest=useRef(media);latest.current=media;
 const canUpload=revision>0&&!archived;
 const endpoint="/api/owner/media?slug="+encodeURIComponent(slug);
 useEffect(()=>{let active=true;setLibrary([]);setError("");if(!canUpload)return;fetch(endpoint,{cache:"no-store"}).then(async r=>{if(!r.ok)throw new Error("Storage unavailable");const d=await r.json();if(active&&Array.isArray(d.files))setLibrary(d.files.filter((x:{name?:unknown})=>uploadedName(x.name)).map((x:{name:string})=>({source:"uploaded",name:x.name})));}).catch(()=>{if(active)setError("Could not load the media library.");});return()=>{active=false};},[endpoint,canUpload]);
 function add(ref:MediaRef,label:string,width?:number,height?:number){
  const m=latest.current;
  if(m.gallery.some(g=>match(g,ref)))return;
  if(m.gallery.length>=80){setError("Gallery limit reached (80 images).");return;}
  onChange({...m,gallery:[...m.gallery,{...ref,label:label.slice(0,180)||"Project image",alt:label.slice(0,250),caption:"",kind:width&&height&&height>width*1.4?"mobile":"desktop",width,height}]});
 }
 async function upload(file:File){
  if(disabled||busy||!canUpload)return;setError("");setNotice("");
  if(!["image/png","image/jpeg","image/webp"].includes(file.type)||file.size>3*1024*1024){setError("Choose a PNG, JPEG or WebP file up to 3 MB.");return;}
  setBusy(true);onUploadState(true);
  try{
   const bitmap=await createImageBitmap(file),width=bitmap.width,height=bitmap.height;bitmap.close();
   if(width>16000||height>16000||width*height>64000000)throw new Error("Image dimensions exceed the limit.");
   const r=await fetch(endpoint,{method:"POST",headers:{"Content-Type":file.type},body:file,cache:"no-store"});const d=await r.json();
   if(!r.ok||!uploadedName(d.name))throw new Error(typeof d.error==="string"?d.error:r.status===401?"Session expired. Sign in again.":"Upload could not be confirmed.");
   const ref:MediaRef={source:"uploaded",name:d.name};setLibrary(old=>[ref,...old]);add(ref,file.name.replace(/\.[^.]+$/,""),width,height);setNotice("Uploaded privately. Save your draft to keep gallery changes.");
  }catch(e){setError(e instanceof Error?e.message:"Upload unavailable.");}finally{setBusy(false);onUploadState(false);if(fileRef.current)fileRef.current.value="";}
 }
 function edit(index:number,patch:Partial<DraftGalleryImage>){onChange({...media,gallery:media.gallery.map((g,i)=>i===index?{...g,...patch}:g)});}
 function move(index:number,by:number){const a=[...media.gallery];[a[index],a[index+by]]=[a[index+by],a[index]];onChange({...media,gallery:a});}
 function remove(index:number){const g=media.gallery[index];onChange({...media,desktop:match(media.desktop,g)?null:media.desktop,mobile:match(media.mobile,g)?null:media.mobile,gallery:media.gallery.filter((_,i)=>i!==index)});}
 return <div className={s.mediaEditor}><h3 className={s.iconHeading}><OwnerIcon name="upload"/>Project media and gallery</h3><p>Upload private artwork, select desktop and mobile covers, and reorder your case-study gallery. Save the draft to persist these choices.</p>
 <div className={s.mediaGrid}>{(["desktop","mobile"] as const).map(key=><div key={key} className={s.mediaCard}><strong>{key==="desktop"?"Desktop cover":"Mobile cover"}</strong>{media[key]?<><img src={mediaHref(slug,media[key]!)} alt={key+" cover"} loading="lazy"/><button type="button" disabled={busy||disabled} onClick={()=>onChange({...media,[key]:null})}><OwnerIcon name="close" size={17}/>Clear cover</button></>:<p>No cover selected. Choose an image below.</p>}</div>)}</div>
 <label>Upload image<input ref={fileRef} type="file" accept="image/png,image/jpeg,image/webp" disabled={disabled||busy||!canUpload} onChange={e=>{const file=e.target.files?.[0];if(file)void upload(file);}}/></label><p className={s.hint}>{canUpload?"PNG, JPEG or WebP · 3 MB each.":"Save a non-archived draft first to enable uploads."}</p>
 {busy&&<p role="status">Uploading image…</p>}{error&&<p className={s.error} role="alert">{error}</p>}{notice&&<p className={s.notice} role="status">{notice}</p>}
 <h3>Gallery ({media.gallery.length})</h3>{media.gallery.map((g,i)=><div className={s.mediaRow} key={g.source+":"+g.name}><img src={mediaHref(slug,g)} alt={g.alt} loading="lazy"/><div className={s.mediaFields}><label>Label<input value={g.label} maxLength={180} disabled={busy||disabled} onChange={e=>edit(i,{label:e.target.value})}/></label><label>Alt text<input value={g.alt} maxLength={250} disabled={busy||disabled} onChange={e=>edit(i,{alt:e.target.value})}/></label><label>Caption<textarea rows={2} value={g.caption} maxLength={1200} disabled={busy||disabled} onChange={e=>edit(i,{caption:e.target.value})}/></label><label>Display type<select value={g.kind} disabled={busy||disabled} onChange={e=>edit(i,{kind:e.target.value as DraftGalleryImage["kind"]})}><option value="desktop">Desktop / wide</option><option value="mobile">Mobile / portrait</option></select></label><div className={s.actions}><button type="button" disabled={disabled||busy||i===0} onClick={()=>move(i,-1)}><OwnerIcon name="up" size={17}/>Up</button><button type="button" disabled={disabled||busy||i===media.gallery.length-1} onClick={()=>move(i,1)}><OwnerIcon name="down" size={17}/>Down</button><button type="button" disabled={disabled||busy} onClick={()=>onChange({...media,desktop:{source:g.source,name:g.name}})}>{match(media.desktop,g)?"Desktop cover ✓":"Set desktop cover"}</button><button type="button" disabled={disabled||busy} onClick={()=>onChange({...media,mobile:{source:g.source,name:g.name}})}>{match(media.mobile,g)?"Mobile cover ✓":"Set mobile cover"}</button><button type="button" className={s.danger} disabled={disabled||busy} onClick={()=>remove(i)}><OwnerIcon name="delete" size={17}/>Remove from gallery</button></div></div></div>)}
 {media.gallery.length===0&&<p>No gallery images selected.</p>}
 {library.filter(ref=>!media.gallery.some(g=>match(g,ref))).length>0&&<><h3>Previously uploaded images</h3><p>Removed or unsaved uploads remain private and can be added again.</p><div className={s.mediaGrid}>{library.filter(ref=>!media.gallery.some(g=>match(g,ref))).map(ref=><div className={s.mediaCard} key={ref.name}><img src={mediaHref(slug,ref)} alt="Uploaded image" loading="lazy"/><button type="button" disabled={disabled||busy} onClick={()=>add(ref,"Project image")}><OwnerIcon name="add" size={17}/>Add to gallery</button></div>)}</div></>}
 </div>;
}
