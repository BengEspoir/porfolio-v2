import {notFound} from "next/navigation";
import type {Metadata} from "next";
import {workCatalog,galleryFor,dashboardGalleryFor,mobileGalleryFor,projectContextLabels} from "@/content/work";
import {caseStories} from "@/content/case-stories";
import {Navigation} from "@/components/site/Navigation";
import {Footer} from "@/components/site/HomeSections";
import {SiteMotion} from "@/components/site/Interactions";
import {Action} from "@/components/site/Visuals";
import {ProjectGallery} from "@/components/ui/ProjectGallery";
import {DropamWalkthrough} from "@/components/ui/DropamWalkthrough";
import {CaseEvidence,EvidenceBoundary} from "@/components/ui/CaseEvidence";
import s from "@/components/site/site.module.css";
export function generateStaticParams(){return workCatalog.map(p=>({slug:p.slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const p=workCatalog.find(x=>x.slug===slug);return p?{title:p.title+" — Beng Espoir",description:p.summary,robots:{index:false,follow:false}}:{title:"Project not found"};}
export default async function CaseStudy({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{view?:string|string[]}>}){
 const {slug}=await params;const p=workCatalog.find(x=>x.slug===slug);if(!p)notFound();
 const {view}=await searchParams;const dashboardImages=dashboardGalleryFor(p);const dashboardMode=view==="dashboard"&&dashboardImages.length>0;const mobileImages=mobileGalleryFor(p);const mobileMode=view==="mobile"&&mobileImages.length>0;
 const story=caseStories[slug];
 return <div className={s.site}><Navigation/><main className={[s.container,s.casePage].join(" ")}>
  <Action href="/work">View all projects</Action>
  <header className={s.caseIntro}><p className={s.kicker} data-be-reveal>{p.title.toUpperCase()} · {projectContextLabels[p.context].toUpperCase()} · {p.role.toUpperCase()}</p><h1 data-be-reveal>{p.heading}</h1><p data-be-reveal>{story?.intro??p.intro}</p></header>
  {story&&<CaseEvidence story={story}/>}
  {p.website&&<div className={s.caseActions} data-be-reveal style={{marginBottom:24}}><Action href={p.website} blue>Visit live website</Action></div>}
  {dashboardMode&&<div className={s.caseActions} style={{marginBottom:20}}><Action href="/work?category=dashboards">All dashboards</Action><Action href={"/work/"+slug}>Full case gallery</Action></div>}
  {mobileMode&&<div className={s.caseActions} style={{marginBottom:20}}><Action href="/work?category=mobile-apps">All mobile apps</Action><Action href={"/work/"+slug}>Full case gallery</Action></div>}
  <ProjectGallery key={String(view)} images={dashboardMode?dashboardImages:mobileMode?mobileImages:galleryFor(p)} project={p.slug}/>{slug==="dropam"&&<DropamWalkthrough/>}
  <div className={s.caseBody}>{(story?.sections??p.sections).map(item=><section key={item.title}><h2 data-be-reveal>{item.title}</h2><p data-be-reveal>{item.copy}</p></section>)}{story&&<EvidenceBoundary>{story.limit}</EvidenceBoundary>}</div>
  <div className={s.caseActions}><Action href="/work">View all projects</Action><Action href="/process">See my process</Action></div>
 </main><Footer/><SiteMotion/></div>;
}
