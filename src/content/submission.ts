/** Shared submission model for the review screen and future transactional email.
 * No secrets, transport, booking claims or external requests in this module.
 */
import {isReadingRoomSlug,readingRooms} from "./reading-rooms";
export type SubmissionKind="quote"|"consultation"|"message"|"contact"|"hiring"|"cv"|"access";
export function isDirectSubmission(kind:SubmissionKind){return kind==="contact"||kind==="hiring"||kind==="cv"||kind==="access";}
export type SubmissionDocument={
 kind:SubmissionKind;
 scope:string;
 stage:string;
 need:string;
 goal:string;
 name?:string;
 email?:string;
 organization?:string;
 message?:string;
};
export const submissionTitles:Record<SubmissionKind,string>={
 quote:"Project quote request",consultation:"Consultation request",message:"Project inquiry",contact:"Direct message",hiring:"Hiring inquiry",cv:"CV request",access:"Private project access request"
};
export function submissionKind(followup:string):SubmissionKind{
 return followup==="Request a quote"?"quote":followup==="Request a consultation"?"consultation":"message";
}
export function submissionText(doc:SubmissionDocument):string{
 if(doc.kind==="access")return [submissionTitles.access,"","Project: "+(isReadingRoomSlug(doc.scope)?readingRooms[doc.scope].title:doc.scope),"Name: "+(doc.name??""),"Email: "+(doc.email??""),...(doc.organization?["Organization: "+doc.organization]:[]),"","Reason for access:",doc.goal,"","Access: Pending owner approval."].join("\n");
 if(doc.kind==="cv")return [submissionTitles.cv,"","Name: "+(doc.name??""),"Email: "+(doc.email??""),...(doc.organization?["Organization: "+doc.organization]:[]),"","Role or opportunity:",doc.goal].join("\n");
 if(isDirectSubmission(doc.kind))return [submissionTitles[doc.kind],"","Name: "+(doc.name??""),"Email: "+(doc.email??""),"","Message:",doc.goal].join("\n");
 return [submissionTitles[doc.kind],"","Scope: "+doc.scope,"Starting point: "+doc.stage,"Requested support: "+doc.need,"","Project goal:",doc.goal,...(doc.name?["","Name: "+doc.name]:[]),...(doc.email?["Email: "+doc.email]:[]),...(doc.message?.trim()?["","Additional information:",doc.message]:[]),...(doc.kind==="consultation"?["","Meeting: Not booked yet."]:[])].join("\n");
}

/** One source of truth for server and client form options. */
export const scopes=["Product design","Engineering","Both","Help me decide"] as const;
export const stages=["An idea","A prototype","A live product"] as const;
export const needs:Record<string,readonly string[]>={"Product design":["Research","UX audit","Prototype","Design system"],Engineering:["System design","Web or Android development","API integration","Testing and release"],Both:["Scope the first release","Review the current journey","Design and implementation","Technical planning"],"Help me decide":["Scope the first release","Review the current journey","Design and implementation","Technical planning"]};
export const followups=["Request a quote","Request a consultation","Send a message"] as const;
