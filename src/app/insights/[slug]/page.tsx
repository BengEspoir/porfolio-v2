import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {extendedArtworkReady} from "@/content/extended-artwork";
import {InteriorPage,PageIntro} from "@/components/site/InteriorPage";
import {Action,Artwork} from "@/components/site/Visuals";
import {insights} from "@/content/home";
import {insightBodies} from "@/content/interior";
import p from "@/components/site/interior.module.css";
type Params={params:Promise<{slug:string}>};
export function generateStaticParams(){return insights.map(item=>({slug:item.slug}));}
export async function generateMetadata({params}:Params):Promise<Metadata>{const slug=(await params).slug;const article=insights.find(x=>x.slug===slug);return {title:article?article.title+" — Beng Espoir":"Insights — Beng Espoir",description:article?.copy};}
export default async function InsightPage({params}:Params){
 const slug=(await params).slug,item=insights.find(x=>x.slug===slug),body=insightBodies[slug];if(!item||!body)notFound();
 return <InteriorPage><PageIntro eyebrow={item.category+" · BENG ESPOIR"} title={item.title} intro={item.copy} back={{href:"/insights",label:"All insights"}}/><article className={p.articleBody}><div className={p.articleArt} data-be-reveal><Artwork name={(extendedArtworkReady&&item.slug==="payment-stalls"?"glass-insight-2":extendedArtworkReady&&item.slug==="project-cards"?"glass-insight-3":item.asset)+".webp"}/></div>{body.map(text=><p key={text} data-be-reveal>{text}</p>)}<div className={p.actions} data-be-reveal><Action href="/insights">All insights</Action></div></article></InteriorPage>;
}
