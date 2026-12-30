import type {Metadata} from "next";
import {publicMetadata,noIndex} from "@/server/seo";
import {ContentSchema} from "@/components/site/SeoJsonLd";
import {notFound} from "next/navigation";
import {InteriorPage,PageIntro,NumberedRows} from "@/components/site/InteriorPage";
import {AskEspoir} from "@/components/site/Interactions";
import {Action} from "@/components/site/Visuals";
import {expertiseDetails} from "@/content/interior";
import p from "@/components/site/interior.module.css";
type Params={params:Promise<{slug:string}>};
export function generateStaticParams(){return Object.keys(expertiseDetails).map(slug=>({slug}));}
function getDetails(slug:string){return Object.hasOwn(expertiseDetails,slug)?expertiseDetails[slug as keyof typeof expertiseDetails]:null;}
export async function generateMetadata({params}:Params):Promise<Metadata>{const {slug}=await params;const item=getDetails(slug);return item?publicMetadata("/expertise/"+slug,item.title,item.intro):{title:"Expertise not found",robots:noIndex};}
export default async function ExpertisePage({params}:Params){
 const detail=getDetails((await params).slug);if(!detail)notFound();
 return <InteriorPage><ContentSchema type="Service" title={detail.title} description={detail.intro} path={"/expertise/"+(await params).slug} parent={{name:"Home expertise",path:"/#expertise"}}/><PageIntro eyebrow="EXPERTISE" title={detail.title} intro={detail.intro} back={{href:"/#expertise",label:"How I can help"}}><Action href="/contact" blue>Discuss a project</Action><AskEspoir inline/></PageIntro><NumberedRows steps={detail.steps}/><section className={p.related}><h2 data-be-reveal>Related work</h2><div className={p.actions} data-be-reveal><Action href={"/work/"+detail.related} blue>{detail.relatedLabel}</Action><Action href="/process">See my process</Action></div></section></InteriorPage>;
}
