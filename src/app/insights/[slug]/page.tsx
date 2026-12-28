import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {extendedArtworkReady} from "@/content/extended-artwork";
import {InteriorPage,PageIntro} from "@/components/site/InteriorPage";
import {Action,Artwork} from "@/components/site/Visuals";
import {portfolioInsights} from "@/server/preview-insights";
import p from "@/components/site/interior.module.css";
type Params={params:Promise<{slug:string}>};
export const dynamic="force-dynamic";
export async function generateMetadata({params}:Params):Promise<Metadata>{const slug=(await params).slug;const article=(await portfolioInsights()).find(x=>x.slug===slug)?.document;return {title:article?.title??"Insights",description:article?.copy};}
export default async function InsightPage({params}:Params){
 const slug=(await params).slug,item=(await portfolioInsights()).find(x=>x.slug===slug)?.document;if(!item)notFound();
 const art=process.env.VERCEL_ENV!=="preview"&&extendedArtworkReady&&slug==="payment-stalls"?"glass-insight-2":process.env.VERCEL_ENV!=="preview"&&extendedArtworkReady&&slug==="project-cards"?"glass-insight-3":item.asset;
 return <InteriorPage><PageIntro eyebrow={item.category+" · BENG ESPOIR"} title={item.title} intro={item.copy} back={{href:"/insights",label:"All insights"}}/><article className={p.articleBody}><div className={p.articleArt} data-be-reveal><Artwork name={art+".webp"}/></div>{item.body.map((text,i)=><p key={i} data-be-reveal>{text}</p>)}<div className={p.actions} data-be-reveal><Action href="/insights">All insights</Action></div></article></InteriorPage>;
}
