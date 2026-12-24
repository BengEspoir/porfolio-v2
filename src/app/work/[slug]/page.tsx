import {notFound} from "next/navigation";
import type {Metadata} from "next";
import {projects} from "@/content/home";
import {Navigation} from "@/components/site/Navigation";
import {Footer} from "@/components/site/HomeSections";
import {SiteMotion} from "@/components/site/Interactions";
import {Action} from "@/components/site/Visuals";
import {CaseStudyGallery} from "@/components/ui/CaseStudyGallery";
import s from "@/components/site/site.module.css";

export function generateStaticParams(){return projects.map(p=>({slug:p.slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{const {slug}=await params;const p=projects.find(x=>x.slug===slug);return p?{title:p.title+" — Beng Espoir",description:p.summary,robots:{index:false,follow:false}}:{title:"Project not found"};}
export default async function CaseStudy({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const p=projects.find(x=>x.slug===slug);if(!p)notFound();
 return <div className={s.site}><Navigation/><main className={[s.container,s.casePage].join(" ")}><Action href="/work">View all projects</Action><header className={s.caseIntro}><p className={s.kicker} data-be-reveal>{p.title.toUpperCase()} · {p.role.toUpperCase()}</p><h1 data-be-reveal>{p.heading}</h1><p data-be-reveal>{p.intro}</p></header><CaseStudyGallery images={[{name:p.asset+"-desktop.webp",alt:p.title+" desktop design",width:p.asset==="vyroq"?737:1200,height:p.asset==="vyroq"?737:1200,kind:"desktop"},{name:p.asset+"-phone.webp",alt:p.title+" mobile design",width:p.asset==="agriculnet"?302:500,height:p.asset==="agriculnet"?676:1083,kind:"mobile"}]}/><div className={s.caseBody}>{p.sections.map(item=><section key={item.title}><h2 data-be-reveal>{item.title}</h2><p data-be-reveal>{item.copy}</p></section>)}</div><Action href="/work">View all projects</Action></main><Footer/><SiteMotion/></div>;
}
