import type {SubmissionDocument} from "@/content/submission";
import {submissionHtml} from "@/content/submission-html";

/** The review and actual email use the same escaped HTML renderer.
 * No visitor-controlled raw HTML is accepted by the renderer.
 */
export function SubmissionSummary({document,mode="review"}:{document:SubmissionDocument;mode?:"review"|"email"}){
 return <div dangerouslySetInnerHTML={{__html:submissionHtml(document,mode)}}/>;
}
