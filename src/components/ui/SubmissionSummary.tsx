import type {SubmissionDocument} from "@/content/submission";
import {submissionHtml} from "@/content/submission-html";

/** Inbox preview only. The on-site review uses ReviewBriefCard.
 * The renderer escapes every submitted value and controls its own markup.
 */
export function SubmissionSummary({document}:{document:SubmissionDocument}){
 return <div dangerouslySetInnerHTML={{__html:submissionHtml(document)}}/>;
}
