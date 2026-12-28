export const projectContexts=["professional","academic","independent"] as const;
export const projectFilters=["mobile-apps","saas","dashboards","web"] as const;
export type MediaRef={source:"bundled"|"uploaded";name:string};
export type DraftGalleryImage=MediaRef&{alt:string;label:string;caption:string;kind:"desktop"|"mobile";width?:number;height?:number;group?:"mobile"|"web"|"dashboard"|"ios"|"android";phase?:"onboarding"|"trading"};
export type DraftMedia={desktop:MediaRef|null;mobile:MediaRef|null;gallery:DraftGalleryImage[]};
export type ProjectDraft={media?:DraftMedia;title:string;category:string;context:typeof projectContexts[number];role:string;summary:string;heading:string;intro:string;sections:{title:string;copy:string}[];filters:typeof projectFilters[number][];featured:boolean;order:number;preview:string;phone:string;website:string;accent:string};
export type DraftRow={slug:string;document:ProjectDraft;revision:number;archived:boolean;updatedAt:string};
export type DraftSeed={slug:string;document:ProjectDraft;galleryCount:number;existing:boolean};
export const validSlug=(s:unknown):s is string=>typeof s==="string"&&s.length<=80&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
export function emptyProject():ProjectDraft{return {title:"",category:"",context:"independent",role:"",summary:"",heading:"",intro:"",sections:[],filters:["web"],featured:false,order:100,preview:"",phone:"",website:"",accent:"#1769FF"};}
const str=(v:unknown,n:number,required=false)=>typeof v==="string"&&v.length<=n&&(!required||Boolean(v.trim()))&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v);
const media=(v:unknown)=>typeof v==="string"&&(v===""||/^[a-zA-Z0-9_-]+\.(webp|png|jpg|jpeg|avif)$/.test(v))&&v.length<=180;
export const uploadedName=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(png|jpg|webp)$/.test(v);
export function validMediaRef(v:unknown):v is MediaRef{
 if(!v||typeof v!=="object"||Array.isArray(v))return false;const x=v as Record<string,unknown>;
 return x.source==="uploaded"?uploadedName(x.name):x.source==="bundled"&&media(x.name)&&Boolean(x.name);
}
export function validDraftMedia(v:unknown):v is DraftMedia{
 if(!v||typeof v!=="object"||Array.isArray(v))return false;const m=v as DraftMedia;
 if(!(m.desktop===null||validMediaRef(m.desktop))||!(m.mobile===null||validMediaRef(m.mobile))||!Array.isArray(m.gallery)||m.gallery.length>80)return false;
 const dimension=(n:unknown)=>n===undefined||(typeof n==="number"&&Number.isInteger(n)&&n>0&&n<=20000);
 const seen=new Set<string>();
 return m.gallery.every(g=>{
  if(!validMediaRef(g))return false;
  const im=g as DraftGalleryImage,key=im.source+":"+im.name;if(seen.has(key))return false;seen.add(key);
  return str(im.alt,250)&&str(im.label,180,true)&&str(im.caption,1200)&&["desktop","mobile"].includes(im.kind)&&dimension(im.width)&&dimension(im.height)&&(im.group===undefined||["mobile","web","dashboard","ios","android"].includes(im.group))&&(im.phase===undefined||["onboarding","trading"].includes(im.phase));
 });
}
export function cleanDraftMedia(m:DraftMedia):DraftMedia{
 const ref=(r:MediaRef|null)=>r?{source:r.source,name:r.name}:null;
 return {desktop:ref(m.desktop),mobile:ref(m.mobile),gallery:m.gallery.map(g=>({source:g.source,name:g.name,alt:g.alt,label:g.label,caption:g.caption,kind:g.kind,width:g.width,height:g.height,group:g.group,phase:g.phase}))};
}
export function mediaHref(slug:string,r:MediaRef){return r.source==="bundled"?"/media/"+encodeURIComponent(r.name):"/api/owner/media?slug="+encodeURIComponent(slug)+"&name="+encodeURIComponent(r.name);}
export function validProject(value:unknown):value is ProjectDraft{
 if(!value||typeof value!=="object"||Array.isArray(value))return false;
 const p=value as Record<string,unknown>;
 if(!str(p.title,120,true)||!str(p.category,120)||!str(p.role,240)||!str(p.summary,600)||!str(p.heading,200)||!str(p.intro,5000)||!projectContexts.includes(p.context as ProjectDraft["context"])||typeof p.featured!=="boolean"||typeof p.order!=="number"||!Number.isInteger(p.order)||p.order<0||p.order>1000||!media(p.preview)||!media(p.phone)||typeof p.accent!=="string"||!/^#[0-9a-f]{6}$/i.test(p.accent))return false;
 if(!Array.isArray(p.filters)||p.filters.length>4||new Set(p.filters).size!==p.filters.length||!p.filters.every(v=>projectFilters.includes(v)))return false;
 if(!Array.isArray(p.sections)||p.sections.length>24||!p.sections.every(s=>s&&typeof s==="object"&&str(s.title,180,true)&&str(s.copy,5000)))return false;
 if(p.media!==undefined&&!validDraftMedia(p.media))return false;
 if(typeof p.website!=="string"||p.website.length>500)return false;
 if(p.website){try{const url=new URL(p.website);if(url.protocol!=="https:"||url.username||url.password)return false;}catch{return false;}}
 return new TextEncoder().encode(JSON.stringify(p)).length<=55000;
}

export type ProjectPublication={slug:string;document:ProjectDraft;draftRevision:number;publicationId:string;publishedAt:string};
export const validPublicationId=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
export function publishableProject(p:unknown):p is ProjectDraft&{media:DraftMedia}{
 return validProject(p)&&Boolean(p.category.trim()&&p.role.trim()&&p.summary.trim()&&p.heading.trim()&&p.intro.trim()&&p.media?.desktop)&&p.sections.length>0&&p.sections.every(s=>Boolean(s.copy.trim()))&&p.media!==undefined;
}
export function validPublication(v:unknown):v is ProjectPublication{
 if(!v||typeof v!=="object"||Array.isArray(v))return false;
 const p=v as ProjectPublication;
 return validSlug(p.slug)&&publishableProject(p.document)&&validPublicationId(p.publicationId)&&Number.isInteger(p.draftRevision)&&p.draftRevision>0&&typeof p.publishedAt==="string";
}
export function publicMediaHref(slug:string,ref:MediaRef){
 return ref.source==="bundled"?"/media/"+encodeURIComponent(ref.name):"/api/preview-media?slug="+encodeURIComponent(slug)+"&name="+encodeURIComponent(ref.name);
}
