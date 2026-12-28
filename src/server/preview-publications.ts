/** Preview rendering only; service-role reads are restricted to published snapshots. */
import {cache} from "react";
import {readStoreConfig} from "./submission-store";
import {validPublication,publicMediaHref,uploadedName,validSlug,type ProjectPublication} from "@/content/project-drafts";
import {workCatalog,directoryOrder,type WorkRecord} from "@/content/work";

function config(){
 if(process.env.VERCEL_ENV!=="preview")return null;
 const store=readStoreConfig(process.env);
 return store?.url==="https://xayoyhsvnqozorelxzia.supabase.co"?store:null;
}
export const getPreviewPublications=cache(async(slug:string|null=null):Promise<ProjectPublication[]>=>{
 const store=config();if(!store)return [];
 const res=await fetch(store.url+"/rest/v1/rpc/portfolio_owner_project_publications",{method:"POST",headers:{apikey:store.key,"Content-Type":"application/json"},body:JSON.stringify({p_slug:slug}),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000)});
 if(!res.ok)throw new Error("Preview publication data unavailable");
 const rows:unknown=await res.json();
 if(!Array.isArray(rows)||!rows.every(validPublication))throw new Error("Invalid published project data");
 return rows;
});
export async function portfolioWork():Promise<readonly WorkRecord[]>{
 const publications=await getPreviewPublications();
 if(!publications.length)return workCatalog;
 const make=(pub:ProjectPublication):WorkRecord=>{
  const d=pub.document,original=workCatalog.find(p=>p.slug===pub.slug);
  return {...original,slug:pub.slug,title:d.title,category:d.category,context:d.context,role:d.role,summary:d.summary,heading:d.heading,intro:d.intro,sections:d.sections,filters:d.filters,accent:d.accent,preview:d.media?.desktop?.name??d.preview,phone:d.media?.mobile?.name,website:d.website||undefined,featured:d.featured?original?.featured:undefined,casePresentation:original?.casePresentation,publishedDraft:d};
 };
 return [...workCatalog.map(p=>{const pub=publications.find(x=>x.slug===p.slug);return pub?make(pub):p;}),...publications.filter(pub=>!workCatalog.some(p=>p.slug===pub.slug)).map(make)];
}
export function featuredWork(records:readonly WorkRecord[]){
 return records.filter(p=>p.publishedDraft?p.publishedDraft.featured:Boolean(p.featured)).sort((a,b)=>(a.publishedDraft?.order??workCatalog.findIndex(p=>p.slug===a.slug)+1)-(b.publishedDraft?.order??workCatalog.findIndex(p=>p.slug===b.slug)+1)||a.slug.localeCompare(b.slug));
}
export function orderedDirectory(records:readonly WorkRecord[]){
 return [...records].sort((a,b)=>(a.publishedDraft?.order??directoryOrder.indexOf(a.slug)+1)-(b.publishedDraft?.order??directoryOrder.indexOf(b.slug)+1)||a.slug.localeCompare(b.slug));
}
/** Only an exact image reference contained in the current published snapshot can be served. */
export async function publishedImage(slug:string,name:string):Promise<Response|null>{
 const store=config();if(!store||!validSlug(slug)||!uploadedName(name))return null;
 const publication=(await getPreviewPublications(slug)).find(x=>x.slug===slug);
 const m=publication?.document.media;
 if(!m||![m.desktop,m.mobile,...m.gallery].some(ref=>ref?.source==="uploaded"&&ref.name===name))return null;
 const res=await fetch(store.url+"/storage/v1/object/authenticated/portfolio-draft-media/preview/"+slug+"/"+name,{headers:{apikey:store.key},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(15000)});
 if(!res.ok||!res.body)return null;
 const type=name.endsWith(".png")?"image/png":name.endsWith(".jpg")?"image/jpeg":"image/webp";
 return new Response(res.body,{headers:{"Content-Type":type,"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'; sandbox"}});
}
