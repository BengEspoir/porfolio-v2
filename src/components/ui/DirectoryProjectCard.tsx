import Link from "next/link";
import {Artwork} from "@/components/site/Visuals";
import {SourceIcon} from "./SourceIcon";
import {extendedArtworkReady} from "@/content/extended-artwork";
import {dashboardGalleryFor,type WorkRecord} from "@/content/work";
import d from "./directory.module.css";
export function DirectoryProjectCard({project:p,dashboard=false}:{project:WorkRecord;dashboard?:boolean}){
 const dashboards=dashboard?dashboardGalleryFor(p):[],view=dashboards[0];
 const ready=Boolean(view)||extendedArtworkReady||Boolean(p.featured)||p.slug==="zoro-bids-dashboard";
 const dashboardView=Boolean(view)||p.slug==="zoro-bids-dashboard";
 return <Link href={"/work/"+p.slug+(view?"?view=dashboard":"")} className={d.project} data-component="directory-card" data-be-reveal aria-label={"Read "+p.title+" case study"} style={{"--project-accent":p.accent} as React.CSSProperties}>
  <div className={d.artwork} data-dashboard={dashboardView} data-has-phone={!dashboardView&&Boolean(p.phone)} data-landscape-only={!dashboardView&&p.slug==="shanor-cosmetics"}>
   {ready?dashboardView?<div className={d.dashboardMockup}><Artwork name={view?.name??p.preview} alt={p.title+" dashboard design"}/></div>:<><div className={d.mockup}><Artwork name={p.preview} alt={p.title+" design artwork"}/></div>{p.phone&&<div className={d.phone}><Artwork name={p.phone} alt=""/></div>}</>:<div className={d.pending}><span>Case study</span><strong>{p.title}</strong><small>Artwork awaiting upload</small></div>}
   <div className={d.glass}><p>{dashboardView?"Dashboard design":p.category}</p><h3>{p.title}</h3><span>{view?dashboards.map(im=>im.label).join(" · "):p.summary}</span></div>
   <span className={d.arrow}><SourceIcon name="arrow-stack"/></span>
  </div><p className={d.role}>{p.role}</p><h3 className={d.title}>{p.title}</h3><p className={d.caption}>{dashboardView?"Explore the original dashboard artwork":p.heading}</p>
 </Link>;
}
