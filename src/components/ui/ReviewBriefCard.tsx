import Image from "next/image";
import type {ReactNode} from "react";
import {submissionTitles,type SubmissionDocument} from "@/content/submission";
import r from "./submission-review.module.css";

function SectionTitle({number,title,edit,onEdit}:{number:string;title:string;edit?:string;onEdit?:()=>void}){
 return <div className={r.sectionHead}><div><p className={r.sectionIndex}>{number} /</p><h4>{title}</h4></div>{edit&&onEdit&&<button type="button" className={r.edit} aria-label={edit} onClick={onEdit}>Edit</button>}</div>;
}
function Tile({index,label,children}:{index:string;label:string;children:ReactNode}){
 return <div className={r.tile}><span className={r.tileIndex} aria-hidden="true">{index}</span><dt>{label}</dt><dd>{children}</dd></div>;
}
export function ReviewBriefCard({document:doc,onEdit,complete=false}:{document:SubmissionDocument;onEdit?:(step:number)=>void;complete?:boolean}){
 const consultation=doc.kind==="consultation",hasDetails=Boolean(doc.name&&doc.email);
 const edit=(step:number)=>onEdit?()=>onEdit(step):undefined;
 const headline=doc.kind==="consultation"?["Consultation","request."]:doc.kind==="quote"?["Project","quote."]:["Project","inquiry."];
 const initials=(doc.name??"").trim().split(/\s+/).slice(0,2).map(s=>Array.from(s)[0]??"").join("").toUpperCase();
 return <article className={r.sheet} aria-label={submissionTitles[doc.kind]+" review"} data-component="review-brief-card">
  <header className={r.cover}>
   <div className={r.identity}><span className={r.brandMark} aria-hidden="true">E</span><Image src="/media/wordmark.webp" width={748} height={94} alt="Beng Espoir" unoptimized/></div>
   <div className={r.coverGrid}>
    <div className={r.coverCopy}><p className={r.coverKicker}>{complete?"REQUEST PREPARED":"YOUR PROJECT BRIEF"}</p><h3>{headline[0]}<br/>{headline[1]}</h3><p className={r.coverText}>A clear starting point for our next conversation.</p><span className={r.coverPill}>{complete?"Email accepted for delivery":"Review before sending"}</span></div>
    <div className={r.coverArt} aria-hidden="true"><div className={r.orb}/><div className={r.orbit}/><Image src="/media/about-portrait.webp" alt="" width={768} height={768} unoptimized className={r.coverPortrait}/></div>
   </div>
  </header>
  <div className={r.content}>
   <section className={r.block}><SectionTitle number="01" title="The project." edit="Edit project choices" onEdit={edit(1)}/>
    <dl className={r.tiles}><Tile index="01" label="Area of work">{doc.scope}</Tile><Tile index="02" label="Starting point">{doc.stage}</Tile><Tile index="03" label="Support needed">{doc.need}</Tile></dl>
   </section>
   <section className={r.block}><SectionTitle number="02" title="What should change?" edit="Edit project goal" onEdit={edit(4)}/>
    <div className={r.goal}><span aria-hidden="true" className={r.quoteMark}>“</span><p>{doc.goal}</p></div>
    {doc.message?.trim()&&<div className={r.extra}><span>Additional information</span><p>{doc.message}</p></div>}
   </section>
   <section className={r.block}><SectionTitle number="03" title={consultation?"The next conversation.":"How we’ll continue."} edit="Edit follow-up choice" onEdit={edit(5)}/>
    <div className={r.nextCard}><div className={r.nextArt} aria-hidden="true"><span>{consultation?"↗":"→"}</span></div><div className={r.nextCopy}><h5>{consultation?"Discovery conversation":submissionTitles[doc.kind]}</h5><p>{consultation?"Not booked yet":"Email request"}</p><small>{consultation?"No date or time is confirmed. Complete a separate booking to confirm an appointment.":"Your request will be reviewed by Beng Espoir."}</small></div></div>
   </section>
   {hasDetails?<section className={r.block}><SectionTitle number="04" title="Your details." edit="Edit contact details" onEdit={edit(7)}/><div className={r.person}><span className={r.initials} aria-hidden="true">{initials}</span><div><p>{doc.name}</p><span>{doc.email}</span></div></div></section>:<p className={r.detailHint}>You’ll add your contact details in the next step.</p>}
  </div>
  <footer className={r.sheetFooter}><span aria-hidden="true" className={r.footerMark}>E</span><p>Product design <span>×</span> Software engineering</p></footer>
 </article>;
}
