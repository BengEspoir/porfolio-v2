"use client";
import {useState} from "react";
import Link from "next/link";
import {templates,templateCategories,searchTemplates,categoryLabel,type TemplateCategory,type TemplateDefinition} from "@/content/templates";
import {TemplateRenderer,TemplateThumbnail} from "./TemplateRenderer";
import s from "./templates.module.css";
export function TemplateCatalogue(){
 const [query,setQuery]=useState(""),[category,setCategory]=useState<TemplateCategory|"all">("all");
 const list=searchTemplates(query,category);
 return <>
  <div className={s.filterbar}>
   <label className={s.search}>Search templates<input type="search" placeholder="Try designer, coach or agency" maxLength={120} value={query} onChange={e=>setQuery(e.target.value)}/></label>
   <div className={s.filters} role="group" aria-label="Template categories"><button type="button" aria-pressed={category==="all"} onClick={()=>setCategory("all")}>All templates</button>{templateCategories.map(c=><button type="button" key={c.id} aria-pressed={category===c.id} onClick={()=>setCategory(c.id)}>{c.label}</button>)}</div>
  </div>
  <p className={s.resultCount} aria-live="polite">{list.length} of {templates.length} templates</p>
  {list.length?<section className={s.catalogue} aria-label="Available templates">{list.map(t=><article className={s.catalogueCard} key={t.slug}><Link href={"/templates/"+t.slug} className={s.thumbnailLink} aria-label={"Explore "+t.title}><TemplateThumbnail template={t}/></Link><div className={s.cardInfo}><span className={s.category}>{categoryLabel(t.category)}</span><h2>{t.title}</h2><p>{t.description}</p><div className={s.tags}>{t.tags.slice(0,3).map(tag=><span key={tag}>{tag}</span>)}</div><div className={s.cardActions}><Link href={"/templates/"+t.slug}>Details</Link><Link href={"/templates/"+t.slug+"/preview"} className={s.blue}>Live preview <span aria-hidden="true">↗</span></Link></div></div></article>)}</section>:<div className={s.empty}><h2>No matching templates</h2><p>Try another search or category.</p><button type="button" onClick={()=>{setQuery("");setCategory("all");}}>Reset filters</button></div>}
 </>;
}
export function TemplatePreview({template}:{template:TemplateDefinition}){
 const [device,setDevice]=useState<"desktop"|"mobile">("desktop");
 return <><div className={s.previewToolbar}><div><strong>Responsive preview</strong><p>Sample copy and original artwork. No website is published.</p></div><div className={s.deviceToggle} role="group" aria-label="Preview device"><button aria-pressed={device==="desktop"} onClick={()=>setDevice("desktop")}>Desktop</button><button aria-pressed={device==="mobile"} onClick={()=>setDevice("mobile")}>Mobile</button></div></div><div className={s.stage}><div className={s.previewFrame} data-device={device} data-testid="template-preview"><div className={s.browserBar} aria-hidden="true"><i/><i/><i/><span>{template.slug}.sample</span></div><TemplateRenderer template={template}/></div></div></>;
}
