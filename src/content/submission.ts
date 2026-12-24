/** Shared submission model for the review screen and future transactional email.
 * No secrets, transport, booking claims or external requests in this module.
 */
export type SubmissionKind="quote"|"consultation"|"message";
export type SubmissionDocument={
 kind:SubmissionKind;
 scope:string;
 stage:string;
 need:string;
 goal:string;
 name?:string;
 email?:string;
 message?:string;
};
export const submissionTitles:Record<SubmissionKind,string>={
 quote:"Project quote request",consultation:"Consultation request",message:"Project inquiry"
};
export function submissionKind(followup:string):SubmissionKind{
 return followup==="Request a quote"?"quote":followup==="Request a consultation"?"consultation":"message";
}
export function submissionText(doc:SubmissionDocument):string{
 return [submissionTitles[doc.kind],"","Scope: "+doc.scope,"Starting point: "+doc.stage,"Requested support: "+doc.need,"","Project goal:",doc.goal,...(doc.name?["","Name: "+doc.name]:[]),...(doc.email?["Email: "+doc.email]:[]),...(doc.message?.trim()?["","Additional information:",doc.message]:[]),...(doc.kind==="consultation"?["","Meeting: Not booked yet."]:[])].join("\n");
}
