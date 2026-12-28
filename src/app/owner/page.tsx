import {redirect} from "next/navigation";
import Link from "next/link";
import {currentOwnerAllowed} from "@/server/owner-auth";
import {OwnerLogout} from "@/components/owner/OwnerAuthForms";
import s from "@/components/owner/owner.module.css";
export default async function OwnerPage(){
 if(!await currentOwnerAllowed())redirect("/owner/login");
 return <main className={s.shell}><section className={s.card}><div className={s.brand} aria-hidden="true">E</div><p className={s.kicker}>OWNER WORKSPACE / PREVIEW</p><h1>Welcome to your workspace.</h1><p>Your owner session is authorized. This foundation contains no private submission data or editing controls yet.</p><div className={s.notice}>Project management, inbox and publishing controls will be added after authentication verification. Sign in again after 30 minutes.</div><OwnerLogout/><Link href="/" className={s.back}>View public portfolio</Link></section></main>;
}
