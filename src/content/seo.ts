import {workCatalog} from "./work";
import {originalInsights} from "./managed-insights";
import {expertiseDetails} from "./interior";
export const siteOrigin="https://bengespoir.vercel.app";
export const siteName="Beng Espoir";
export const homeTitle="Beng Espoir - Product Designer & Software Engineer";
export const homeDescription="Beng Espoir is a product designer and software engineer based in Yaoundé, Cameroon, working across user experience, design systems and web and mobile product development.";
export const publicPagePaths=["/","/about","/work","/insights","/process","/contact","/consultation","/project-brief","/request-cv","/privacy" ] as const;
export function intendedIndexPaths():string[]{
 return [...new Set([...publicPagePaths,...workCatalog.map(p=>"/work/"+p.slug),...originalInsights.map(p=>"/insights/"+p.slug),...Object.keys(expertiseDetails).map(s=>"/expertise/"+s)])];
}
export const canonicalUrl=(path:string)=>siteOrigin+(path.startsWith("/")?path:"/"+path);
export const socialImagePath="/social-preview-v1.png";
