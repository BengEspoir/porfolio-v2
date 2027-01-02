"use client";
import {useState,type CSSProperties} from "react";
import Link from "next/link";
import {layoutIds,pages,templateRoute,templatePageLabel,type LayoutId,type TemplatePage,type TemplateSpec} from "@/content/template-lab";
import {AskEspoir} from "@/components/site/Interactions";
import s from "./template-lab.module.css";
type Draft={name:string;heading:string;lead:string;accent:string;layout:LayoutId};
function initial(t:TemplateSpec):Draft{return {name:t.name,heading:t.heading,lead:t.lead,accent:t.accent,layout:t.layout};}
const label:Record<LayoutId,string>={split:"Split image",reverse:"Reverse split",banner:"Full-width image",editorial:"Editorial",overlay:"Image overlay",bento:"Bento"};
const color=(hex:string)=>{const n=hex.slice(1).match(/.{2}/g)?.map(x=>{const v=parseInt(x,16)/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;})??[0,0,0];return .2126*n[0]+.7152*n[1]+.0722*n[2]>.179?"#111111":"#ffffff";};
export function TemplateLab({template:t,active}:{template:TemplateSpec;active:TemplatePage}){
 const [draft,setDraft]=useState(()=>initial(t));const [page,setPage]=useState<TemplatePage>(active);
 const [device,setDevice]=useState("1440");const [item,setItem]=useState(0);const [menu,setMenu]=useState(false);
 const go=(p:TemplatePage)=>{setPage(p);setMenu(false);};
 const change=<K extends keyof Draft>(k:K,v:Draft[K])=>setDraft(d=>({...d,[k]:v}));
 const styles={"--sample-bg":t.bg,"--sample-ink":t.ink,"--sample-accent":draft.accent,"--sample-on-accent":color(draft.accent),"--sample-font":t.serif?"Georgia, serif":"Arial, sans-serif","--device-width":device+"px"} as CSSProperties;
 const button=(p:TemplatePage,text:string)=> <button type="button" className={s.cta} onClick={()=>go(p)}>{text}</button>;
 const photo=<div className={s.photo} role="img" aria-label="Cropped artwork from original design reference" style={{backgroundImage:"url("+t.art+")"}}/>;
 const hero=<div className={s.hero} data-layout={draft.layout}>
   <div className={s.heroCopy}><span>{t.role}</span><h2>{draft.heading}</h2><p>{draft.lead}</p>{button("offerings",t.cta)}</div>{photo}
   {draft.layout==="bento"&&<div className={s.bentoTile}>{t.list}<strong>{t.items[0][0]}</strong></div>}
 </div>;
 return <div className={s.lab}>
  <header className={s.top}><Link href="/template-lab">All layout studies</Link><div><strong>{t.name}</strong><small>{t.id} · Source-based adaptation</small></div><AskEspoir inline/></header>
  <aside className={s.controls} aria-label="Customize preview"><label>Name<input maxLength={60} value={draft.name} onChange={e=>change("name",e.target.value)}/></label><label>Headline<textarea maxLength={120} rows={2} value={draft.heading} onChange={e=>change("heading",e.target.value)}/></label><label>Introduction<textarea maxLength={240} rows={2} value={draft.lead} onChange={e=>change("lead",e.target.value)}/></label><label>Accent<input type="color" value={draft.accent} onChange={e=>change("accent",e.target.value)}/></label><label>Hero layout<select value={draft.layout} onChange={e=>change("layout",e.target.value as LayoutId)}>{layoutIds.map(id=><option key={id} value={id}>{label[id]}</option>)}</select></label><label>Preview width<select value={device} onChange={e=>setDevice(e.target.value)}>{["1440","834","390","320"].map(w=><option key={w} value={w}>{w}px</option>)}</select></label><button type="button" onClick={()=>{setDraft(initial(t));setDevice("1440");setItem(0);go(active)}}>Reset preview</button></aside>
  <div className={s.stage}><article className={s.sample} style={styles} data-device={device}>
   <header className={s.sampleNav}><button type="button" onClick={()=>go("home")} className={s.brand}>{draft.name||"Sample name"}</button><button type="button" className={s.menu} onClick={()=>setMenu(v=>!v)} aria-expanded={menu} aria-controls="sample-navigation">Menu</button><nav id="sample-navigation" aria-label="Template pages" data-open={menu}>{pages.filter(p=>p!=="detail").map(p=><button type="button" key={p} onClick={()=>go(p)} aria-current={page===p?"page":undefined}>{templatePageLabel(p,t)}</button>)}</nav></header>
   <div className={s.content} data-page={page}>
   {page==="home"?<>{hero}<section className={s.section}><h2>{t.list}</h2><div className={s.cards}>{t.items.map(([title,description],i)=><button type="button" key={title} onClick={()=>{setItem(i);go("detail")}}><strong>{title}</strong><span>{description}</span><span aria-hidden="true">→</span></button>)}</div></section><section className={s.section}><h2>{t.study}</h2><p>{t.problem}</p>{button("detail","Explore example")}</section></>:
   page==="about"?<section className={s.section}><h2>About {draft.name}</h2><p>{t.description}</p>{photo}{button("offerings","Explore "+t.list.toLowerCase())}</section>:
   page==="offerings"?<section className={s.section}><h2>{t.list}</h2><div className={s.cards}>{t.items.map(([title,description],i)=><button type="button" key={title} onClick={()=>{setItem(i);go("detail")}}><strong>{title}</strong><span>{description}</span><span aria-hidden="true">→</span></button>)}</div></section>:
   page==="detail"?<section className={s.section}><span>{t.items[item][0]} · Example</span><h2>{t.study}</h2><p>{t.problem}</p><p>{t.note}</p>{button("contact","Discuss this")}</section>:
   <section className={s.section}><h2>Contact {draft.name}</h2><p>This is a simulated contact page. No personal details are sent or collected.</p><button type="button" className={s.cta} onClick={()=>go("home")}>Return to homepage</button></section>}
   </div><footer className={s.sampleFooter}><strong>{draft.name}</strong><span>Illustrative concept — not a live business</span></footer>
  </article></div>
  <p className={s.disclosure}>Review only · Original source: {t.source}, {t.id}. Artwork is a reduced crop of the original reference. The component adaptation uses available fonts, not the original Figma source. Navigation changes the rendered preview page; direct review links are available below.</p>
  <nav className={s.direct} aria-label="Direct preview links">{pages.map(p=><Link key={p} href={templateRoute(t.id,p)}>{templatePageLabel(p,t)}</Link>)}</nav>
 </div>
}
