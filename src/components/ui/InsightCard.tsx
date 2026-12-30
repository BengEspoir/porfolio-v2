import Link from "next/link";
import {extendedArtworkReady} from "@/content/extended-artwork";
import {Artwork,Icon} from "@/components/site/Visuals";
import s from "@/components/site/site.module.css";

export function InsightCard({item,managed=false}:{item:{slug:string;title:string;category:string;copy:string;asset:string};managed?:boolean}){
 return <Link href={"/insights/"+item.slug} className={s.insightLink} data-be-reveal>
  <article className={s.insight}><div className={s.insightArt}><Artwork name={(!managed&&extendedArtworkReady&&item.slug==="payment-stalls"?"glass-insight-2":!managed&&extendedArtworkReady&&item.slug==="project-cards"?"glass-insight-3":item.asset)+".webp"}/></div><div className={s.insightContent}>
   <p className={s.kicker}>{item.category}</p><h3 data-be-reveal>{item.title}</h3><p data-be-reveal>{item.copy}</p><span className={s.insightRead}>Read insight <Icon name="arrow-right"/></span>
  </div></article>
 </Link>;
}
