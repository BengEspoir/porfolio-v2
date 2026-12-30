import {NextResponse} from "next/server";
import {workspaceEnvironment} from "@/server/workspace-environment";
import {currentOwnerAllowed,isSameOriginPost,ownerNotificationRpc,ownerInboxRpc} from "@/server/owner-auth";
export const dynamic="force-dynamic";
export const runtime="nodejs";
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow"}});
const mode=(v:unknown)=>workspaceEnvironment()==="production"?v==="production":v==="demo"||v==="preview";
const status=(v:unknown)=>v==="new"||v==="in_progress"||v==="closed";
const id=(v:unknown)=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
export async function GET(req:Request){
 if(!await currentOwnerAllowed())return reply({ok:false},401);
 const q=new URL(req.url).searchParams,m=q.get("mode")??(workspaceEnvironment()==="production"?"production":"demo"),offset=Number(q.get("offset")??0);
 if(!mode(m)||!Number.isInteger(offset)||offset<0||offset>100000)return reply({ok:false},400);
 const requestId=q.get("request");
 if(requestId){
  if(!id(requestId)||m==="demo")return reply({ok:false},400);
  try{
   const location=await ownerNotificationRpc("locate",requestId) as {section?:string;offset?:number;data?:unknown}|null;
   if(!location||location.section!=="inbox"||!Number.isInteger(location.offset)||!location.data)return reply({ok:false},404);
   return reply({ok:true,inbox:location.data,offset:location.offset});
  }catch{return reply({ok:false},503);}
 }
 try{return reply({ok:true,inbox:await ownerInboxRpc("list",{p_mode:m,p_limit:25,p_offset:offset})});}catch{return reply({ok:false},503);}
}
export async function POST(req:Request){
 if(!isSameOriginPost(req))return reply({ok:false},403);
 if(!await currentOwnerAllowed())return reply({ok:false},401);
 if(req.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json"||!req.body)return reply({ok:false},400);
 let d:Record<string,unknown>;
 const reader=req.body.getReader();let n=0,s="";const decoder=new TextDecoder();
 try{while(true){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>2048){await reader.cancel();return reply({ok:false},413);}s+=decoder.decode(value,{stream:true});}const v:unknown=JSON.parse(s+decoder.decode());if(!v||typeof v!=="object"||Array.isArray(v))return reply({ok:false},400);d=v as Record<string,unknown>;}catch{return reply({ok:false},400);}finally{reader.releaseLock();}
 if(!mode(d.mode)||!id(d.id)||!status(d.status)||!status(d.expectedStatus))return reply({ok:false},400);
 try{return await ownerInboxRpc("update",{p_mode:d.mode,p_id:d.id,p_status:d.status,p_expected_status:d.expectedStatus})===true?reply({ok:true}):reply({ok:false},409);}catch{return reply({ok:false},503);}
}
