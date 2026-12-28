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
 if(state.stage!=="enroll"&&state.stage!=="challenge")redirect("/owner/login");
 return <main className={s.shell}><section className={s.card}><div className={s.brand} aria-hidden="true">E</div><p className={s.kicker}>BENG ESPOIR / SECURITY</p><h1>{state.stage==="enroll"?"Set up two-factor authentication":"Verify your sign-in"}</h1><p>{state.stage==="enroll"?"Add your owner account to an authenticator app. This first-time setup is required before dashboard access.":"Open your authenticator app and enter the current six-digit code."}</p><OwnerMfaForm mode={state.stage} factorIds={state.factorIds}/><OwnerLogout/><p className={s.notice}>Never share your setup key, QR code or verification code. If you lose access, use your Supabase project administrator to review your account.</p></section></main>;
}
