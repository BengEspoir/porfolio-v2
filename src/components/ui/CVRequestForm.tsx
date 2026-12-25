"use client";
import {useRef,useState,type FormEvent} from "react";
import {whatsappMessage} from "@/content/contact";
import {submissionText,type SubmissionDocument} from "@/content/submission";
import {ActionButton} from "./ActionButton";
import {useSubmissionTransport} from "./useSubmissionTransport";
import c from "./contact-forms.module.css";
import d from "./directory.module.css";

export function CVRequestForm({emailHref}:{emailHref?:string}){
 const heading=useRef<HTMLHeadingElement>(null);
 const [name,setName]=useState(""),[email,setEmail]=useState(""),[organization,setOrganization]=useState(""),[role,setRole]=useState(""),[website,setWebsite]=useState(""),[review,setReview]=useState(false);
 const {available,sending,sent,error,send,clearError}=useSubmissionTransport();
 const doc:SubmissionDocument={kind:"cv",scope:"",stage:"",need:"",goal:role.trim(),name:name.trim(),email:email.trim(),organization:organization.trim(),message:""};
 const focus=()=>requestAnimationFrame(()=>heading.current?.focus());
 function next(e:FormEvent<HTMLFormElement>){e.preventDefault();if(!doc.name||!doc.email||!doc.goal)return;clearError();setReview(true);focus();}
 async function submit(){if(await send(doc,website))focus();}
 const message="Hi Beng Espoir, I would like to request your CV.\n\n"+submissionText(doc);
 const draftHref=emailHref?emailHref+"?subject="+encodeURIComponent("Portfolio | CV request")+"&body="+encodeURIComponent(message):whatsappMessage(message);
 return <section className={c.cvPanel} aria-labelledby="cv-form-title" data-component="cv-request">
  <div className={c.cvProgress} role="progressbar" aria-label="CV request progress" aria-valuemin={0} aria-valuemax={2} aria-valuenow={review||sent?2:1} aria-valuetext={sent?"Completed, 2 of 2 steps":review?"Step 2 of 2":"Step 1 of 2"}>
   <span className={c.cvProgressLabel}>{sent?"Completed":review?"Step 2 of 2":"Step 1 of 2"}</span>
   <div className={c.cvProgressTrack} aria-hidden="true">
    <span data-state={sent||review?"complete":"current"}/>
    <span data-state={sent?"complete":review?"current":"upcoming"}/>
   </div>
  </div>
  <h2 ref={heading} id="cv-form-title" tabIndex={-1}>{sent?"Request sent":review?"Review your request":"Tell me about the opportunity."}</h2>
  {sent?<div className={c.done}><p>Your request was accepted for email delivery. Thank you for reaching out. I’ll review the opportunity and respond to the email address you provided.</p><ActionButton href="/about" variant="blue">Back to About</ActionButton></div>:review?<div>
   <p className={c.intro}>Please check your details before sending.</p>
   <dl className={c.simpleReview}><div><dt>Full name</dt><dd>{doc.name}</dd></div><div><dt>Email address</dt><dd>{doc.email}</dd></div>{doc.organization&&<div><dt>Company or organization</dt><dd>{doc.organization}</dd></div>}<div><dt>Role or opportunity</dt><dd>{doc.goal}</dd></div></dl>
   <p className={d.formNote} role="status">{available===null?"Checking email availability…":available?"Your request will go to my inbox.": "Direct form submission is unavailable. You can still send your reviewed request using the alternative below."}</p>
   {error&&<p role="alert" className={c.error}>{error}</p>}
   <div className={c.actions}><button type="button" className={c.back} disabled={sending} onClick={()=>{clearError();setReview(false);focus();}}>Edit details</button><ActionButton variant="blue" disabled={!available||sending} onClick={submit}>{sending?"Sending…":"Send CV request"}</ActionButton></div>
   {(available===false||Boolean(error))&&<div className={c.cvFallback}><p>{emailHref?"Open your email app with the reviewed details. You will need to send the email yourself.":"Continue in WhatsApp with the reviewed details. You will need to send the message yourself."} Nothing is sent automatically.</p><ActionButton href={draftHref}>{emailHref?"Open email draft":"Continue in WhatsApp"}</ActionButton></div>}
  </div>:<form className={c.form} onSubmit={next}>
   <p className={c.intro}>All fields are required except the organization.</p>
   <label className={d.briefField}>Full name<input required autoComplete="name" maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label>
   <label className={d.briefField}>Email address<input required type="email" autoComplete="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)}/></label>
   <label className={d.briefField}>Company or organization (optional)<input autoComplete="organization" maxLength={150} value={organization} onChange={e=>setOrganization(e.target.value)}/></label>
   <label className={d.briefField}>Role or opportunity<textarea required rows={4} maxLength={500} placeholder="e.g. Product Designer role on our product team" value={role} onChange={e=>setRole(e.target.value)}/></label>
   <div className={d.srOnly} aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={e=>setWebsite(e.target.value)}/></label></div>
   <p className={d.formNote}>Nothing is sent until you review and confirm your request.</p>
   <div className={c.actions}><ActionButton variant="blue" type="submit" disabled={!doc.name||!doc.email||!doc.goal}>Review request</ActionButton></div>
  </form>}
 </section>;
}
