import {NextResponse} from "next/server";
import {currentOwnerAllowed,isSameOriginPost,ownerNotificationRpc} from "@/server/owner-auth";
export const dynamic="force-dynamic";
export const runtime="nodejs";
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow","Referrer-Policy":"no-referrer"}});
const uuid=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
export async function GET(){
 if(!await currentOwnerAllowed())return reply({ok:false},401);
 try{return reply({ok:true,notifications:await ownerNotificationRpc("list")});}catch{return reply({ok:false},503);}
}
export async function POST(req:Request){
 if(!isSameOriginPost(req))return reply({ok:false},403);
 if(!await currentOwnerAllowed())return reply({ok:false},401);
 if(req.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json"||!req.body)return reply({ok:false},400);
 const reader=req.body.getReader();let size=0,raw="";const decoder=new TextDecoder();let d:Record<string,unknown>;
 try{
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>1024){await reader.cancel();return reply({ok:false},413);}raw+=decoder.decode(value,{stream:true});}
  const v:unknown=JSON.parse(raw+decoder.decode());if(!v||typeof v!=="object"||Array.isArray(v))return reply({ok:false},400);d=v as Record<string,unknown>;
 }catch{return reply({ok:false},400);}finally{reader.releaseLock();}
 if(!(d.action==="read"&&uuid(d.id))&&!(d.action==="read_all"&&(d.id===null||d.id===undefined)))return reply({ok:false},400);
 try{
  const result=await ownerNotificationRpc(d.action==="read"?"read":"read_all",d.action==="read"?String(d.id):null);
  return result&&typeof result==="object"&&"ok" in result&&result.ok===true?reply({ok:true}):reply({ok:false},404);
 }catch{return reply({ok:false},503);}
}
