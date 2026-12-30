import type {Metadata} from "next";
import {StudioShell,StudioIntro} from "@/components/templates/StudioShell";
import {TemplateCatalogue} from "@/components/templates/TemplateStudio";
import {noIndex} from "@/server/seo";
export const metadata:Metadata={title:"Template Studio",description:"Explore original website layouts for professionals, consultants and businesses.",robots:noIndex};
export default function TemplatesPage(){
 return <StudioShell><StudioIntro kicker="TEMPLATE STUDIO / EXPLORE" title="Start with a layout that fits." description="Choose a starting point for your next website. Explore original responsive concepts and see how each looks on different screen sizes."/><TemplateCatalogue/></StudioShell>;
}
