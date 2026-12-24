import {Action,Artwork,Icon} from "@/components/site/Visuals";
import s from "@/components/site/site.module.css";

type Props={service:{key:string;title:string;copy:string;action:string}};
/** Each of the three original sheet layers responds independently. */
export function ServiceCard({service:p}:Props){
 return <article className={s.serviceCard} data-component="service-card" data-be-reveal>
  <div className={s.serviceArt}><Artwork name={"glass-"+p.key+".webp"}/></div>
  <div className={s.serviceSheets} aria-hidden="true"><i data-service-layer="back"/><i data-service-layer="middle"/></div>
  <div className={s.serviceContent} data-service-layer="front">
   <span className={s.serviceIcon}><Icon name={p.key+"-icon"}/></span>
   <h3 data-be-reveal>{p.title}</h3><p data-be-reveal>{p.copy}</p>
   <div data-be-reveal><Action href={p.key==="design"?"/expertise/product-design":"/expertise/software-engineering"}>{p.action}</Action></div>
  </div>
 </article>;
}
