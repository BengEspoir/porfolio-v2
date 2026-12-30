import type {Metadata} from "next";
import Link from "next/link";
import {notFound} from "next/navigation";
import {templates,findTemplate,categoryLabel} from "@/content/templates";
import {StudioShell,StudioIntro} from "@/components/templates/StudioShell";
import {TemplateThumbnail} from "@/components/templates/TemplateRenderer";
import {noIndex} from "@/server/seo";
import s from "@/components/templates/templates.module.css";
type Props={params:Promise<{slug:string}>};
export function generateStaticParams(){return templates.map(t=>({slug:t.slug}));}
export async function generateMetadata({params}:Props):Promise<Metadata>{
 const t=findTemplate((await params).slug);return {title:t?t.title+" template":"Template not found",description:t?.description,robots:noIndex};
}
export default async function TemplateDetail({params}:Props){
 const t=findTemplate((await params).slug);if(!t)notFound();
 return <StudioShell back="/templates"><StudioIntro kicker={categoryLabel(t.category).toUpperCase()} title={t.title} description={t.description}/><div className={s.detailGrid}><TemplateThumbnail template={t}/><section className={s.detailInfo}><h2>Designed for</h2><div className={s.tags}>{t.tags.map(tag=><span key={tag}>{tag}</span>)}</div><h2>Included sections</h2><ul>{t.sections.map(section=><li key={section}>{section==="services"?"Work or services":section[0].toUpperCase()+section.slice(1)}</li>)}</ul><h2>Default palette</h2><div className={s.palette}>{(["primary","accent","background","ink"] as const).map(role=><span key={role} className={s.swatch}><i style={{background:t.theme[role]}} aria-hidden="true"/>{role} {t.theme[role]}</span>)}</div><div className={s.detailActions}><Link className={s.blue} href={"/templates/"+t.slug+"/preview"}>Open live preview ↗</Link><Link className={s.secondary} href="/templates">Browse others</Link></div><p className={s.note}>Original sample layout · Version {t.version}. Custom colours and editable content are planned for the next phase. No purchase or deployment is involved.</p></section></div></StudioShell>;
}
