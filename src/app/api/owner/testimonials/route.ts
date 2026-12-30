import {NextResponse} from "next/server";
import {currentOwnerAllowed,isSameOriginPost,ownerTestimonialRpc} from "@/server/owner-auth";
import {validTestimonial,testimonialSlug,publicationId,originalTestimonials,portraitMatches} from "@/content/managed-testimonials";
export const dynamic="force-dynamic";
export const runtime="nodejs";
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow"}});
export async function GET(){
 if(!await currentOwnerAllowed())return reply({ok:false},401);
 try{const [drafts,publications]=await Promise.all([ownerTestimonialRpc("drafts",{}),ownerTestimonialRpc("publications",{})]);return reply({ok:true,drafts,publications});}catch{return reply({ok:false},503);}
}
async function read(req:Request){
 if(req.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json"||!req.body)return null;
 const reader=req.body.getReader(),decoder=new TextDecoder();let n=0,s="";
 try{while(true){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>14000){await reader.cancel();return null;}s+=decoder.decode(value,{stream:true});}const v:unknown=JSON.parse(s+decoder.decode());return v&&typeof v==="object"&&!Array.isArray(v)?v as Record<string,unknown>:null;}catch{return null;}finally{reader.releaseLock();}
}
export async function POST(req:Request){
 if(!isSameOriginPost(req))return reply({ok:false},403);
 if(!await currentOwnerAllowed())return reply({ok:false},401);
 const d=await read(req);if(!d||!testimonialSlug(d.slug)||typeof d.revision!=="number"||!Number.isInteger(d.revision)||d.revision<0||d.revision>2147483646)return reply({ok:false},400);
 try{
 let result:unknown;
 if(d.action==="save"&&validTestimonial(d.document)&&portraitMatches(d.slug,d.document)&&typeof d.archived==="boolean"){
 const x=d.document;result=await ownerTestimonialRpc("save",{p_slug:d.slug,p_document:{name:x.name,role:x.role,quote:x.quote,portrait:x.portrait,paraphrased:x.paraphrased,rating:x.rating,order:x.order,permissionConfirmed:x.permissionConfirmed},p_revision:d.revision,p_archived:d.archived});
 }else if(d.action==="remove"&&d.revision>0)result=await ownerTestimonialRpc("remove",{p_slug:d.slug,p_revision:d.revision});
 else if((d.action==="publish"||d.action==="withdraw"||d.action==="restore")&&(d.publicationId===null||publicationId(d.publicationId))){
 if(d.action==="withdraw"&&!d.publicationId&&!originalTestimonials.some(i=>i.slug===d.slug))return reply({ok:false},400);
 result=await ownerTestimonialRpc("publish",{p_slug:d.slug,p_revision:d.revision,p_expected:d.publicationId,p_action:d.action});
 }else return reply({ok:false},400);
 return result===true?reply({ok:true}):reply({ok:false,error:"Operation rejected. Check required fields, draft revision and current publication; refresh before retrying."},409);
 }catch{return reply({ok:false},503);}
}
