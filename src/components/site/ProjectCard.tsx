import Link from "next/link";
import type {FeaturedProject} from "@/content/home";
import {Artwork,Icon} from "./Visuals";
import s from "./site.module.css";

export function ProjectCard({project}:{project:FeaturedProject}){
 return <Link href={"/work/"+project.slug} className={[s.project,s[project.tone]].join(" ")} data-be-reveal aria-label={"Read "+project.title+" case study"}>
  <div className={s.orbits} aria-hidden="true">{Array.from({length:8},(_,i)=><i key={i} style={{width:(10+i*13)+"%"}}/>)}</div>
  <div className={s.devices}>
   <div className={s.desktopDevice}><Artwork name={project.asset+"-desktop.webp"} alt={project.title+" desktop interface"}/></div>
   {project.asset==="agriculnet"&&<div className={s.extraDevice}><Artwork name="agriculnet-extra.webp" alt=""/></div>}
   <div className={s.phoneDevice}><Artwork name={project.asset+"-phone.webp"} alt={project.title+" mobile interface"}/></div>
   <div className={s.secondDevice}><Artwork name={project.asset+"-secondary.webp"} alt=""/></div>
  </div>
  <div className={s.projectGlass}>
   <p className={s.projectCategory}>{project.category}</p><h3>{project.title}</h3><p className={s.projectCopy}>{project.summary}</p>
  </div>
  <span className={s.openProject}><Icon name="arrow-stack"/></span>
 </Link>;
}
