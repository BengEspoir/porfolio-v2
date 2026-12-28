import {redirect} from "next/navigation";
import {currentOwnerStage} from "@/server/owner-auth";
import {OwnerMfaForm} from "@/components/owner/OwnerMfaForm";
import {OwnerLogout} from "@/components/owner/OwnerAuthForms";
import s from "@/components/owner/owner.module.css";
export const dynamic="force-dynamic";
export default async function OwnerSecurityPage(){
 const state=await currentOwnerStage();
 if(state.stage==="denied")redirect("/owner/login");
 if(state.stage==="verified")redirect("/owner");
 const masked=state.email.slice(0,2)+"***@"+state.email.split("@").pop();
 return <main className={s.shell}><section className={s.card}><div className={s.brand} aria-hidden="true">E</div><p className={s.kicker}>BENG ESPOIR / SECURITY</p><h1>Verify your email</h1><p>Send a one-time code to {masked} to complete your sign-in.</p><OwnerMfaForm pendingCode={Boolean(state.challengeId)}/><OwnerLogout/><p className={s.notice}>Codes expire after five minutes and can only be used once. Never share your verification code.</p></section></main>;
}
