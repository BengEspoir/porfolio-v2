import {isDirectSubmission,submissionTitles,type SubmissionDocument} from "./submission";
import {isReadingRoomSlug,readingRooms} from "./reading-rooms";

/** Separate inbox design: conservative email tables and inline styles.
 * User-supplied content is escaped; no remote assets or scripts are required.
 */
const ink="#171717",blue="#105DEA",paper="#F7F8F5",muted="#445064",soft="#E6EEFF";
const font="Arial, Helvetica, sans-serif";
const base="font-family:"+font+";color:"+ink+";margin:0;overflow-wrap:anywhere;word-break:break-word;";
const label=base+"color:"+muted+";font-size:11px;font-weight:bold;line-height:16px;letter-spacing:1px;text-transform:uppercase;";
const value=base+"font-size:16px;line-height:25px;white-space:pre-wrap;";
const table="width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;";
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
const p=(s:string,style:string)=>'<p style="'+style+'">'+esc(s)+'</p>';
const field=(name:string,v:string)=>p(name,label+"margin-bottom:5px;")+p(v,value+"font-weight:bold;margin-bottom:18px;");
const heading=(n:string,s:string)=>p(n+" /",label+"color:"+blue+";margin-bottom:6px;")+p(s,base+"font-size:24px;font-weight:bold;line-height:29px;letter-spacing:-.7px;margin-bottom:16px;");
const section=(body:string,bg="#fff")=>'<tr><td style="padding:27px 28px;background:'+bg+'">'+body+'</td></tr>';
const box=(body:string,bg:string)=>'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="'+table+'background:'+bg+';border-radius:14px"><tbody><tr><td style="padding:19px 20px">'+body+'</td></tr></tbody></table>';
export function submissionHtml(doc:SubmissionDocument){
 const direct=isDirectSubmission(doc.kind),consultation=doc.kind==="consultation";
 const title=submissionTitles[doc.kind];
 const identity='<table role="presentation" cellpadding="0" cellspacing="0"><tbody><tr><td style="width:34px;height:34px;border-radius:17px;background:#1769FF;text-align:center;color:white;font-family:'+font+';font-size:24px;font-weight:bold">E</td><td style="padding-left:10px;color:white;font-family:'+font+';font-size:15px;font-weight:bold;letter-spacing:1px">BENG ESPOIR</td></tr></tbody></table>';
 const cover='<tr><td style="background:'+ink+';padding:28px 28px 32px;border-top:7px solid #1769FF">'+identity+p("PORTFOLIO / NEW SUBMISSION",label+"color:#B4CFFF;margin-top:28px;margin-bottom:9px;")+p(title,base+"font-size:38px;font-weight:bold;line-height:41px;letter-spacing:-1.5px;color:white;margin-bottom:14px;")+p(doc.name?"From "+doc.name:"A new conversation starts here.",base+"font-size:15px;line-height:23px;color:#DDE6F4;")+'</td></tr>';
 const contact=section(heading(direct?"02":consultation?"04":"03","Contact details.")+field("Name",doc.name??"")+p("Email",label+"margin-bottom:5px;")+p(doc.email??"",value+"font-weight:bold;"),paper);
 const content=direct?section(heading("01",doc.kind==="access"?"Reason for access.":doc.kind==="cv"?"Role or opportunity.":"Message.")+box(p(doc.goal,value),soft)+(doc.kind==="access"?field("Project",isReadingRoomSlug(doc.scope)?readingRooms[doc.scope].title:doc.scope)+p("Pending owner approval. No access has been granted.",value):"")+((doc.kind==="cv"||doc.kind==="access")&&doc.organization?field("Organization",doc.organization):""))+contact:
 section(heading("01","The project.")+box(field("Area of work",doc.scope)+field("Starting point",doc.stage)+p("Support needed",label+"margin-bottom:5px;")+p(doc.need,value+"font-weight:bold;"),paper))+
 section(heading("02","What should change?")+box(p(doc.goal,value+"font-size:18px;line-height:28px;"),soft)+(doc.message?.trim()?p("Additional information",label+"margin-top:20px;margin-bottom:7px;")+p(doc.message,value):""))+
 (consultation?section(heading("03","Consultation.")+box(p("Not booked yet",base+"color:"+blue+";font-size:18px;line-height:25px;font-weight:bold;margin-bottom:7px;")+p("This is a consultation request. No date or time has been confirmed.",value),soft)):"")+contact;
 const footer='<tr><td style="background:'+ink+';padding:24px 28px">'+p("Reply to this email to continue the conversation.",base+"font-size:15px;font-weight:bold;line-height:22px;color:white;")+p("Beng Espoir · Product design × Software engineering",base+"font-size:12px;line-height:18px;color:#B4CFFF;margin-top:9px;")+'</td></tr>';
 return '<div data-component="submission-summary" style="max-width:620px;width:100%;margin:0 auto;font-family:'+font+';background:'+paper+'"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="'+table+'background:white;border-radius:20px;overflow:hidden"><tbody>'+cover+content+footer+'</tbody></table></div>';
}
