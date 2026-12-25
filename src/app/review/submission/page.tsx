import type {Metadata} from "next";
import {InteriorPage,PageIntro} from "@/components/site/InteriorPage";
import {ReviewBriefCard} from "@/components/ui/ReviewBriefCard";
import {SubmissionSummary} from "@/components/ui/SubmissionSummary";
import {ActionButton} from "@/components/ui/ActionButton";
import type {SubmissionDocument} from "@/content/submission";
export const metadata:Metadata={title:"Submission design review",robots:{index:false,follow:false}};
const example:SubmissionDocument={kind:"consultation",scope:"Product design",stage:"A prototype",need:"UX audit",goal:"Help customers understand the available services and complete an inquiry without getting lost.",name:"Sample visitor",email:"visitor@example.com",message:"I’d like to discuss the first version and the best way to organize the experience."};
export default function SubmissionReviewPage(){
 return <InteriorPage><PageIntro eyebrow="DESIGN REVIEW" title="One request. Two experiences." intro="Sample information only. The website review and the actual inbox email use the same data, but have distinct visual compositions."/><div style={{display:"grid",gap:48,maxWidth:820,margin:"0 auto"}}><section><p style={{fontSize:12,fontWeight:700,color:"var(--be-action)",letterSpacing:".09em"}}>01 / VISITOR PREVIEW</p><h2>Review before sending.</h2><ReviewBriefCard document={example}/><div style={{marginTop:24}}><ActionButton href="/project-brief" variant="blue">Try the actual journey</ActionButton></div></section><section><p style={{fontSize:12,fontWeight:700,color:"var(--be-action)",letterSpacing:".09em"}}>02 / INBOX NOTIFICATION</p><h2>The email you receive.</h2><SubmissionSummary document={example}/></section><section><p style={{fontSize:12,fontWeight:700,color:"var(--be-action)",letterSpacing:".09em"}}>03 / DIRECT CONTACT</p><h2>Keep the conversation simple.</h2><p>The original three-field contact dialog is separate from the project brief.</p><ActionButton href="/contact?intent=message" variant="blue">Open contact form</ActionButton></section><p style={{fontSize:14,color:"var(--be-muted)"}}>Design preview only. No email has been sent and no consultation has been booked.</p></div></InteriorPage>;
}
