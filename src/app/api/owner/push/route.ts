import {NextResponse} from "next/server";
import {currentOwnerAllowed,isSameOriginPost,ownerPushDevice} from "@/server/owner-auth";
import {pushPublicKey,pushEndpoint,endpointDigest,sendOwnerPush,forgetPushDevice} from "@/server/owner-push";
export const dynamic="force-dynamic";
export const runtime="nodejs";
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow"}});
const uuid=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f-]{36}$/i.test(v);
export async function GET(){
 if(!await currentOwnerAllowed())return reply({ok:false},401);
 try{const rows=await ownerPushDevice("list");if(!Array.isArray(rows))return reply({ok:false},503);
 return reply({ok:true,devices:rows.filter(x=>x&&uuid(x.id)&&pushEndpoint(x.endpoint)).map(x=>({id:x.id,label:x.label,createdAt:x.createdAt,endpointHash:endpointDigest(x.endpoint)}))});}catch{return reply({ok:false},503);}
}
async function read(req:Request){
 if(req.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json"||!req.body)return null;
 const r=req.body.getReader(),dec=new TextDecoder();let n=0,s="";
 try{while(true){const {done,value}=await r.read();if(done)break;n+=value.byteLength;if(n>4096){await r.cancel();return null;}s+=dec.decode(value,{stream:true});}const v=JSON.parse(s+dec.decode());return v&&typeof v==="object"&&!Array.isArray(v)?v as Record<string,unknown>:null;}catch{return null;}finally{r.releaseLock();}
}
export async function POST(req:Request){
 if(!isSameOriginPost(req))return reply({ok:false},403);
 if(!await currentOwnerAllowed())return reply({ok:false},401);
 const d=await read(req);if(!d)return reply({ok:false},400);
 try{
 if(d.action==="key"){const key=await pushPublicKey();return key?reply({ok:true,publicKey:key}):reply({ok:false},503);}
 if(d.action==="subscribe"&&pushEndpoint(d.endpoint)&&typeof d.label==="string"&&d.label.trim()&&d.label.length<=80){const result=await ownerPushDevice("subscribe",null,d.endpoint,d.label.trim());return result?reply({ok:true}):reply({ok:false,error:"Device limit reached or subscription unavailable."},409);}
 if(d.action==="remove"&&uuid(d.id)){const result=await ownerPushDevice("remove",d.id);return result?reply({ok:true}):reply({ok:false},409);}
 if(d.action==="test"&&uuid(d.id)){
 const result=await ownerPushDevice("test",d.id) as {endpoint?:unknown}|null;if(!result||!pushEndpoint(result.endpoint))return reply({ok:false,error:"Device unavailable or test cooldown active (60 seconds)."},429);
 const status=await sendOwnerPush(result.endpoint);if(status===404||status===410)await forgetPushDevice(d.id);
 return status>=200&&status<300?reply({ok:true}):reply({ok:false,error:"Push service rejected the test ("+status+"). Check browser permissions or reconnect the device."},502);
 }return reply({ok:false},400);
 }catch{return reply({ok:false},503);}
}
