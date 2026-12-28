import type {Metadata} from "next";
import {publicMetadata} from "@/server/seo";
import {InteriorPage,PageIntro} from "@/components/site/InteriorPage";
import {InsightCard} from "@/components/ui/InsightCard";
import {portfolioInsights} from "@/server/preview-insights";
import s from "@/components/site/site.module.css";
export const metadata:Metadata=publicMetadata("/insights","Insights","Read Beng Espoir’s notes on product design, user experience, software engineering and decisions made while building products.");
export const dynamic="force-dynamic";
export default async function InsightsPage(){
 const insights=await portfolioInsights();
 return <InteriorPage><PageIntro eyebrow="INSIGHTS" title="Notes from my work" intro="Decisions I’ve had to make in design and code, and questions I’m still thinking through."/><section className={s.insightGrid} aria-label="Articles">{insights.map(item=><InsightCard key={item.slug} item={{slug:item.slug,...item.document}} managed={item.managed}/>)}</section></InteriorPage>;
}
