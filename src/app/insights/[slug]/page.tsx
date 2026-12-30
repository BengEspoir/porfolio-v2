import type {Metadata} from "next";
import {publicMetadata,noIndex} from "@/server/seo";
import {ContentSchema} from "@/components/site/SeoJsonLd";
import {notFound} from "next/navigation";
import {extendedArtworkReady} from "@/content/extended-artwork";
import {InteriorPage,PageIntro} from "@/components/site/InteriorPage";
import {Action,Artwork} from "@/components/site/Visuals";
import {portfolioInsights} from "@/server/preview-insights";
import p from "@/components/site/interior.module.css";
type Params={params:Promise<{slug:string}>};
export const dynamic="force-dynamic";
export async function generateMetadata({params}:Params):Promise<Metadata>{const slug=(await params).slug;const article=(await portfolioInsights()).find(x=>x.slug===slug)?.document;return article?publicMetadata("/insights/"+slug,article.title,article.copy,"article"):{title:"Insight not found",robots:noIndex};}
export default async function InsightPage({params}:Params){
 const slug=(await params).slug,entry=(await portfolioInsights()).find(x=>x.slug===slug),item=entry?.document;if(!item)notFound();
 const art=!entry?.managed&&extendedArtworkReady&&slug==="payment-stalls"?"glass-insight-2":!entry?.managed&&extendedArtworkReady&&slug==="project-cards"?"glass-insight-3":item.asset;
 return <InteriorPage><ContentSchema type="Article" title={item.title} description={item.copy} path={"/insights/"+slug} parent={{name:"Insights",path:"/insights"}} category={item.category}/><PageIntro eyebrow={item.category+" · BENG ESPOIR"} title={item.title} intro={item.copy} back={{href:"/insights",label:"All insights"}}/><article className={p.articleBody}><div className={p.articleArt} data-be-reveal><Artwork name={art+".webp"}/></div>{item.body.map((text,i)=><p key={i} data-be-reveal>{text}</p>)}<div className={p.actions} data-be-reveal><Action href="/insights">All insights</Action></div></article></InteriorPage>;
}
