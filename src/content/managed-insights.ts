import {insights} from "./home";
import {insightBodies} from "./interior";
export const insightAssets=["glass-insight","glass-design","glass-engineering"] as const;
export type InsightDocument={title:string;category:string;copy:string;asset:typeof insightAssets[number];body:string[];featured:boolean;order:number};
export type InsightEntry={slug:string;document:InsightDocument;managed?:boolean};
export type InsightDraft=InsightEntry&{revision:number;archived:boolean};
export type InsightPublication={slug:string;document:InsightDocument|null;hidden:boolean;publicationId:string;draftRevision:number|null};
export const originalInsights:InsightEntry[]=insights.map((i,n)=>({slug:i.slug,document:{title:i.title,category:i.category,copy:i.copy,asset:i.asset,body:[...(insightBodies[i.slug]??[])],featured:true,order:n+1}}));
export const blankInsight=():InsightDocument=>({title:"",category:"PRODUCT DESIGN",copy:"",asset:"glass-insight",body:[""],featured:true,order:100});
export const insightSlug=(v:unknown):v is string=>typeof v==="string"&&v.length<=80&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v);
export const publicationId=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const text=(v:unknown,max:number,required=false):v is string=>typeof v==="string"&&v.length<=max&&(!required||!!v.trim())&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v);
export function validInsight(v:unknown):v is InsightDocument{
 if(!v||typeof v!=="object"||Array.isArray(v))return false;const x=v as InsightDocument;
 return text(x.title,160,true)&&text(x.category,80)&&text(x.copy,600)&&insightAssets.includes(x.asset)&&Array.isArray(x.body)&&x.body.length>=1&&x.body.length<=40&&x.body.every(p=>text(p,5000))&&typeof x.featured==="boolean"&&Number.isInteger(x.order)&&x.order>=0&&x.order<=1000&&new TextEncoder().encode(JSON.stringify(x)).length<=65000;
}
export function publishableInsight(v:unknown):v is InsightDocument{return validInsight(v)&&!!v.category.trim()&&!!v.copy.trim()&&v.body.every(p=>!!p.trim());}
export function validInsightPublication(v:unknown):v is InsightPublication{
 if(!v||typeof v!=="object")return false;const p=v as InsightPublication;
 return insightSlug(p.slug)&&publicationId(p.publicationId)&&typeof p.hidden==="boolean"&&(p.hidden?p.document===null:publishableInsight(p.document))&&(p.draftRevision===null||(Number.isInteger(p.draftRevision)&&p.draftRevision>0));
}
