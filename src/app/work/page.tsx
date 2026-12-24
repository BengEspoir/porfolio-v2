import {Navigation} from "@/components/site/Navigation";
import {ProjectCard} from "@/components/site/ProjectCard";
import {Footer} from "@/components/site/HomeSections";
import {SiteMotion} from "@/components/site/Interactions";
import {projects} from "@/content/home";
import s from "@/components/site/site.module.css";
export default function WorkPage(){
 return <div className={s.site}><Navigation/><main className={[s.container,s.workPage].join(" ")}><p className={s.kicker}>SELECTED WORK</p><h1 data-be-reveal>Selected work</h1><div className={s.projectList}>{projects.map(p=><ProjectCard key={p.slug} project={p}/>)}</div></main><Footer/><SiteMotion/></div>;
}
