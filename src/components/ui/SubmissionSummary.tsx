import type {CSSProperties,ReactNode} from "react";
import {submissionTitles,type SubmissionDocument} from "@/content/submission";

/** Email-compatible, native text design. Render the same React component
 * for the review page or a future transactional HTML email. No image-only
 * fields, remote fonts, CSS modules, JavaScript or user-supplied HTML required.
 */
const ink="#171717",blue="#1769FF",paper="#F7F8F5",muted="#445064",soft="#E8EEFF";
const font="Arial, Helvetica, sans-serif";
const text:CSSProperties={fontFamily:font,color:ink,margin:0,overflowWrap:"anywhere",wordBreak:"break-word"};
const label:CSSProperties={...text,color:muted,fontSize:11,fontWeight:700,lineHeight:"16px",letterSpacing:".055em",textTransform:"uppercase"};
const value:CSSProperties={...text,fontSize:16,lineHeight:"25px",fontWeight:500,whiteSpace:"pre-wrap"};
const sectionHeading:CSSProperties={...text,fontSize:19,fontWeight:700,lineHeight:"25px",letterSpacing:"-.025em",marginBottom:18};
const sectionCell:CSSProperties={padding:"24px 24px 0"};
const table:CSSProperties={width:"100%",borderCollapse:"separate",borderSpacing:0,tableLayout:"fixed"};
function Field({name,children}:{name:string;children:ReactNode}){
 return <tr><td style={{padding:"0 0 15px",verticalAlign:"top"}}><p style={{...label,marginBottom:4}}>{name}</p><p style={value}>{children}</p></td></tr>;
}
export function SubmissionSummary({document:doc,mode="review"}:{document:SubmissionDocument;mode?:"review"|"email"}){
 const title=submissionTitles[doc.kind],hasContact=Boolean(doc.name||doc.email);
 return <div data-component="submission-summary" style={{maxWidth:620,width:"100%",margin:"0 auto",boxSizing:"border-box",fontFamily:font}}>
  <table role="presentation" width="100%" cellPadding={0} cellSpacing={0} style={{...table,background:"#FFFFFF",borderRadius:24,overflow:"hidden",border:"1px solid #E2E6EC"}}>
   <tbody>
    <tr><td style={{background:ink,padding:"20px 24px"}}>
     <p style={{...text,color:"#FFFFFF",fontSize:13,fontWeight:800,letterSpacing:".095em"}}>BENG ESPOIR</p>
     <p style={{...text,color:"#B4CFFF",fontSize:11,lineHeight:"17px",marginTop:5}}>Product design × Software engineering</p>
    </td></tr>
    <tr><td style={{background:blue,padding:"28px 24px 30px"}}>
     <p style={{...label,color:"#FFFFFF",letterSpacing:".10em",marginBottom:12}}>{mode==="review"?"REVIEW YOUR DETAILS":"PROJECT INQUIRY"}</p>
     <p style={{...text,fontSize:32,fontWeight:800,lineHeight:"36px",letterSpacing:"-.04em",color:"#FFFFFF",marginBottom:12}}>{title}</p>
     <p style={{...text,color:"#FFFFFF",fontSize:14,lineHeight:"21px"}}>{mode==="review"?"Check the information below before continuing.":"A new request from the portfolio."}</p>
    </td></tr>
    <tr><td style={sectionCell}>
     <p role="heading" aria-level={3} style={sectionHeading}>01 / Project at a glance</p>
     <table role="presentation" style={{...table,background:soft,borderRadius:16}} cellPadding={0} cellSpacing={0}><tbody><tr><td style={{padding:"18px 18px 3px"}}>
      <table role="presentation" style={table} cellPadding={0} cellSpacing={0}><tbody>
       <Field name="Area of work">{doc.scope}</Field><Field name="Starting point">{doc.stage}</Field><Field name="Requested support">{doc.need}</Field>
      </tbody></table>
     </td></tr></tbody></table>
    </td></tr>
    <tr><td style={sectionCell}>
     <p role="heading" aria-level={3} style={sectionHeading}>02 / What needs to change</p>
     <p style={{...value,padding:"17px 18px",background:paper,borderRadius:16,fontWeight:400}}>{doc.goal}</p>
     {doc.message?.trim()&&<><p style={{...label,marginTop:18,marginBottom:6}}>Additional information</p><p style={{...value,fontWeight:400}}>{doc.message}</p></>}
    </td></tr>
    {doc.kind==="consultation"&&<tr><td style={sectionCell}>
     <p role="heading" aria-level={3} style={sectionHeading}>03 / Consultation</p>
     <table role="presentation" style={{...table,background:soft,borderRadius:16}} cellPadding={0} cellSpacing={0}><tbody><tr><td style={{padding:"17px 18px"}}>
      <p style={{...label,color:"#105DEA",marginBottom:6}}>Meeting status</p>
      <p style={{...value,fontWeight:700}}>Not booked yet</p>
      <p style={{...text,color:muted,fontSize:14,lineHeight:"21px",marginTop:6}}>Choose an available date and time through the booking calendar when scheduling is connected.</p>
     </td></tr></tbody></table>
    </td></tr>}
    <tr><td style={{...sectionCell,paddingBottom:24}}>
     <p role="heading" aria-level={3} style={sectionHeading}>{doc.kind==="consultation"?"04":"03"} / Contact details</p>
     {hasContact?<table role="presentation" style={table} cellPadding={0} cellSpacing={0}><tbody>{doc.name&&<Field name="Full name">{doc.name}</Field>}{doc.email&&<Field name="Email address">{doc.email}</Field>}</tbody></table>:<p style={{...value,color:muted,fontSize:14}}>Contact details will be added in the next step.</p>}
    </td></tr>
    <tr><td style={{background:ink,padding:"20px 24px"}}>
     <p style={{...text,color:"#FFFFFF",fontSize:15,fontWeight:700,lineHeight:"22px"}}>Good work starts with a clear conversation.</p>
     <p style={{...text,color:"#C4CCD8",fontSize:12,lineHeight:"18px",marginTop:8}}>Beng Espoir · Portfolio</p>
    </td></tr>
   </tbody>
  </table>
 </div>;
}
