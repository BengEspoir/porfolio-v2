import {notFound} from "next/navigation";
import Link from "next/link";
import {templateLab,templateRoute} from "@/content/template-lab";
import {AskEspoir} from "@/components/site/Interactions";
import {Navigation} from "@/components/site/Navigation";
import s from "@/components/site/site.module.css";
export const dynamic="force-dynamic";
export const metadata={title:"Template review lab",robots:{index:false,follow:false}};
export default function Page(){
 if(process.env.VERCEL_ENV==="production")notFound();
 return <div className={s.site}><Navigation/><main className={s.container} style={{paddingBlock:48}}><p>PRIVATE DESIGN REVIEW · MVP 2</p><h1>Template layout studies</h1><p>Three source-backed adaptations for review. These are illustrative concepts, not published templates or real businesses.</p><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,240px),1fr))",gap:20,marginBlock:32}}>{templateLab.map(t=><article key={t.id} style={{borderRadius:16,overflow:"hidden",background:t.bg,color:t.ink,padding:20}}><div role="img" aria-label="Cropped original design reference" style={{backgroundImage:"url("+t.art+")",backgroundSize:"cover",backgroundPosition:"center",height:180,borderRadius:8}}/><p>{t.group} · {t.id}</p><h2>{t.name}</h2><p>{t.role}</p><Link style={{color:"inherit",textDecoration:"underline"}} href={templateRoute(t.id)}>Explore layout study</Link></article>)}</div><AskEspoir inline/></main></div>
}