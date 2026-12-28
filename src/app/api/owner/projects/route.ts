import {NextResponse} from "next/server";
import {currentOwnerAllowed,isSameOriginPost,ownerProjectRpc} from "@/server/owner-auth";
import {validProject,validSlug,cleanDraftMedia,publishableProject,validPublicationId,type DraftRow} from "@/content/project-drafts";
import {workCatalog,galleryFor} from "@/content/work";
export const dynamic="force-dynamic";
export const runtime="nodejs";
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow"}});
async function read(req:Request):Promise<Record<string,unknown>|null>{
 if(req.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json")return null;
 const reader=req.body?.getReader();if(!reader)return null;
 const decoder=new TextDecoder();let size=0,raw="";
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>62000){await reader.cancel();return null;}raw+=decoder.decode(value,{stream:true});}const d:unknown=JSON.parse(raw+decoder.decode());return d&&typeof d==="object"&&!Array.isArray(d)?d as Record<string,unknown>:null;}catch{return null;}finally{reader.releaseLock();}
}
export async function GET(){
 if(!await currentOwnerAllowed())return reply({ok:false},401);
 try{const [drafts,publications]=await Promise.all([ownerProjectRpc("drafts",{}),ownerProjectRpc("publications",{p_slug:null})]);return reply({ok:true,drafts,publications});}catch{return reply({ok:false},503);}
}
export async function POST(req:Request){
 if(!isSameOriginPost(req))return reply({ok:false},403);
 if(!await currentOwnerAllowed())return reply({ok:false},401);
 const d=await read(req);
 if(!d||!validSlug(d.slug)||typeof d.revision!=="number"||!Number.isInteger(d.revision)||d.revision<0||d.revision>2147483646)return reply({ok:false},400);
 try{
  if(d.action==="publish"||d.action==="unpublish"){
   const expected=d.publicationId===null?null:d.publicationId;
   if(expected!==null&&!validPublicationId(expected))return reply({ok:false},400);
   if(d.action==="unpublish"){if(!expected)return reply({ok:false},400);return await ownerProjectRpc("unpublish",{p_slug:d.slug,p_expected_publication:expected})===true?reply({ok:true}):reply({ok:false},409);}
   const rows=await ownerProjectRpc("drafts",{});
   if(!Array.isArray(rows))return reply({ok:false},503);
   const row=(rows as DraftRow[]).find(r=>r.slug===d.slug&&r.revision===d.revision&&!r.archived);
   if(!row)return reply({ok:false,error:"Save the current draft first."},409);
   if(!publishableProject(row.document))return reply({ok:false,error:"Complete the title, category, role, summary, case headline, introduction, at least one written section and a desktop cover before publishing. Save the draft first."},400);
   const original=workCatalog.find(p=>p.slug===d.slug);
   const allowed=new Set(original?[original.preview,original.phone,...galleryFor(original).map(g=>g.name)]:[]);
   if([row.document.media.desktop,row.document.media.mobile,...row.document.media.gallery].some(r=>r?.source==="bundled"&&!allowed.has(r.name)))return reply({ok:false,error:"An artwork filename is not part of the original project. Upload or choose an existing image."},400);
   const result=await ownerProjectRpc("publish",{p_slug:d.slug,p_revision:d.revision,p_expected_publication:expected,p_document:row.document});
   return result==="published"?reply({ok:true}):reply({ok:false,error:result==="missing_media"?"A selected upload is missing. Reopen the media library and choose an available image.":result==="conflict"?"The saved draft or published version changed. Refresh and retry.":"Publishing was not accepted."},result==="conflict"?409:result==="limit"?429:400);
  }
  if(d.action==="save"&&validProject(d.document)&&typeof d.archived==="boolean"){
   // Keep only the known document fields; validation rejects arbitrary URLs and oversized text.
   const p=d.document;
   const document={title:p.title,category:p.category,context:p.context,role:p.role,summary:p.summary,heading:p.heading,intro:p.intro,sections:p.sections.map(s=>({title:s.title,copy:s.copy})),filters:p.filters,featured:p.featured,order:p.order,preview:p.preview,phone:p.phone,website:p.website,accent:p.accent,...(p.media?{media:cleanDraftMedia(p.media)}:{})};
   const result=await ownerProjectRpc("save",{p_slug:d.slug,p_document:document,p_revision:d.revision,p_archived:d.archived});
   return result==="saved"?reply({ok:true}):reply({ok:false},result==="conflict"?409:result==="limit"?429:400);
  }
  if(d.action==="remove"&&d.revision>0)return await ownerProjectRpc("remove",{p_slug:d.slug,p_revision:d.revision})===true?reply({ok:true}):reply({ok:false},409);
  return reply({ok:false},400);
 }catch{return reply({ok:false},503);}
}
