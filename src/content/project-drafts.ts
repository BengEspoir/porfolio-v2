export const projectContexts=["professional","academic","independent"] as const;
export const projectFilters=["mobile-apps","saas","dashboards","web"] as const;
export type ProjectDraft={title:string;category:string;context:typeof projectContexts[number];role:string;summary:string;heading:string;intro:string;sections:{title:string;copy:string}[];filters:typeof projectFilters[number][];featured:boolean;order:number;preview:string;phone:string;website:string;accent:string};
export type DraftRow={slug:string;document:ProjectDraft;revision:number;archived:boolean;updatedAt:string};
export type DraftSeed={slug:string;document:ProjectDraft;galleryCount:number;existing:boolean};
export const validSlug=(s:unknown):s is string=>typeof s==="string"&&s.length<=80&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
export function emptyProject():ProjectDraft{return {title:"",category:"",context:"independent",role:"",summary:"",heading:"",intro:"",sections:[],filters:["web"],featured:false,order:100,preview:"",phone:"",website:"",accent:"#1769FF"};}
const str=(v:unknown,n:number,required=false)=>typeof v==="string"&&v.length<=n&&(!required||Boolean(v.trim()))&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v);
const media=(v:unknown)=>typeof v==="string"&&(v===""||/^[a-zA-Z0-9_-]+\.(webp|png|jpg|jpeg|avif)$/.test(v))&&v.length<=180;
export function validProject(value:unknown):value is ProjectDraft{
 if(!value||typeof value!=="object"||Array.isArray(value))return false;
 const p=value as Record<string,unknown>;
 if(!str(p.title,120,true)||!str(p.category,120)||!str(p.role,240)||!str(p.summary,600)||!str(p.heading,200)||!str(p.intro,5000)||!projectContexts.includes(p.context as ProjectDraft["context"])||typeof p.featured!=="boolean"||typeof p.order!=="number"||!Number.isInteger(p.order)||p.order<0||p.order>1000||!media(p.preview)||!media(p.phone)||typeof p.accent!=="string"||!/^#[0-9a-f]{6}$/i.test(p.accent))return false;
 if(!Array.isArray(p.filters)||p.filters.length>4||new Set(p.filters).size!==p.filters.length||!p.filters.every(v=>projectFilters.includes(v)))return false;
 if(!Array.isArray(p.sections)||p.sections.length>24||!p.sections.every(s=>s&&typeof s==="object"&&str(s.title,180,true)&&str(s.copy,5000)))return false;
 if(typeof p.website!=="string"||p.website.length>500)return false;
 if(p.website){try{const url=new URL(p.website);if(url.protocol!=="https:"||url.username||url.password)return false;}catch{return false;}}
 return new TextEncoder().encode(JSON.stringify(p)).length<=55000;
}
