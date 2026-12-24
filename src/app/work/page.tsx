import type {Metadata} from "next";
import Link from "next/link";
import {InteriorPage,PageIntro} from "@/components/site/InteriorPage";
import {ProjectCard} from "@/components/site/ProjectCard";
import {DirectoryProjectCard} from "@/components/ui/DirectoryProjectCard";
import {Action} from "@/components/site/Visuals";
import {SourceIcon} from "@/components/ui/SourceIcon";
import {workCatalog,directoryOrder,type WorkCategory} from "@/content/work";
import d from "@/components/ui/directory.module.css";
export const metadata:Metadata={title:"Work — Beng Espoir"};
const tabs=[["all","All projects"],["mobile-apps","Mobile apps"],["saas","SaaS"],["dashboards","Dashboards"],["web","Web"]] as const;
export default async function WorkPage({searchParams}:{searchParams:Promise<{category?:string|string[]}>}){
 const query=(await searchParams).category;
 const category:WorkCategory=query==="templates"?"templates":tabs.some(([key])=>key===query)?query as WorkCategory:"all";
 const records=directoryOrder.map(slug=>workCatalog.find(p=>p.slug===slug)!).filter(p=>category==="all"||p.filters.includes(category));
 const featured=records.filter(p=>p.featured&&(p.slug==="agriculnet"||p.slug==="dropam")&&category!=="dashboards");
 const more=records.filter(p=>!featured.includes(p));
 return <InteriorPage key={category}><PageIntro eyebrow="PORTFOLIO" title="Selected work" intro="I’ve grouped my independent projects, team contributions and academic work by what I took responsibility for."/>
  <nav aria-label="Project categories" className={d.filters}>
   <div className={d.filterGroup}>{tabs.map(([key,label])=><Link key={key} href={key==="all"?"/work":"/work?category="+key} aria-current={category===key?"page":undefined} scroll={false}>{label}</Link>)}</div>
   <div className={d.filterGroup}><Link href="/insights">Insights <SourceIcon name="arrow-stack"/></Link><Link href="/work?category=templates" aria-current={category==="templates"?"page":undefined} scroll={false}>Templates <small>Coming soon</small></Link></div>
  </nav>
  {category==="templates"?<section className={d.coming}><h2 data-be-reveal>Coming soon</h2><p data-be-reveal>I’m working on portfolio layouts for professionals who want to show how they work, share their results and make it easy to get in touch.</p><div className={d.templates} aria-hidden="true" data-be-reveal>{[0,1,2].map(i=><div className={d.template} data-template={i} key={i}><i/><i/><i/><div className={d.templateVisual}><b/>{i!==0&&<><b/><b/></>}</div></div>)}</div><Action href="/work" blue>Explore work</Action></section>:<>
   {featured.length>0&&<section className={d.grid} aria-label="Featured projects">{featured.map(p=><ProjectCard key={p.slug} project={p.featured!} variant="compact"/>)}</section>}
   {more.length>0&&<section className={featured.length?d.more:undefined} aria-label="More projects">{featured.length>0&&<h2 data-be-reveal>More projects</h2>}<div className={d.grid}>{more.map(p=><DirectoryProjectCard key={p.slug} project={p}/>)}</div></section>}
  </>}
 </InteriorPage>;
}
