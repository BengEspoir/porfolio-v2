import Link from "next/link";
import {Artwork} from "@/components/site/Visuals";
import {SourceIcon} from "./SourceIcon";
import {extendedArtworkReady} from "@/content/extended-artwork";
import type {WorkRecord} from "@/content/work";
import d from "./directory.module.css";
export function DirectoryProjectCard({project:p}:{project:WorkRecord}){
 const ready=extendedArtworkReady||Boolean(p.featured);
 return <Link href={"/work/"+p.slug} className={d.project} data-component="directory-card" data-be-reveal aria-label={"Read "+p.title+" case study"} style={{"--project-accent":p.accent} as React.CSSProperties}>
  <div className={d.artwork} data-has-phone={Boolean(p.phone)} data-landscape-only={p.slug==="shanor-cosmetics"}>
   {ready?<><div className={d.mockup}><Artwork name={p.preview} alt={p.title+" design artwork"}/></div>{p.phone&&<div className={d.phone}><Artwork name={p.phone} alt=""/></div>}</>:<div className={d.pending}><span>Case study</span><strong>{p.title}</strong><small>Artwork awaiting upload</small></div>}
   <div className={d.glass}><p>{p.category}</p><h3>{p.title}</h3><span>{p.summary}</span></div>
   <span className={d.arrow}><SourceIcon name="arrow-stack"/></span>
  </div><p className={d.role}>{p.role}</p><h3 className={d.title}>{p.title}</h3><p className={d.caption}>{p.heading}</p>
 </Link>;
}
