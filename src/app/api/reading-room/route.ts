import {createHash,createHmac} from "node:crypto";
import {isIP} from "node:net";
import {readStoreConfig} from "@/server/submission-store";
import {isReadingRoomSlug} from "@/content/reading-rooms";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const json=(value:object,status=200)=>Response.json(value,{status,headers:{"Cache-Control":"private, no-store, max-age=0","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow","Referrer-Policy":"no-referrer"}});
const denied=()=>json({ok:false,error:"Access could not be verified. Check your code or request new access."},403);
async function readBody(req:Request):Promise<unknown>{
 const reader=req.body?.getReader();if(!reader)throw new Error("body");
 const decoder=new TextDecoder();let size=0,result="";
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>1024){await reader.cancel();throw new Error("size");}result+=decoder.decode(value,{stream:true});}return JSON.parse(result+decoder.decode());}finally{reader.releaseLock();}
}
export async function POST(req:Request){
 const host=req.headers.get("host"),origin=req.headers.get("origin");
 if(!host||origin!=="https://"+host||req.headers.get("sec-fetch-site")==="cross-site")return denied();
 if(!req.headers.get("content-type")?.toLowerCase().startsWith("application/json"))return json({ok:false},415);
 const env=process.env.VERCEL_ENV;
 if(env!=="preview"&&env!=="production")return json({ok:false,error:"Reading room unavailable."},503);
 if(env==="production"&&process.env.PORTFOLIO_PUBLIC_SUBMISSIONS_ENABLED!=="true")return denied();
 const store=readStoreConfig(process.env),ip=req.headers.get("x-vercel-forwarded-for")?.trim();
 if(!store||!ip||!isIP(ip))return json({ok:false,error:"Reading room unavailable."},503);
 let raw:unknown;try{raw=await readBody(req);}catch{return json({ok:false,error:"Invalid request."},400);}
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return denied();
 const {slug,code}=raw as Record<string,unknown>;
 if(!isReadingRoomSlug(slug)||typeof code!=="string"||!(/^[0-9a-f]{64}$/).test(code))return denied();
 const ipNormalized=ip.includes(":")?new URL("http://["+ip+"]/").hostname:ip;
 try{
  const response=await fetch(store.url+"/rest/v1/rpc/portfolio_open_reading_room",{method:"POST",headers:{apikey:store.key,"Content-Type":"application/json",Accept:"application/json"},body:JSON.stringify({p_environment:env,p_slug:slug,p_token_hash:createHash("sha256").update(code).digest("hex"),p_ip_hash:createHmac("sha256",store.rateSecret).update("reading-room:"+ipNormalized).digest("hex")}),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000)});
  if(!response.ok)return json({ok:false,error:"Reading room unavailable."},503);
  const result:unknown=await response.json();if(!result||typeof result!=="object"||Array.isArray(result))return denied();
  const {title,sections,expiresAt}=result as Record<string,unknown>;
  if(typeof title!=="string"||typeof expiresAt!=="string"||!Array.isArray(sections)||!sections.length||sections.length>40||!sections.every(x=>x&&typeof x==="object"&&typeof x.title==="string"&&typeof x.copy==="string"))return denied();
  return json({ok:true,title,sections:sections.map(x=>({title:x.title,copy:x.copy})),expiresAt});
 }catch{return json({ok:false,error:"Reading room unavailable."},503);}
}
