import type {ReactNode} from "react";
import Link from "next/link";
import {Navigation} from "./Navigation";
import {Footer} from "./HomeSections";
import {SiteMotion} from "./Interactions";
import {SourceIcon} from "@/components/ui/SourceIcon";
import type {DetailStep} from "@/content/interior";
import s from "./site.module.css";
import p from "./interior.module.css";

/** Shared internal-page assembly. All sections reuse the home tokens and motion. */
export function InteriorPage({children,className}:{children:ReactNode;className?:string}){
 return <div className={s.site}><Navigation/><main className={[s.container,p.main,className].filter(Boolean).join(" ")}>{children}</main><Footer/><SiteMotion/></div>;
}
export function PageIntro({eyebrow,title,intro,back,children}:{eyebrow:string;title:string;intro?:string;back?:{href:string;label:string};children?:ReactNode}){
 return <header className={p.intro}>
  {back&&<Link href={back.href} className={p.back} data-be-reveal><SourceIcon name="arrow-right" className={p.backArrow}/>{back.label}</Link>}
  <p className={p.eyebrow} data-be-reveal>{eyebrow}</p><h1 data-be-reveal>{title}</h1>
  {intro&&<p className={p.lead} data-be-reveal>{intro}</p>}
  {children&&<div className={p.actions} data-be-reveal>{children}</div>}
 </header>;
}
export function NumberedRows({steps,process=false}:{steps:readonly DetailStep[];process?:boolean}){
 return <section className={p.steps} data-process={process} aria-label={process?"How I work":"Areas of expertise"}>
 {steps.map((step,i)=><article key={step.title} className={p.step}>
  <span className={p.number} aria-hidden="true" data-be-reveal>{String(i+1).padStart(2,"0")}</span>
  <div><h2 data-be-reveal>{step.title}</h2><p data-be-reveal>{step.description}</p>
   {step.output&&<div className={p.output} data-be-reveal><h3>{step.output.title}</h3><p>{step.output.description}</p></div>}
  </div>
 </article>)}
 </section>;
}
