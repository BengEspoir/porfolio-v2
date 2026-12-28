import type {Metadata} from "next";
import {publicMetadata} from "@/server/seo";
import {InteriorPage,PageIntro} from "@/components/site/InteriorPage";
import {ProjectBrief} from "@/components/ui/ProjectBrief";
import {configuredConsultationBookingUrl} from "@/content/consultation";
export const metadata:Metadata=publicMetadata("/project-brief","Project brief","Share a project brief with Beng Espoir and describe the product, project goals and design or engineering support you need.");
export const dynamic="force-dynamic";
export default function ProjectBriefPage(){const bookingEnabled=Boolean(configuredConsultationBookingUrl(process.env.PORTFOLIO_CONSULTATION_BOOKING_URL));return <InteriorPage><PageIntro eyebrow="PROJECT BRIEF" title="What are you working on?" intro="Choose the closest option. You can change direction before you send anything."/><ProjectBrief bookingEnabled={bookingEnabled}/></InteriorPage>;}
