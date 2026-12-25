"use client";
import {useState,useRef,type FormEvent} from "react";
import {readingRooms,type ReadingRoomSlug} from "@/content/reading-rooms";
import type {SubmissionDocument} from "@/content/submission";
import {ActionButton} from "./ActionButton";
import {useSubmissionTransport} from "./useSubmissionTransport";
import c from "./contact-forms.module.css";
import d from "./directory.module.css";

type PrivateContent={title:string;sections:{title:string;copy:string}[];expiresAt:string};
export function ReadingRoom({slug}:{slug:ReadingRoomSlug}){
 const [name,setName]=useState(""),[email,setEmail]=useState(""),[organization,setOrganization]=useState(""),[reason,setReason]=useState(""),[website,setWebsite]=useState(""),[review,setReview]=useState(false);
 const {available,sending,sent,error,send,clearError}=useSubmissionTransport();
 const [code,setCode]=useState(""),[opening,setOpening]=useState(false),[accessError,setAccessError]=useState(""),[content,setContent]=useState<PrivateContent|null>(null);
 const lock=useRef(false),heading=useRef<HTMLHeadingElement>(null);
 const doc:SubmissionDocument={kind:"access",scope:slug,stage:"",need:"",goal:reason.trim(),name:name.trim(),email:email.trim(),organization:organization.trim(),message:""};
 const focus=()=>requestAnimationFrame(()=>heading.current?.focus());
 function next(e:FormEvent<HTMLFormElement>){e.preventDefault();if(!doc.name||!doc.email||!doc.goal)return;clearError();setReview(true);focus();}
 async function submit(){if(await send(doc,website))focus();}
 async function open(e:FormEvent<HTMLFormElement>){
  e.preventDefault();if(lock.current)return;const value=code.trim().toLowerCase();if(!/^[0-9a-f]{64}$/.test(value)){setAccessError("Enter the access code provided by Beng Espoir.");return;}
  lock.current=true;setOpening(true);setContent(null);setAccessError("");setCode("");
  try{const response=await fetch("/api/reading-room",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({slug,code:value}),cache:"no-store"});const result=await response.json();if(!response.ok||result.ok!==true){setAccessError(typeof result.error==="string"?result.error:"Access could not be verified.");return;}setContent({title:result.title,sections:result.sections,expiresAt:result.expiresAt});}
  catch{setAccessError("Reading room unavailable. Please try again.");}finally{lock.current=false;setOpening(false);}
 }
 return <>
  <div className={c.cvLayout} data-component="reading-room-request">
   <section className={c.cvPanel} aria-labelledby="reading-request-title">
    <div className={c.cvProgress} role="progressbar" aria-label="Access request progress" aria-valuemin={0} aria-valuemax={2} aria-valuenow={review||sent?2:1} aria-valuetext={sent?"Completed, 2 of 2 steps":review?"Step 2 of 2":"Step 1 of 2"}><span className={c.cvProgressLabel}>{sent?"Completed":review?"Step 2 of 2":"Step 1 of 2"}</span><div className={c.cvProgressTrack} aria-hidden="true"><span data-state={sent||review?"complete":"current"}/><span data-state={sent?"complete":review?"current":"upcoming"}/></div></div>
    <h2 ref={heading} id="reading-request-title" tabIndex={-1}>{sent?"Access requested":review?"Review your request":"Request private access."}</h2>
    {sent?<div className={c.done}><p>Your request was accepted for email delivery. Access is not granted automatically. If additional material can be shared, I will respond to your email with instructions.</p><ActionButton href={"/work/"+slug} variant="blue">Back to case study</ActionButton></div>:review?<div><dl className={c.simpleReview}><div><dt>Project</dt><dd>{readingRooms[slug].title}</dd></div><div><dt>Full name</dt><dd>{doc.name}</dd></div><div><dt>Email address</dt><dd>{doc.email}</dd></div>{doc.organization&&<div><dt>Organization</dt><dd>{doc.organization}</dd></div>}<div><dt>Reason for access</dt><dd>{doc.goal}</dd></div></dl><p className={d.formNote} role="status">{available===null?"Checking email availability…":available?"Requests are reviewed individually.":"Submission is unavailable here. Please use the contact page."}</p>{error&&<p role="alert" className={c.error}>{error}</p>}<div className={c.actions}><button type="button" className={c.back} disabled={sending} onClick={()=>{clearError();setReview(false);focus();}}>Edit details</button><ActionButton variant="blue" disabled={!available||sending} onClick={submit}>{sending?"Sending…":"Send access request"}</ActionButton></div></div>:<form className={c.form} onSubmit={next}><p className={c.intro}>Tell me why you would like to review additional material. All fields except organization are required.</p><label className={d.briefField}>Full name<input required autoComplete="name" maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label><label className={d.briefField}>Email address<input required type="email" autoComplete="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)}/></label><label className={d.briefField}>Organization (optional)<input autoComplete="organization" maxLength={150} value={organization} onChange={e=>setOrganization(e.target.value)}/></label><label className={d.briefField}>Reason for access<textarea required rows={4} maxLength={500} value={reason} onChange={e=>setReason(e.target.value)}/></label><div className={d.srOnly} aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={e=>setWebsite(e.target.value)}/></label></div><p className={d.formNote}>Your details are used to review this access request.</p><div className={c.actions}><ActionButton variant="blue" type="submit" disabled={!doc.name||!doc.email||!doc.goal}>Review request</ActionButton></div></form>}
   </section>
   <aside className={c.cvAside} aria-labelledby="reading-access-title">
    <p className={c.kicker}>AUTHORIZED REVIEWERS</p><h2 id="reading-access-title">Already have access?</h2><p>Use the private access code provided to you. Access is time-limited and can be revoked. Do not share your code.</p>
    <form className={c.form} onSubmit={open}><label className={d.briefField} style={{color:"var(--be-white)"}}>Access code<input type="password" autoComplete="off" required maxLength={64} value={code} onChange={e=>setCode(e.target.value)}/></label><div className={c.actions}><ActionButton variant="blue" type="submit" disabled={opening||!code.trim()}>{opening?"Checking…":"Open reading room"}</ActionButton></div></form>
    {accessError&&<p role="alert">{accessError}</p>}
   </aside>
  </div>
  {content&&<section className={c.cvPanel} aria-label="Private project material" data-component="private-reading-content"><p className={c.kicker}>PRIVATE PROJECT MATERIAL</p><h2>{content.title}</h2><p className={c.intro}>For your individual review only. Please do not redistribute.</p>{content.sections.map((item,i)=><section key={i} style={{marginTop:24}}><h3>{item.title}</h3><p style={{whiteSpace:"pre-wrap",overflowWrap:"anywhere"}}>{item.copy}</p></section>)}<div className={c.actions}><ActionButton onClick={()=>setContent(null)}>Close private material</ActionButton></div></section>}
 </>;
}
