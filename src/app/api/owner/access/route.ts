import {createHash,randomBytes} from "node:crypto";
import {NextResponse} from "next/server";
import {workspaceEnvironment} from "@/server/workspace-environment";
import {currentOwnerAllowed,isSameOriginPost,ownerNotificationRpc,ownerAccessRpc} from "@/server/owner-auth";
export const dynamic="force-dynamic";
export const runtime="nodejs";
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow","Referrer-Policy":"no-referrer"}});
const uuid=(v:unknown)=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const mode=(v:unknown)=>workspaceEnvironment()==="production"?v==="production":v==="demo"||v==="preview";
const digest=(code:string)=>createHash("sha256").update(code).digest("hex");
export async function GET(req:Request){
 if(!await currentOwnerAllowed())return reply({ok:false},401);
 const q=new URL(req.url).searchParams,m=q.get("mode")??(workspaceEnvironment()==="production"?"production":"demo"),offset=Number(q.get("offset")??0);
 if(!mode(m)||!Number.isInteger(offset)||offset<0||offset>100000)return reply({ok:false},400);
 const requestId=q.get("request");
 if(requestId){
  if(!uuid(requestId)||m==="demo")return reply({ok:false},400);
  try{
   const location=await ownerNotificationRpc("locate",requestId) as {section?:string;offset?:number;data?:unknown}|null;
   if(!location||location.section!=="reading-rooms"||!Number.isInteger(location.offset)||!location.data)return reply({ok:false},404);
   return reply({ok:true,data:location.data,offset:location.offset});
  }catch{return reply({ok:false},503);}
 }
 try{return reply({ok:true,data:await ownerAccessRpc("list",{p_mode:m,p_offset:offset})});}catch{return reply({ok:false},503);}
}
async function read(req:Request):Promise<Record<string,unknown>|null>{
 if(req.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json"||!req.body)return null;
 const reader=req.body.getReader();let n=0,s="";const decoder=new TextDecoder();
 try{while(true){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>210000){await reader.cancel();return null;}s+=decoder.decode(value,{stream:true});}const v:unknown=JSON.parse(s+decoder.decode());return v&&typeof v==="object"&&!Array.isArray(v)?v as Record<string,unknown>:null;}catch{return null;}finally{reader.releaseLock();}
}
export async function POST(req:Request){
 if(!isSameOriginPost(req))return reply({ok:false},403);
 if(!await currentOwnerAllowed())return reply({ok:false},401);
 const d=await read(req);if(!d||!mode(d.mode))return reply({ok:false},400);
 try{
 if(d.action==="room"&&d.mode!=="demo"){
  if(typeof d.title!=="string"||!d.title.trim()||d.title.length>150||typeof d.published!=="boolean"||typeof d.revision!=="number"||!Number.isInteger(d.revision)||d.revision<0||!Array.isArray(d.sections)||!d.sections.length||d.sections.length>40||!d.sections.every(x=>x&&typeof x.title==="string"&&x.title.trim()&&x.title.length<=150&&typeof x.copy==="string"&&x.copy.trim()&&x.copy.length<=10000))return reply({ok:false},400);
  return await ownerAccessRpc("room",{p_title:d.title,p_sections:d.sections.map(x=>({title:x.title,copy:x.copy})),p_published:d.published,p_revision:d.revision})===true?reply({ok:true}):reply({ok:false},409);
 }
 if(!uuid(d.id))return reply({ok:false},400);
 if(d.action==="decision"&&(d.decision==="approved"||d.decision==="declined")&&["pending","approved","declined"].includes(String(d.expected)))return await ownerAccessRpc("decision",{p_mode:d.mode,p_request:d.id,p_decision:d.decision,p_expected:d.expected})===true?reply({ok:true}):reply({ok:false},409);
 if(d.action==="issue"&&[1,24,72,168].includes(Number(d.hours))&&typeof d.hours==="number"){
  const code=randomBytes(32).toString("hex");
  const grant=await ownerAccessRpc("issue",{p_mode:d.mode,p_request:d.id,p_hours:d.hours,p_digest:digest(code)});
  return grant&&typeof grant==="object"?reply({ok:true,grant,code}):reply({ok:false,error:"Approve the request and enable the room first. If the request has reached its issuance limit, retry later."},409);
 }
 if(d.action==="revoke"&&uuid(d.grantId))return await ownerAccessRpc("revoke",{p_mode:d.mode,p_request:d.id,p_grant:d.grantId})===true?reply({ok:true}):reply({ok:false},409);
 if(d.action==="demo-check"&&d.mode==="demo"&&typeof d.code==="string"&&/^[0-9a-f]{64}$/.test(d.code))return reply({ok:true,valid:await ownerAccessRpc("demo_check",{p_request:d.id,p_digest:digest(d.code)})===true});
 return reply({ok:false},400);
 }catch{return reply({ok:false},503);}
}
