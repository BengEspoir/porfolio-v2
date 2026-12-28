"use client";
import {useRef,useState,type FormEvent} from "react";
import s from "./owner.module.css";
type Setup={factorId:string;secret:string;qr:string|null};
export function OwnerMfaForm({mode,factorIds}:{mode:"enroll"|"challenge";factorIds:string[]}){
 const [setup,setSetup]=useState<Setup|null>(null),[selected,setSelected]=useState(factorIds[0]??""),[busy,setBusy]=useState(false),[error,setError]=useState("");
 const lock=useRef(false);
 const message=(status:number)=>status===429?"Too many attempts. Try again in a few minutes.":status===401?"Verification failed. Enter a new code, or sign out and sign in again.":status===409?"An incomplete setup could not be cleared. Sign out and retry, or review factors in Supabase.":"Security verification unavailable. Please try again or sign in again.";
 async function send(body:object){
  return fetch("/api/owner/mfa",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store"});
 }
 async function enroll(){
  if(lock.current)return;lock.current=true;setBusy(true);setError("");setSetup(null);
  try{const res=await send({action:"enroll"});if(!res.ok){setError(message(res.status));return;}const data=await res.json();if(data.ok!==true||typeof data.factorId!=="string"||typeof data.secret!=="string")throw new Error("Unavailable");setSetup({factorId:data.factorId,secret:data.secret,qr:typeof data.qr==="string"&&data.qr.startsWith("data:image/svg+xml;charset=utf-8,")?data.qr:null});}
  catch{setError("Security setup unavailable. Try again.");}finally{lock.current=false;setBusy(false);}
 }
 async function verify(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(lock.current)return;
  const form=e.currentTarget,code=String(new FormData(form).get("code")??"");
  if(!/^\d{6}$/.test(code)){setError("Enter exactly six digits.");return;}
  lock.current=true;setBusy(true);setError("");
  try{const res=await send({action:"verify",factorId:mode==="enroll"?setup?.factorId:selected,code});if(res.ok&&(await res.json()).ok===true){setSetup(null);form.reset();window.location.replace("/owner");return;}setError(message(res.status));}catch{setError("Verification unavailable. Try again.");}finally{lock.current=false;setBusy(false);form.reset();}
 }
 return <div className={s.mfaStack}>
  {mode==="enroll"&&(!setup?<div className={s.form}><p>Use Google Authenticator, Microsoft Authenticator, or another compatible time-based code app.</p><button type="button" disabled={busy} onClick={enroll}>{busy?"Preparing…":"Generate setup key"}</button></div>:<div className={s.mfaStack}><p>Scan this QR code in your authenticator app, or enter the setup key manually as a time-based account.</p>{setup.qr&&<img className={s.qr} src={setup.qr} alt="Authenticator enrollment QR code" width={192} height={192}/>}<details className={s.notice}><summary>Enter setup key manually</summary><code className={s.setupKey}>{setup.secret}</code></details></div>)}
  {(mode==="challenge"||setup)&&<form className={s.form} method="post" action="/api/owner/mfa" onSubmit={verify}>
   {mode==="challenge"&&factorIds.length>1&&<label>Authenticator<select value={selected} onChange={e=>setSelected(e.target.value)} disabled={busy}>{factorIds.map((id,i)=><option key={id} value={id}>Authenticator {i+1}</option>)}</select></label>}
   <label>Six-digit verification code<input name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required disabled={busy}/></label>
   <button type="submit" disabled={busy}>{busy?"Verifying…":mode==="enroll"?"Enable and continue":"Verify and continue"}</button>
   {mode==="enroll"&&setup&&<button className={s.secondaryButton} type="button" onClick={enroll} disabled={busy}>Start setup again</button>}
  </form>}
  {error&&<p className={s.error} role="alert">{error}</p>}
 </div>;
}
