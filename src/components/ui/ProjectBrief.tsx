"use client";
import {useRef,useState,type FormEvent} from "react";
import {SourceIcon} from "./SourceIcon";
import {whatsappMessage} from "@/content/contact";
import {SubmissionSummary} from "./SubmissionSummary";
import {submissionKind,submissionText,type SubmissionDocument} from "@/content/submission";
import d from "./directory.module.css";
const scopes=["Product design","Engineering","Both","Help me decide"];
const stages=["An idea","A prototype","A live product"];
const needs:Record<string,string[]>={"Product design":["Research","UX audit","Prototype","Design system"],Engineering:["System design","Web or Android development","API integration","Testing and release"],Both:["Scope the first release","Review the current journey","Design and implementation","Technical planning"],"Help me decide":["Scope the first release","Review the current journey","Design and implementation","Technical planning"]};
const followups=["Request a quote","Request a consultation","Send a message"];
export function ProjectBrief(){
 const [step,setStep]=useState(1),[scope,setScope]=useState(""),[stage,setStage]=useState(""),[need,setNeed]=useState(""),[goal,setGoal]=useState(""),[followup,setFollowup]=useState(""),[name,setName]=useState(""),[email,setEmail]=useState(""),[message,setMessage]=useState("");
 const heading=useRef<HTMLHeadingElement>(null);
 const move=(next:number)=>{setStep(next);requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}));};
 const document:SubmissionDocument={kind:submissionKind(followup),scope,stage,need,goal,name,email,message};
 const details=step===7,review=step===8;
 const title=["Where do you need help?","Where are you starting?","What do you need?","What should change for users?","How should we continue?","Check your brief"][step-1]??(details?followup:"Message prepared");
 const choices=step===1?scopes:step===2?stages:step===3?needs[scope]??needs.Both:step===5?followups:null;
 const selected=step===1?scope:step===2?stage:step===3?need:followup;
 const choose=(value:string)=>{if(step===1){if(scope!==value)setNeed("");setScope(value);}else if(step===2)setStage(value);else if(step===3)setNeed(value);else setFollowup(value);};
 const next=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();if(step===4&&!goal.trim())return;if(step===7&&!name.trim())return;move(step+1);};
 const draft=submissionText(document);
 return <section className={d.briefPanel} data-component="project-brief">
  <p className={d.briefStep}>{step<=6?"STEP "+step+" OF 6":details?"CONTACT DETAILS":"MESSAGE REVIEW"}</p>
  {step<=6&&<div className={d.briefProgress} aria-label={"Step "+step+" of 6"}>{Array.from({length:6},(_,i)=><i key={i} data-completed={i<step}/>)}</div>}
  <h2 ref={heading} tabIndex={-1}>{title}</h2>
  <form onSubmit={next} key={step}>
   {choices&&<fieldset className={d.briefChoices}><legend className={d.srOnly}>{title}</legend>{choices.map(value=><label key={value} data-selected={selected===value}><input type="radio" name={"step-"+step} checked={selected===value} required onChange={()=>choose(value)}/><span>{value}</span></label>)}</fieldset>}
   {step===4&&<label className={d.briefField}>Describe the goal<textarea required maxLength={1500} rows={5} value={goal} onChange={e=>setGoal(e.target.value)} placeholder="Help a visitor find the right service."/></label>}
   {step===6&&<SubmissionSummary document={{...document,name:undefined,email:undefined,message:undefined}}/>}
   {details&&<div className={d.briefFields}><label className={d.briefField}>Name<input required autoComplete="name" maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label><label className={d.briefField}>Email<input type="email" required autoComplete="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)}/></label><label className={d.briefField}>Message (optional)<textarea rows={4} maxLength={1000} value={message} onChange={e=>setMessage(e.target.value)}/></label><p className={d.formNote}>Your details stay on this page until you choose to open WhatsApp. Nothing is sent automatically.</p></div>}
   {review?<><p className={d.formNote}>Review your branded request below. Nothing has been submitted or stored. Email delivery and booking are not yet connected; the WhatsApp draft remains available during this preview.</p><SubmissionSummary document={document}/><div className={d.briefActions}><button type="button" className={d.secondaryButton} onClick={()=>move(6)}>Edit brief</button><button type="button" className={d.secondaryButton} onClick={()=>move(7)}>Edit details</button><a className={d.primaryButton} href={whatsappMessage(draft)} target="_blank" rel="noreferrer">Open WhatsApp <SourceIcon name="arrow-right"/></a></div><button type="button" className={d.resetBrief} onClick={()=>{setScope("");setStage("");setNeed("");setGoal("");setFollowup("");setName("");setEmail("");setMessage("");move(1);}}>Start a new brief</button></>:<div className={d.briefActions}>{step>1&&<button type="button" className={d.secondaryButton} onClick={()=>move(step-1)}>Back</button>}<button className={d.primaryButton} type="submit" disabled={Boolean(choices&&!selected)||step===4&&!goal.trim()}>{step===6?"Add contact details":details?"Review message":"Continue"} <SourceIcon name="arrow-right"/></button></div>}
  </form>
 </section>;
}
