import type {FeaturedProject} from "@/content/home";
import {FeaturedProjectCard} from "@/components/ui/FeaturedProjectCard";

/** Data adapter only. All homepage, work and review cards share the same
 * rendered component, with independent artwork, text and glass layers. */
export function ProjectCard({project:p,variant="featured"}:{project:FeaturedProject;variant?:"featured"|"compact"}){
 return <FeaturedProjectCard variant={variant} href={"/work/"+p.slug} title={p.title} category={p.category} summary={p.summary} theme={p.tone}
  artwork={{desktop:"/media/"+p.asset+"-desktop.webp",phone:"/media/"+p.asset+"-phone.webp",secondary:"/media/"+p.asset+"-secondary.webp",extra:p.asset==="agriculnet"?"/media/agriculnet-extra.webp":undefined}}/>;
}
