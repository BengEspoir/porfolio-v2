import {NextResponse} from "next/server";
import {cookies} from "next/headers";
import {OWNER_COOKIE,isSameOriginPost,isAccessToken,sendOwnerCode,verifyOwnerCode} from "@/server/owner-auth";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=40;
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow"}});
async function read(req:Request){
 if(req.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json")return null;
 const reader=req.body?.getReader();if(!reader)return null;
 const decoder=new TextDecoder();let size=0,raw="";
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>1024){await reader.cancel();return null;}raw+=decoder.decode(value,{stream:true});}const d:unknown=JSON.parse(raw+decoder.decode());return d&&typeof d==="object"&&!Array.isArray(d)?d as Record<string,unknown>:null;}catch{return null;}finally{reader.releaseLock();}
}
export async function POST(req:Request){
 if(!isSameOriginPost(req))return reply({ok:false},403);
 const token=(await cookies()).get(OWNER_COOKIE)?.value;
 if(!isAccessToken(token))return reply({ok:false},401);
 const input=await read(req);if(!input)return reply({ok:false},400);
 try{
  if(input.action==="send"){
   const state=await sendOwnerCode(token);
   if(state==="sent"||state==="verified")return reply({ok:true,state});
   return reply({ok:false},state==="limited"?429:state==="denied"?403:502);
  }
  if(input.action==="verify"&&typeof input.code==="string"&&/^\d{6}$/.test(input.code))return await verifyOwnerCode(token,input.code)?reply({ok:true}):reply({ok:false},401);
  return reply({ok:false},400);
 }catch{return reply({ok:false},503);}
}
