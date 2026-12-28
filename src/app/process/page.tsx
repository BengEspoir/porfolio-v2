import type {Metadata} from "next";
import {publicMetadata} from "@/server/seo";
import {InteriorPage,PageIntro,NumberedRows} from "@/components/site/InteriorPage";
import {Action} from "@/components/site/Visuals";
import {ProjectCard} from "@/components/site/ProjectCard";
import {processSteps} from "@/content/interior";
import {projects} from "@/content/home";
import p from "@/components/site/interior.module.css";
export const metadata:Metadata=publicMetadata("/process","How I work","Explore Beng Espoir’s process from product research, prioritization and prototyping to software architecture, implementation and release.");
export default function ProcessPage(){
 return <InteriorPage><PageIntro eyebrow="PROCESS" title="How I work" intro="I work on the user journey and the system behind it together. A decision about what someone sees can change what the software needs to do, and the reverse is just as true." back={{href:"/#process",label:"Why work with me?"}}><Action href="/contact" blue>Discuss a project</Action></PageIntro><NumberedRows steps={processSteps} process/><section className={p.related}><h2 data-be-reveal>See a decision in context</h2><div className={p.relatedGrid}>{projects.filter(project=>project.slug==="agriculnet"||project.slug==="dropam").map(project=><ProjectCard key={project.slug} project={project} variant="compact"/>)}</div></section></InteriorPage>;
}
