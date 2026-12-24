import type {CaseStory} from "@/content/case-stories";
import styles from "./case-evidence.module.css";

/** A small recruiter-first evidence summary, not a second design system. */
export function CaseEvidence({story}:{story:CaseStory}){
 return <dl className={styles.summary} aria-label="Project at a glance" data-component="case-evidence">
  {[
   ["My contribution",story.scope],
   ["Project status",story.status],
   ["Evidence",story.evidence]
  ].map(([label,value])=><div key={label} data-be-reveal><dt>{label}</dt><dd>{value}</dd></div>)}
 </dl>;
}
export function EvidenceBoundary({children}:{children:string}){
 return <aside className={styles.boundary} data-be-reveal aria-label="Evidence and limitations"><h2>Evidence and limitations</h2><p>{children}</p></aside>;
}
