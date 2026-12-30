import type {Metadata} from "next";
import {publicMetadata} from "@/server/seo";
import Link from "next/link";
import {InteriorPage,PageIntro} from "@/components/site/InteriorPage";
import {PublishedProjectCard} from "@/components/site/PublishedProjectCard";
import {portfolioWork,orderedDirectory} from "@/server/preview-publications";
import {DirectoryProjectCard} from "@/components/ui/DirectoryProjectCard";
import {Action} from "@/components/site/Visuals";
import {SourceIcon} from "@/components/ui/SourceIcon";
import {type WorkCategory,type WorkContext} from "@/content/work";
import d from "@/components/ui/directory.module.css";
export const metadata:Metadata=publicMetadata("/work","Selected work","Explore Beng Espoir’s product design and software engineering portfolio, including professional projects, mobile apps, SaaS dashboards and independent case studies.");
const tabs=[["all","All projects"],["mobile-apps","Mobile apps"],["saas","SaaS"],["dashboards","Dashboards"],["web","Web"]] as const;
const contexts=[["all","All contexts"],["professional","Professional"],["academic","Academic"],["independent","Independent"]] as const;
function hrefFor(category:WorkCategory,context:WorkContext){const query=new URLSearchParams();if(category!=="all")query.set("category",category);if(category!=="templates"&&context!=="all")query.set("context",context);const s=query.toString();return "/work"+(s?"?"+s:"");}
export default async function WorkPage({searchParams}:{searchParams:Promise<{category?:string|string[];context?:string|string[]}>}){
 const params=await searchParams,query=params.category;
 const category:WorkCategory=query==="templates"?"templates":tabs.some(([key])=>key===query)?query as WorkCategory:"all";
 const context:WorkContext=category!=="templates"&&contexts.some(([key])=>key===params.context)?params.context as WorkContext:"all";
 const records=orderedDirectory(await portfolioWork()).filter(p=>(category==="all"||p.filters.includes(category))&&(context==="all"||p.context===context));
 const featured=records.filter(p=>(p.publishedDraft?p.publishedDraft.featured:p.featured&&(p.slug==="agriculnet"||p.slug==="dropam"))&&category!=="dashboards"&&category!=="mobile-apps");
 const more=records.filter(p=>!featured.includes(p));
 return <InteriorPage key={category+":"+context}><PageIntro eyebrow="PORTFOLIO" title="Selected work" intro="Academic work, independent explorations and professional contributions. Explore what I took responsibility for in each project."/>
  {category!=="templates"&&<nav className={d.contextFilters} aria-label="Project context"><p>Project context</p><div className={d.filterGroup}>{contexts.map(([key,label])=><Link key={key} href={hrefFor(category,key)} aria-current={context===key?"page":undefined} scroll={false}>{label}</Link>)}</div></nav>}
  <nav aria-label="Project categories" className={d.filters}>
   <div className={d.filterGroup}>{tabs.map(([key,label])=><Link key={key} href={hrefFor(key,context)} aria-current={category===key?"page":undefined} scroll={false}>{label}</Link>)}</div>
   <div className={d.filterGroup}><Link href="/insights">Insights <SourceIcon name="arrow-stack"/></Link><Link href="/work?category=templates" aria-current={category==="templates"?"page":undefined} scroll={false}>Templates <small>Coming soon</small></Link></div>
  </nav>
  {category==="templates"?<section className={d.coming}><h2 data-be-reveal>Coming soon</h2><p data-be-reveal>I’m working on portfolio layouts for professionals who want to show how they work, share their results and make it easy to get in touch.</p><div className={d.templates} aria-hidden="true" data-be-reveal>{[0,1,2].map(i=><div className={d.template} data-template={i} key={i}><i/><i/><i/><div className={d.templateVisual}><b/>{i!==0&&<><b/><b/></>}</div></div>)}</div><Action href="/work" blue>Explore work</Action></section>:<>
   {records.length===0&&<section className={d.emptyProjects}><h2>No matching projects</h2><p>Try another project type or explore the complete portfolio.</p><Action href={hrefFor("all","all")} blue>View all projects</Action></section>}
   {featured.length>0&&<section className={d.grid} aria-label="Featured projects">{featured.map(p=><PublishedProjectCard key={p.slug} project={p} variant="compact"/>)}</section>}
   {more.length>0&&<section className={featured.length?d.more:undefined} aria-label="More projects">{featured.length>0&&<h2 data-be-reveal>More projects</h2>}<div className={d.grid}>{more.map(p=><DirectoryProjectCard key={p.slug} project={p} dashboard={category==="dashboards"} mobile={category==="mobile-apps"}/>)}</div></section>}
  </>}
 </InteriorPage>;
}
