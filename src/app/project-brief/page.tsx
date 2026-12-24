import type {Metadata} from "next";
import {InteriorPage,PageIntro} from "@/components/site/InteriorPage";
import {ProjectBrief} from "@/components/ui/ProjectBrief";
export const metadata:Metadata={title:"Project brief — Beng Espoir"};
export default function ProjectBriefPage(){return <InteriorPage><PageIntro eyebrow="PROJECT BRIEF" title="What are you working on?" intro="Choose the closest option. You can change direction before you send anything."/><ProjectBrief/></InteriorPage>;}
