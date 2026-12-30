import Link from "next/link";
import {Artwork} from "@/components/site/Visuals";
import {SourceIcon} from "./SourceIcon";
import {publicMediaHref} from "@/content/project-drafts";
import {extendedArtworkReady} from "@/content/extended-artwork";
import {dashboardGalleryFor,mobileGalleryFor,type WorkRecord} from "@/content/work";
import d from "./directory.module.css";
export function DirectoryProjectCard({project:p,dashboard=false,mobile=false}:{project:WorkRecord;dashboard?:boolean;mobile?:boolean}){
 const dashboards=dashboard?dashboardGalleryFor(p):[],view=dashboards[0];
 const phones=mobile?mobileGalleryFor(p):[],mobileView=phones.length>0;
 const previews=mobileView?(p.slug==="oneplace"?[phones[1]??phones[0]]:phones.filter(im=>im.group==="ios").length>=3?phones.filter(im=>im.group==="ios").slice(0,3):phones.slice(0,3)):[];
 const media=p.publishedDraft?.media;
 const desktop=media?.desktop?publicMediaHref(p.slug,media.desktop):undefined;
 const phone=media?.mobile?publicMediaHref(p.slug,media.mobile):undefined;
 const ready=Boolean(media?.desktop)||mobileView||Boolean(view)||extendedArtworkReady||Boolean(p.featured)||p.slug==="zoro-bids-dashboard";
 const dashboardView=Boolean(view)||p.slug==="zoro-bids-dashboard";
 return <Link href={"/work/"+p.slug+(view?"?view=dashboard":mobileView?"?view=mobile":"")} className={d.project} data-component="directory-card" data-be-reveal aria-label={"Read "+p.title+" case study"} style={{"--project-accent":p.accent} as React.CSSProperties}>
  <div className={d.artwork} data-dashboard={dashboardView} data-mobile-journey={mobileView} data-has-phone={!mobileView&&!dashboardView&&Boolean(p.phone)} data-landscape-only={!mobileView&&!dashboardView&&p.slug==="shanor-cosmetics"}>
   {ready?mobileView?<div className={d.mobilePreview} data-count={previews.length} aria-label={p.title+" mobile journey"}>{previews.map(im=><div className={d.mobilePreviewScreen} key={im.name}><Artwork name={im.name} src={im.src} alt={im.alt}/></div>)}</div>:dashboardView?<div className={d.dashboardMockup}><Artwork name={view?.name??p.preview} src={view?.src??desktop} alt={p.title+" dashboard design"}/></div>:<><div className={d.mockup}><Artwork name={p.preview} src={desktop} alt={p.title+" design artwork"}/></div>{p.phone&&<div className={d.phone}><Artwork name={p.phone} src={phone} alt=""/></div>}</>:<div className={d.pending}><span>Case study</span><strong>{p.title}</strong><small>Artwork awaiting upload</small></div>}
   <div className={d.glass}><p>{mobileView?"Mobile app design":dashboardView?"Dashboard design":p.category}</p><h3>{p.title}</h3><span>{mobileView?(p.slug==="oneplace"?"Early design and later redesign":"iOS and Android · "+phones.length+" selected screens"):view?dashboards.map(im=>im.label).join(" · "):p.summary}</span></div>
   <span className={d.arrow}><SourceIcon name="arrow-stack"/></span>
  </div><p className={d.role}>{p.role}</p><h3 className={d.title}>{p.title}</h3><p className={d.caption}>{mobileView?"Explore the mobile design journeys":dashboardView?"Explore the original dashboard artwork":p.heading}</p>
 </Link>;
}
