import type {MetadataRoute} from "next";
import {indexingEnabled} from "@/server/seo";
import {canonicalUrl,intendedIndexPaths} from "@/content/seo";
import {portfolioWork} from "@/server/preview-publications";
import {portfolioInsights} from "@/server/preview-insights";
export const dynamic="force-dynamic";
export default async function sitemap():Promise<MetadataRoute.Sitemap>{
 if(!indexingEnabled())return [];
 const [projects,insights]=await Promise.all([portfolioWork(),portfolioInsights()]);
 const paths=[...intendedIndexPaths().filter(p=>!p.startsWith("/work/")&&!p.startsWith("/insights/")),...projects.map(p=>"/work/"+p.slug),...insights.map(p=>"/insights/"+p.slug)];
 return [...new Set(paths)].map(path=>({url:canonicalUrl(path)}));
}
