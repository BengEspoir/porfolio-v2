import {Navigation} from "@/components/site/Navigation";
import {Hero} from "@/components/site/Hero";
import {ChristmasWelcome} from "@/components/ui/ChristmasWelcome";
import {SiteMotion,ServicesRibbon,AskEspoir} from "@/components/site/Interactions";
import {SelectedWork,Reasons,About,Experience,Expertise,TestimonialRail,Shipped,Insights,FaqSection,Footer} from "@/components/site/HomeSections";
import s from "@/components/site/site.module.css";

import {portfolioWork,featuredWork} from "@/server/preview-publications";
export const dynamic="force-dynamic";
export default async function HomePage(){
 const records=featuredWork(await portfolioWork());
 return <div className={s.site}><Navigation/><main><Hero/><ServicesRibbon/><div className={s.container}><SelectedWork records={records}/><Reasons/><About/><Experience/><Expertise/></div><TestimonialRail/><div className={s.container}><Shipped/><Insights/><FaqSection/></div></main><Footer/><AskEspoir/><SiteMotion/><ChristmasWelcome/></div>;
}
