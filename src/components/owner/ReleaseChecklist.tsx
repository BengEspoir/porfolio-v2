import {OwnerIcon} from "./OwnerIcon";
import s from "./projects.module.css";
export function ReleaseChecklist({production=false}:{production?:boolean}){
 const items=[
 ["Owner security","Genuine email verification is required for each environment. Legacy authorization is retired."],
 ["Production integration","Separate production content, private media, real inquiries, access, notification keys/devices and analytics are configured. No Preview records copied."],
 ["Owner acceptance",production?"Confirm real sign-in, approved content publishing, private uploads and access on the staged production build.":"Confirm actual draft persistence, media uploads, publication, access, mobile and notification delivery in Preview."],
 ["Activation","Production workspace requires PORTFOLIO_OWNER_PRODUCTION_ENABLED=true and the existing production store and sender configuration. Keep indexing off during staging."],
 ["Release","Stage with vercel --prod --skip-domain, verify the exact commit, resolve permanent canonical domain ownership, and obtain approval before promotion."],
 ["After release","Install from the canonical domain and enable notifications for that origin. Check real analytics, Search Console ownership and sitemap."],
 ];
 return <section className={s.manager} aria-label="Release readiness"><h2 className={s.iconHeading}><OwnerIcon name="check" size={22}/>Release readiness</h2><p>{production?"Production workspace.":"Preview workspace."} This checklist does not promote or change deployment settings.</p><div className={s.deviceList}>{items.map(([title,detail],i)=><div className={s.deviceRow} key={title}><div><strong>{i+1}. {title}</strong><p>{detail}</p></div></div>)}</div><p className={s.hint}>Preview and production use separate data scopes in the same Supabase project. No test data, drafts or notification subscriptions are automatically transferred.</p></section>;
}
