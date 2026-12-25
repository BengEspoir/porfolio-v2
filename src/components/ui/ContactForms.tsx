"use client";
import {useEffect,useRef,useState,type FormEvent} from "react";
import {useRouter} from "next/navigation";
import {contactOptions,publicContact} from "@/content/contact";
import type {SubmissionDocument} from "@/content/submission";
import {ActionButton} from "./ActionButton";
import {useSubmissionTransport} from "./useSubmissionTransport";
import p from "@/components/site/interior.module.css";
import c from "./contact-forms.module.css";
import d from "./directory.module.css";
type DirectKind="contact"|"hiring";
function DirectLinks({emailHref}:{emailHref?:string}){
 return <div className={c.direct}><p>Prefer to reach me directly?</p><div>{emailHref&&<ActionButton href={emailHref}>Email me</ActionButton>}<ActionButton href={publicContact.whatsapp}>WhatsApp</ActionButton><ActionButton href={publicContact.linkedin}>LinkedIn</ActionButton></div><small>No form is required.</small></div>;
}
function ContactDialog({kind,emailHref,onDismiss}:{kind:DirectKind;emailHref?:string;onDismiss:()=>void}){
 const dialog=useRef<HTMLDialogElement>(null),heading=useRef<HTMLHeadingElement>(null);
 const [name,setName]=useState(""),[email,setEmail]=useState(""),[message,setMessage]=useState(""),[website,setWebsite]=useState(""),[review,setReview]=useState(false);
 const {available,sending,sent,error,send,clearError}=useSubmissionTransport();
 useEffect(()=>{if(dialog.current&&!dialog.current.open)dialog.current.showModal();},[]);
 const hiring=kind==="hiring";
 const title=sent?"Message sent":review?"Review message":hiring?"Tell me about the role":"Send a message";
 const doc:SubmissionDocument={kind,scope:"",stage:"",need:"",goal:message,name,email,message:""};
 const focus=()=>requestAnimationFrame(()=>heading.current?.focus());
 function next(e:FormEvent<HTMLFormElement>){e.preventDefault();if(!name.trim()||!message.trim())return;clearError();setReview(true);focus();}
 async function submit(){if(await send(doc,website))focus();}
 return <dialog ref={dialog} className={c.dialog} aria-labelledby="contact-dialog-title" onClose={onDismiss} onCancel={e=>{e.preventDefault();if(!sending)dialog.current?.close();}}>
  <button className={c.close} type="button" disabled={sending} aria-label="Close contact form" onClick={()=>dialog.current?.close()}><span aria-hidden="true">×</span></button>
  <p className={c.kicker}>CONTACT · {hiring?"HIRING":"MESSAGE"}</p><h2 ref={heading} id="contact-dialog-title" tabIndex={-1}>{title}</h2>
  {sent?<div className={c.done}><p>Your message was accepted for email delivery. Thank you for reaching out.</p><ActionButton variant="blue" onClick={()=>dialog.current?.close()}>Done</ActionButton></div>:review?<div className={c.review}>
   <p className={c.intro}>Check your details before sending.</p>
   <dl className={c.simpleReview}><div><dt>Name</dt><dd>{name}</dd></div><div><dt>Email</dt><dd>{email}</dd></div><div><dt>Message</dt><dd>{message}</dd></div></dl>
   <p className={d.formNote} role="status">{available===null?"Checking email availability…":available?"This message goes directly to Beng Espoir.":"Email submission is not available here yet. You can use the direct contact links instead."}</p>
   {error&&<p role="alert" className={c.error}>{error}</p>}
   <div className={c.actions}><button type="button" disabled={sending} className={c.back} onClick={()=>{clearError();setReview(false);focus();}}>Edit details</button><ActionButton variant="blue" disabled={!available||sending} onClick={submit}>{sending?"Sending…":"Send message"}</ActionButton></div>
  </div>:<form onSubmit={next} className={c.form}>
   <p className={c.intro}>{hiring?"What would I work on, and who would I work with?":"What would you like to discuss?"}</p>
   <label className={d.briefField}>Name<input required autoComplete="name" maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label>
   <label className={d.briefField}>Email<input required type="email" autoComplete="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)}/></label>
   <label className={d.briefField}>Message<textarea required rows={4} maxLength={1500} value={message} onChange={e=>setMessage(e.target.value)}/></label>
   <div className={d.srOnly} aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={e=>setWebsite(e.target.value)}/></label></div>
   <p className={d.formNote}>Nothing is sent until you review and confirm your message.</p>
   <div className={c.actions}><ActionButton type="submit" variant="blue" disabled={!name.trim()||!email.trim()||!message.trim()}>Review message</ActionButton></div>
  </form>}
  {!sent&&<DirectLinks emailHref={emailHref}/>}
 </dialog>;
}
export function ContactForms({initialKind,emailHref,bookingEnabled=false}:{initialKind:DirectKind|null;emailHref?:string;bookingEnabled?:boolean}){
 const router=useRouter(),[kind,setKind]=useState<DirectKind|null>(initialKind);
 const dismiss=()=>{setKind(null);if(initialKind)router.replace("/contact",{scroll:false});};
 return <>
  <section className={p.contactGrid} aria-label="Contact options">{contactOptions.map((item,i)=><article key={item.title} className={p.contactCard} data-featured={i===1} data-be-reveal><h2>{item.title}</h2><p>{item.description}</p>{i===1?<ActionButton href={item.href} variant="light">{item.action}</ActionButton>:<ActionButton className={c.cardAction} variant="blue" onClick={()=>setKind(i===0?"hiring":"contact")}>{item.action}</ActionButton>}</article>)}</section>
  <DirectLinks emailHref={emailHref}/>
  <section className={c.cvShortcut} aria-label="CV requests"><div><h2>Looking for my CV?</h2><p>Share your contact details and the opportunity you have in mind.</p></div><ActionButton href="/request-cv" variant="blue">Request my CV</ActionButton></section>
  {bookingEnabled&&<section className={c.cvShortcut} aria-label="Consultation booking"><div><h2>Want to talk through a project?</h2><p>Choose an available time for a consultation.</p></div><ActionButton href="/consultation" variant="blue">Book a consultation</ActionButton></section>}
  {kind&&<ContactDialog key={kind} kind={kind} emailHref={emailHref} onDismiss={dismiss}/>}
 </>;
}
