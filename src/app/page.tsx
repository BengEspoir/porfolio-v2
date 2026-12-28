import {Navigation} from "@/components/site/Navigation";
import {homepageMetadata} from "@/server/seo";
import {HomeSchema} from "@/components/site/SeoJsonLd";
export const generateMetadata=homepageMetadata;
import {Hero} from "@/components/site/Hero";
import {ChristmasWelcome} from "@/components/ui/ChristmasWelcome";
import {SiteMotion,ServicesRibbon,AskEspoir} from "@/components/site/Interactions";
import {SelectedWork,Reasons,About,Experience,Expertise,TestimonialRail,Shipped,Insights,FaqSection,Footer} from "@/components/site/HomeSections";
import s from "@/components/site/site.module.css";

import {portfolioWork,featuredWork} from "@/server/preview-publications";
import {portfolioInsights} from "@/server/preview-insights";
import {portfolioTestimonials} from "@/server/preview-testimonials";
import {displayTestimonial} from "@/content/managed-testimonials";
export const dynamic="force-dynamic";
export default async function HomePage(){
 const [work,articles,feedback]=await Promise.all([portfolioWork(),portfolioInsights(),portfolioTestimonials()]);const records=featuredWork(work);
 return <div className={s.site}><HomeSchema/><Navigation/><main><Hero/><ServicesRibbon/><div className={s.container}><SelectedWork records={records}/><Reasons/><About/><Experience/><Expertise/></div><TestimonialRail records={feedback.map(displayTestimonial)}/><div className={s.container}><Shipped/><Insights records={articles.filter(x=>x.document.featured).slice(0,3)}/><FaqSection/></div></main><Footer/><AskEspoir/><SiteMotion/><ChristmasWelcome/></div>;
}
