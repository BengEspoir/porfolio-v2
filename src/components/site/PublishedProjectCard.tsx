import {FeaturedProjectCard} from "@/components/ui/FeaturedProjectCard";
import {DirectoryProjectCard} from "@/components/ui/DirectoryProjectCard";
import {ProjectCard} from "./ProjectCard";
import {publicMediaHref} from "@/content/project-drafts";
import type {WorkRecord} from "@/content/work";
export function PublishedProjectCard({project:p,variant="featured"}:{project:WorkRecord;variant?:"featured"|"compact"}){
 if(!p.publishedDraft)return p.featured?<ProjectCard project={p.featured} variant={variant}/>:<DirectoryProjectCard project={p}/>;
 const m=p.publishedDraft.media;
 if(!m?.desktop)return <DirectoryProjectCard project={p}/>;
 return <FeaturedProjectCard href={"/work/"+p.slug} title={p.title} category={p.category} summary={p.summary} theme={p.featured?.tone??"dropam"} variant={variant} artwork={{desktop:publicMediaHref(p.slug,m.desktop),phone:m.mobile?publicMediaHref(p.slug,m.mobile):undefined}}/>;
}
