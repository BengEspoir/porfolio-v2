import s from "./source-components.module.css";

/** Figma card shell, decorative number and real text, independently reusable. */
export type ReasonCardProps={number:1|2|3|4;title:string;copy:string};
export function ReasonCard({number,title,copy}:ReasonCardProps){
 return <article className={s.reasonCard} data-reason={number} data-component="reason-card" data-be-reveal>
  <span className={s.reasonNumber} aria-hidden="true">0{number}</span>
  <div className={s.reasonContent}><h3 data-be-reveal>{title}</h3><p data-be-reveal>{copy}</p></div>
 </article>;
}
export function ReasonGrid({reasons}:{reasons:readonly ReasonCardProps[]}){
 return <div className={s.reasonGrid}>{reasons.map(r=><ReasonCard key={r.number} {...r}/>)}</div>;
}
