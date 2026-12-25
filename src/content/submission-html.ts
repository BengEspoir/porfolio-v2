import {submissionTitles,type SubmissionDocument} from "./submission";

/** Shared email-safe markup. All untrusted strings are escaped; the template
 * contains no dynamic attributes, scripts, remote resources or user HTML.
 */
const ink="#171717",blue="#1769FF",paper="#F7F8F5",muted="#445064",soft="#E8EEFF";
const font="Arial, Helvetica, sans-serif";
const text="font-family:"+font+";color:"+ink+";margin:0;overflow-wrap:anywhere;word-break:break-word;";
const label=text+"color:"+muted+";font-size:11px;font-weight:700;line-height:16px;letter-spacing:.055em;text-transform:uppercase;";
const value=text+"font-size:16px;line-height:25px;font-weight:500;white-space:pre-wrap;";
const heading=text+"font-size:19px;font-weight:700;line-height:25px;letter-spacing:-.025em;margin-bottom:18px;";
const table="width:100%;border-collapse:separate;border-spacing:0;table-layout:fixed;";
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
const p=(content:string,style:string)=>'<p style="'+style+'">'+esc(content)+'</p>';
const section=(body:string,extra="")=>'<tr><td style="padding:24px 24px 0;'+extra+'">'+body+'</td></tr>';
const title=(s:string)=>'<p role="heading" aria-level="3" style="'+heading+'">'+esc(s)+'</p>';
const field=(name:string,v:string)=>'<tr><td style="padding:0 0 15px;vertical-align:top">'+p(name,label+"margin-bottom:4px;")+p(v,value)+'</td></tr>';
const box=(body:string,bg:string)=>'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="'+table+'background:'+bg+';border-radius:16px"><tbody><tr><td style="padding:18px">'+body+'</td></tr></tbody></table>';
const rows=(body:string)=>'<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="'+table+'"><tbody>'+body+'</tbody></table>';
export function submissionHtml(doc:SubmissionDocument,mode:"review"|"email"="review"){
 const consultation=doc.kind==="consultation";
 const details=doc.name||doc.email?rows((doc.name?field("Full name",doc.name):"")+(doc.email?field("Email address",doc.email):"")):p("Contact details will be added in the next step.",value+"color:"+muted+";font-size:14px;");
 return '<div data-component="submission-summary" style="max-width:620px;width:100%;margin:0 auto;box-sizing:border-box;font-family:'+font+'">'+
 '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="'+table+'background:#fff;border:1px solid #E2E6EC;border-radius:24px;overflow:hidden"><tbody>'+
 '<tr><td style="background:'+ink+';padding:20px 24px">'+p("BENG ESPOIR",text+"color:#fff;font-size:13px;font-weight:800;letter-spacing:.095em;")+p("Product design × Software engineering",text+"color:#B4CFFF;font-size:11px;line-height:17px;margin-top:5px;")+'</td></tr>'+
 '<tr><td style="background:'+blue+';padding:28px 24px 30px">'+p(mode==="review"?"REVIEW YOUR DETAILS":"PROJECT INQUIRY",label+"color:#fff;letter-spacing:.10em;margin-bottom:12px;")+p(submissionTitles[doc.kind],text+"font-size:32px;font-weight:800;line-height:36px;letter-spacing:-.04em;color:#fff;margin-bottom:12px;")+p(mode==="review"?"Check the information below before continuing.":"A new request from the portfolio.",text+"color:#fff;font-size:14px;line-height:21px;")+'</td></tr>'+
 section(title("01 / Project at a glance")+box(rows(field("Area of work",doc.scope)+field("Starting point",doc.stage)+field("Requested support",doc.need)),soft))+
 section(title("02 / What needs to change")+p(doc.goal,value+"padding:17px 18px;background:"+paper+";border-radius:16px;font-weight:400;")+(doc.message?.trim()?p("Additional information",label+"margin-top:18px;margin-bottom:6px;")+p(doc.message,value+"font-weight:400;"):""))+
 (consultation?section(title("03 / Consultation")+box(p("Meeting status",label+"color:#105DEA;margin-bottom:6px;")+p("Not booked yet",value+"font-weight:700;")+p("This is a consultation request, not a confirmed appointment.",text+"color:"+muted+";font-size:14px;line-height:21px;margin-top:6px;"),soft)):"")+
 section(title((consultation?"04":"03")+" / Contact details")+details,"padding-bottom:24px;")+
 '<tr><td style="background:'+ink+';padding:20px 24px">'+p("Good work starts with a clear conversation.",text+"color:#fff;font-size:15px;font-weight:700;line-height:22px;")+p("Beng Espoir · Portfolio",text+"color:#C4CCD8;font-size:12px;line-height:18px;margin-top:8px;")+'</td></tr></tbody></table></div>';
}
