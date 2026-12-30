import {notFound} from "next/navigation";
import type {Metadata} from "next";
import {publicMetadata,noIndex} from "@/server/seo";
import {ContentSchema} from "@/components/site/SeoJsonLd";
import Image from "next/image";
import {galleryFor,dashboardGalleryFor,mobileGalleryFor,projectContextLabels} from "@/content/work";
import {caseStories} from "@/content/case-stories";
import {isReadingRoomSlug} from "@/content/reading-rooms";
import {Navigation} from "@/components/site/Navigation";
import {Footer} from "@/components/site/HomeSections";
import {SiteMotion} from "@/components/site/Interactions";
import {Action} from "@/components/site/Visuals";
import {ProjectGallery} from "@/components/ui/ProjectGallery";
import {DropamWalkthrough} from "@/components/ui/DropamWalkthrough";
import {CaseEvidence,EvidenceBoundary} from "@/components/ui/CaseEvidence";
import s from "@/components/site/site.module.css";
import {portfolioWork} from "@/server/preview-publications";
export const dynamic="force-dynamic";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const p=(await portfolioWork()).find(x=>x.slug===slug);return p?publicMetadata("/work/"+slug,p.title+" — Case study",p.summary+" "+p.category+". "+p.role+"."):{title:"Project not found",robots:noIndex};}
export default async function CaseStudy({params,searchParams}:{params:Promise<{slug:string}>;searchParams:Promise<{view?:string|string[]}>}){
 const {slug}=await params;const p=(await portfolioWork()).find(x=>x.slug===slug);if(!p)notFound();
 const {view}=await searchParams;const dashboardImages=dashboardGalleryFor(p);const dashboardMode=view==="dashboard"&&dashboardImages.length>0;const mobileImages=mobileGalleryFor(p);const mobileMode=view==="mobile"&&mobileImages.length>0;
 const story=caseStories[slug];
 const liveWebsite=!p.publishedDraft&&p.casePresentation==="live-website"&&Boolean(p.website);
 const storefront=liveWebsite?galleryFor(p)[0]:undefined;
 return <div className={s.site}><ContentSchema type="CreativeWork" title={p.title} description={p.publishedDraft?p.intro:story?.intro??p.intro} path={"/work/"+slug} parent={{name:"Selected work",path:"/work"}} category={p.category}/><Navigation/><main className={[s.container,s.casePage].join(" ")}>
  <Action href="/work">View all projects</Action>
  <header className={s.caseIntro}><p className={s.kicker} data-be-reveal>{p.title.toUpperCase()} · {projectContextLabels[p.context].toUpperCase()} · {p.role.toUpperCase()}</p><h1 data-be-reveal>{p.heading}</h1><p data-be-reveal>{p.publishedDraft?p.intro:story?.intro??p.intro}</p></header>
  {story&&<CaseEvidence story={story}/>}
  {p.website&&!liveWebsite&&<div className={s.caseActions} data-be-reveal style={{marginBottom:24}}><Action href={p.website} blue>Visit live website</Action></div>}
  {dashboardMode&&<div className={s.caseActions} style={{marginBottom:20}}><Action href="/work?category=dashboards">All dashboards</Action><Action href={"/work/"+slug}>Full case gallery</Action></div>}
  {mobileMode&&<div className={s.caseActions} style={{marginBottom:20}}><Action href="/work?category=mobile-apps">All mobile apps</Action><Action href={"/work/"+slug}>Full case gallery</Action></div>}
  {liveWebsite?(storefront&&<figure className={s.caseStorefront} data-component="storefront-preview" data-be-reveal>
   <Image src={storefront.src??"/media/"+storefront.name} alt={p.title+" - original storefront preview"} width={storefront.width} height={storefront.height} sizes="(max-width: 600px) 90vw, 1100px" unoptimized/>
   <figcaption>Original storefront preview</figcaption>
  </figure>):<ProjectGallery key={String(view)} images={dashboardMode?dashboardImages:mobileMode?mobileImages:galleryFor(p)} project={p.slug} managed={Boolean(p.publishedDraft)}/>}
  {slug==="dropam"&&<DropamWalkthrough/>}
  <div className={s.caseBody}>{(p.publishedDraft?p.sections:story?.sections??p.sections).map(item=><section key={item.title}><h2 data-be-reveal>{item.title}</h2><p data-be-reveal>{item.copy}</p></section>)}{story&&<EvidenceBoundary>{story.limit}</EvidenceBoundary>}</div>
  <div className={s.caseActions} data-component="case-closing-actions">{liveWebsite&&p.website?<Action href={p.website} blue>View live website</Action>:null}<Action href="/work">View all projects</Action>{!liveWebsite&&<Action href="/process">See my process</Action>}{isReadingRoomSlug(slug)&&<Action href={"/reading-room/"+slug} blue>Request private project access</Action>}</div>
 </main><Footer/><SiteMotion/></div>;
}
