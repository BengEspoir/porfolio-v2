"use client";
import {useEffect,useRef,useState,type FormEvent} from "react";
import {SourceIcon} from "./SourceIcon";
import {SubmissionSummary} from "./SubmissionSummary";
import {submissionKind,scopes,stages,needs,followups,type SubmissionDocument} from "@/content/submission";
import d from "./directory.module.css";
export function ProjectBrief(){
 const [step,setStep]=useState(1),[scope,setScope]=useState(""),[stage,setStage]=useState(""),[need,setNeed]=useState(""),[goal,setGoal]=useState(""),[followup,setFollowup]=useState(""),[name,setName]=useState(""),[email,setEmail]=useState(""),[message,setMessage]=useState("");
 const heading=useRef<HTMLHeadingElement>(null);
 const [available,setAvailable]=useState<boolean|null>(null),[sending,setSending]=useState(false),[sent,setSent]=useState(false),[error,setError]=useState(""),[website,setWebsite]=useState("");
 const busy=useRef(false),request=useRef<{signature:string;id:string}|null>(null);
 useEffect(()=>{
  let active=true;
  fetch("/api/project-brief",{cache:"no-store"}).then(r=>r.json()).then(v=>{if(active)setAvailable(v.available===true);}).catch(()=>{if(active)setAvailable(false);});
  return()=>{active=false;};
 },[]);

 const move=(next:number)=>{setError("");setStep(next);requestAnimationFrame(()=>heading.current?.focus({preventScroll:true}));};
 const document:SubmissionDocument={kind:submissionKind(followup),scope,stage,need,goal,name,email,message};
 const details=step===7,review=step===8;
 const title=sent?"Request sent":["Where do you need help?","Where are you starting?","What do you need?","What should change for users?","How should we continue?","Check your brief"][step-1]??(details?followup:"Message prepared");
 const choices=step===1?scopes:step===2?stages:step===3?needs[scope]??needs.Both:step===5?followups:null;
 const selected=step===1?scope:step===2?stage:step===3?need:followup;
 const choose=(value:string)=>{if(step===1){if(scope!==value)setNeed("");setScope(value);}else if(step===2)setStage(value);else if(step===3)setNeed(value);else setFollowup(value);};
 const next=(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();if(step===4&&!goal.trim())return;if(step===7&&!name.trim())return;move(step+1);};
 async function submitRequest(){
  if(!available||busy.current||sent)return;
  busy.current=true;setSending(true);setError("");
  const signature=JSON.stringify(document);
  try{
   if(!request.current||request.current.signature!==signature)request.current={signature,id:crypto.randomUUID()};
   const response=await fetch("/api/project-brief",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...document,website,requestId:request.current.id})});
   const result=await response.json();
   if(!response.ok||result.ok!==true){setError(typeof result.error==="string"?result.error:"Email could not be sent. Please try again.");return;}
   setSent(true);requestAnimationFrame(()=>heading.current?.focus());
  }catch{setError("Sending could not be confirmed. Please retry the same request.");}
  finally{busy.current=false;setSending(false);}
 }
 function reset(){request.current=null;setSent(false);setScope("");setStage("");setNeed("");setGoal("");setFollowup("");setName("");setEmail("");setMessage("");setWebsite("");move(1);}

 return <section className={d.briefPanel} data-component="project-brief">
  <p className={d.briefStep}>{step<=6?"STEP "+step+" OF 6":details?"CONTACT DETAILS":"MESSAGE REVIEW"}</p>
  {step<=6&&<div className={d.briefProgress} aria-label={"Step "+step+" of 6"}>{Array.from({length:6},(_,i)=><i key={i} data-completed={i<step}/>)}</div>}
  <h2 ref={heading} tabIndex={-1}>{title}</h2>
  <form onSubmit={next} key={step}>
   {choices&&<fieldset className={d.briefChoices}><legend className={d.srOnly}>{title}</legend>{choices.map(value=><label key={value} data-selected={selected===value}><input type="radio" name={"step-"+step} checked={selected===value} required onChange={()=>choose(value)}/><span>{value}</span></label>)}</fieldset>}
   {step===4&&<label className={d.briefField}>Describe the goal<textarea required maxLength={1500} rows={5} value={goal} onChange={e=>setGoal(e.target.value)} placeholder="Help a visitor find the right service."/></label>}
   {step===6&&<SubmissionSummary document={{...document,name:undefined,email:undefined,message:undefined}}/>}
   {details&&<div className={d.briefFields}><label className={d.briefField}>Name<input required autoComplete="name" maxLength={100} value={name} onChange={e=>setName(e.target.value)}/></label><label className={d.briefField}>Email<input type="email" required autoComplete="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)}/></label><label className={d.briefField}>Message (optional)<textarea rows={4} maxLength={1000} value={message} onChange={e=>setMessage(e.target.value)}/></label><div className={d.srOnly} aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={website} onChange={e=>setWebsite(e.target.value)}/></label></div><p className={d.formNote}>Your details are sent to Beng Espoir by email only when you choose Send request. Nothing is sent automatically.</p></div>}
   {review?<><p className={d.formNote} role="status">{sent?(document.kind==="consultation"?"Your consultation request was accepted for email delivery. No meeting has been booked.":"Your request was accepted for email delivery."):"Review your branded request below. Your information is not sent until you choose Send request."}</p><SubmissionSummary document={document}/>{!sent&&<><p className={d.formNote} role="status">{available===null?"Checking email availability…":available?"Your request will be sent directly to Beng Espoir’s inbox.":"Email submission is not available in this deployment yet."}</p>{error&&<p role="alert" className={d.formNote}>{error}</p>}<div className={d.briefActions}><button type="button" className={d.secondaryButton} disabled={sending} onClick={()=>move(6)}>Edit brief</button><button type="button" className={d.secondaryButton} disabled={sending} onClick={()=>move(7)}>Edit details</button><button type="button" className={d.primaryButton} disabled={!available||sending} onClick={submitRequest}>{sending?"Sending…":"Send request"} <SourceIcon name="arrow-right"/></button></div></>}<button type="button" className={d.resetBrief} disabled={sending} onClick={reset}>Start a new brief</button></>:<div className={d.briefActions}>{step>1&&<button type="button" className={d.secondaryButton} onClick={()=>move(step-1)}>Back</button>}<button className={d.primaryButton} type="submit" disabled={Boolean(choices&&!selected)||step===4&&!goal.trim()}>{step===6?"Add contact details":details?"Review message":"Continue"} <SourceIcon name="arrow-right"/></button></div>}
  </form>
 </section>;
}
