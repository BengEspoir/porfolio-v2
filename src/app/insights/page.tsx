import type {Metadata} from "next";
import {InteriorPage,PageIntro} from "@/components/site/InteriorPage";
import {InsightCard} from "@/components/ui/InsightCard";
import {insights} from "@/content/home";
import s from "@/components/site/site.module.css";
export const metadata:Metadata={title:"Insights — Beng Espoir"};
export default function InsightsPage(){
 return <InteriorPage><PageIntro eyebrow="INSIGHTS" title="Notes from my work" intro="Decisions I’ve had to make in design and code, and questions I’m still thinking through."/><section className={s.insightGrid} aria-label="Articles">{insights.map(item=><InsightCard key={item.slug} item={item}/>)}</section></InteriorPage>;
}
