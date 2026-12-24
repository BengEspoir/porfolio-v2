import type {Metadata} from "next";
import {InteriorPage,PageIntro} from "@/components/site/InteriorPage";
import {SubmissionSummary} from "@/components/ui/SubmissionSummary";
import type {SubmissionDocument} from "@/content/submission";
export const metadata:Metadata={title:"Submission design review — Beng Espoir",robots:{index:false,follow:false}};
const example:SubmissionDocument={kind:"consultation",scope:"Product design",stage:"An idea",need:"UX audit",goal:"Help customers understand the available services and complete an inquiry without getting lost.",name:"Sample visitor",email:"visitor@example.com",message:"I’d like to discuss the first version and the best way to organize the experience."};
export default function SubmissionReviewPage(){
 return <InteriorPage><PageIntro eyebrow="DESIGN REVIEW" title="Branded submissions" intro="Sample information only. This is the reusable design used to review a request before sending; the email version uses the same component."/><SubmissionSummary document={example} mode="email"/><p style={{maxWidth:620,margin:"18px auto 0",fontSize:14,lineHeight:1.6,color:"var(--be-muted)"}}>Preview only. No email has been sent and no consultation has been booked.</p></InteriorPage>;
}
