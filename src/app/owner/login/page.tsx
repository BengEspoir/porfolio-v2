import Link from "next/link";
import {redirect} from "next/navigation";
import {currentOwnerAllowed,ownerAuthEnabled} from "@/server/owner-auth";
import {OwnerLogin} from "@/components/owner/OwnerAuthForms";
import s from "@/components/owner/owner.module.css";
export default async function OwnerLoginPage(){
 if(await currentOwnerAllowed())redirect("/owner");
 return <main className={s.shell}><section className={s.card}><div className={s.brand} aria-hidden="true">E</div><p className={s.kicker}>BENG ESPOIR / PRIVATE WORKSPACE</p><h1>Owner sign in</h1><p>Manage your portfolio. Only an explicitly approved owner account can access this workspace.</p><OwnerLogin enabled={ownerAuthEnabled()}/><Link className={s.back} href="/">Back to public portfolio</Link></section></main>;
}
