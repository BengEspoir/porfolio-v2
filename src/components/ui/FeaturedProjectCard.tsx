import Image from "next/image";
import Link from "next/link";
import {SourceIcon} from "./SourceIcon";
import s from "./source-components.module.css";

export type FeaturedProjectCardProps={
 href:string;title:string;category:string;summary:string;theme:"vyroq"|"agriculnet"|"dropam";
 variant?:"featured"|"compact";
 artwork:{desktop:string;phone?:string;secondary?:string;extra?:string};
};
/** Only the individual product screenshots are artwork. The gradients, orbits,
 * device frames, panel, headings, copy, and arrow are real responsive elements.
 */
export function FeaturedProjectCard({href,title,category,summary,theme,artwork,variant="featured"}:FeaturedProjectCardProps){
 return <Link href={href} className={s.featuredCard} data-theme={theme} data-size={variant} data-component="featured-project" data-be-reveal aria-label={"Read "+title+" case study"}>
  <div className={s.projectOrbits} aria-hidden="true">{Array.from({length:8},(_,i)=><i key={i} style={{"--orbit":i} as React.CSSProperties}/>)}</div>
  <div className={s.projectArtwork} data-component="project-artwork">
   <div className={s.projectDesktop}><Image src={artwork.desktop} alt={title+" desktop interface"} fill sizes="(max-width: 600px) 70vw, 56vw" unoptimized/></div>
   {artwork.extra&&<div className={s.projectExtra}><Image src={artwork.extra} alt="" fill sizes="20vw" unoptimized/></div>}
   {artwork.phone&&<div className={s.projectPhone}><Image src={artwork.phone} alt={title+" mobile interface"} fill sizes="(max-width: 600px) 25vw, 15vw" unoptimized/></div>}
   {artwork.secondary&&<div className={s.projectSecondary}><Image src={artwork.secondary} alt="" fill sizes="(max-width: 600px) 25vw, 15vw" unoptimized/></div>}
  </div>
  <div className={s.projectOverlay} data-component="project-glass">
   <p className={s.projectLabel}>{category}</p><h3>{title}</h3><p className={s.projectSummary}>{summary}</p>
  </div>
  <span className={s.projectOpen} data-component="project-arrow"><SourceIcon name="arrow-stack"/></span>
 </Link>;
}
