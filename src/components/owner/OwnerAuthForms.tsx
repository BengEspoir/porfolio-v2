"use client";
import {useState,useRef,type FormEvent} from "react";
import s from "./owner.module.css";
import {OwnerIcon} from "./OwnerIcon";
export function OwnerLogin({enabled}:{enabled:boolean}){
 const [pending,setPending]=useState(false),[error,setError]=useState("");
 const lock=useRef(false);
 async function submit(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(!enabled||lock.current)return;
  const form=e.currentTarget,values=new FormData(form);lock.current=true;setPending(true);setError("");
  try{
   const res=await fetch("/api/owner/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email:values.get("email"),password:values.get("password")}),cache:"no-store"});
   if(res.ok&&(await res.json()).ok===true){form.reset();window.location.assign("/owner");return;}
   setError(res.status===429?"Too many attempts. Try again later.":res.status===503?"Sign in is unavailable. Please try again.":"Sign in could not be verified. Check your details or contact the portfolio owner.");
  }catch{setError("Sign in is unavailable. Please try again.");}finally{lock.current=false;setPending(false);const input=form.elements.namedItem("password");if(input instanceof HTMLInputElement)input.value="";}
 }
 return <form className={s.form} method="post" action="/api/owner/login" onSubmit={submit}>
  {!enabled&&<p className={s.notice} role="status">Owner sign in is not enabled in this environment.</p>}
  <label>Email address<input type="email" name="email" required maxLength={254} autoComplete="username" disabled={!enabled||pending}/></label>
  <label>Password<input type="password" name="password" required maxLength={1024} autoComplete="current-password" disabled={!enabled||pending}/></label>
  {error&&<p role="alert" className={s.error}>{error}</p>}
  <button type="submit" disabled={!enabled||pending}><OwnerIcon name="login" size={19}/>{pending?"Signing in…":"Sign in"}</button>
 </form>;
}
export function OwnerLogout(){
 const [pending,setPending]=useState(false),[error,setError]=useState("");
 async function logout(){if(pending)return;setPending(true);setError("");try{const res=await fetch("/api/owner/logout",{method:"POST",cache:"no-store"});if(res.ok&&(await res.json()).ok===true){window.location.replace("/owner/login");return;}setError("Sign out was not confirmed. Please try again.");}catch{setError("Sign out was not confirmed. Please try again.");}finally{setPending(false);}}
 return <div className={s.form}><button type="button" onClick={logout} disabled={pending}><OwnerIcon name="logout" size={19}/>{pending?"Signing out…":"Sign out"}</button>{error&&<p className={s.error} role="alert">{error}</p>}</div>;
}
