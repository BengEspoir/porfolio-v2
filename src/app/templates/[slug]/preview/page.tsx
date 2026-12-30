import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {templates,findTemplate} from "@/content/templates";
import {StudioShell,StudioIntro} from "@/components/templates/StudioShell";
import {TemplatePreview} from "@/components/templates/TemplateStudio";
import {noIndex} from "@/server/seo";
import s from "@/components/templates/templates.module.css";
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return templates.map(t=>({slug:t.slug}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const t=findTemplate((await params).slug);return {title:t?t.title+" preview":"Template preview",robots:noIndex};
}
export default async function PreviewPage({params}:Props){
 const t=findTemplate((await params).slug);if(!t)notFound();
 return <StudioShell back="/templates"><StudioIntro kicker="TEMPLATE STUDIO / LIVE PREVIEW" title={t.title} description={t.description}/><TemplatePreview template={t}/><p className={s.note}>This is a responsive sample, not a deployed client website.</p><Link className={s.secondary} href={"/templates/"+t.slug}>← Template details</Link></StudioShell>;
}
