import {OwnerIcon} from "./OwnerIcon";
import s from "./projects.module.css";
const items=[
 {title:"Owner security",detail:"Email verification required; old password and authenticator authorization paths retired."},
 {title:"Content and private media",detail:"Confirm saved draft after refresh, publish an approved Preview change, verify the public result and restore. Repeat for Insights and Testimonials."},
 {title:"Inbox and access",detail:"Confirm a fictional inbox status persists and a test access code can be generated, checked and revoked. Verify real Preview records after email verification."},
 {title:"Mobile and owner app",detail:"Confirm navigation, editor layout, installation and a device notification. Reinstall on the canonical production origin after release."},
 {title:"Analytics",detail:"Confirm actual public Preview events arrive, then review engagement and performance samples."},
 {title:"Production integration",detail:"Production owner approval and environment-scoped content, storage, inbox, access, push and analytics wiring remain separate release work."},
 {title:"Public release",detail:"Verify permanent canonical domain attachment, configure indexing and Search Console, stage and test a production build, then approve promotion."}
];
export function ReleaseChecklist(){return <section className={s.manager} aria-label="Release readiness"><h2 className={s.iconHeading}><OwnerIcon name="check" size={22}/>Release readiness</h2><p>Security hardening and final quality checks. This is a checklist, not an automatic release control.</p><div className={s.deviceList}>{items.map((item,i)=><div className={s.deviceRow} key={item.title}><div><strong>{i+1}. {item.title}</strong><p>{item.detail}</p></div></div>)}</div><p className={s.hint}>Preview is isolated. No test data, private drafts, credentials or subscriptions will be copied to production automatically.</p></section>;}
