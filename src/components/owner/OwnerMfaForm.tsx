"use client";
import {useRef,useState,type FormEvent} from "react";
import s from "./owner.module.css";
export function OwnerMfaForm({pendingCode}:{pendingCode:boolean}){
 const [sent,setSent]=useState(pendingCode),[busy,setBusy]=useState(false),[error,setError]=useState(""),[notice,setNotice]=useState("");
 const lock=useRef(false);
 const request=(body:object)=>fetch("/api/owner/email-otp",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body),cache:"no-store"});
 async function send(){
  if(lock.current)return;lock.current=true;setBusy(true);setError("");setNotice("");
  try{const res=await request({action:"send"});if(res.ok){const data=await res.json();if(data.state==="verified"){window.location.replace("/owner");return;}setSent(true);setNotice("Code sent. Check your inbox and spam folder.");}else{setError(res.status===429?"Please wait at least one minute before requesting another code. A maximum of five codes can be requested per hour.":res.status===403?"Sign in again to request a code.":"Email delivery could not be confirmed. Check your inbox or retry in a minute.");setSent(true);}}
  catch{setError("Email delivery could not be confirmed. Try again in a minute.");setSent(true);}finally{lock.current=false;setBusy(false);}
 }
 async function verify(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(lock.current)return;
  const form=e.currentTarget,code=String(new FormData(form).get("code")??"").trim();
  if(!/^\d{6}$/.test(code)){setError("Enter exactly six digits.");return;}
  lock.current=true;setBusy(true);setError("");setNotice("");
  try{const res=await request({action:"verify",code});if(res.ok&&(await res.json()).ok===true){form.reset();window.location.replace("/owner");return;}setError(res.status===401?"Code is incorrect, expired or no longer valid. Try again or request a new code.":"Verification unavailable. Sign in again or retry.");}catch{setError("Verification unavailable. Try again.");}finally{lock.current=false;setBusy(false);form.reset();}
 }
 return <div className={s.mfaStack}>
  <div className={s.form}><button type="button" disabled={busy} onClick={send}>{busy?"Please wait…":sent?"Resend code":"Send verification code"}</button></div>
  {notice&&<p role="status" className={s.notice}>{notice}</p>}
  {sent&&<form className={s.form} method="post" action="/api/owner/email-otp" onSubmit={verify}><label>Six-digit verification code<input name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required disabled={busy}/></label><button type="submit" disabled={busy}>{busy?"Please wait…":"Verify and continue"}</button></form>}
  {error&&<p className={s.error} role="alert">{error}</p>}
 </div>;
}
