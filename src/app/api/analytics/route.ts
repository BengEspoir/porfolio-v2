import {NextResponse} from "next/server";
import {validEvent} from "@/content/analytics";
import {recordAnalytics} from "@/server/analytics";
import {collectionEnvironment} from "@/server/workspace-environment";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const reply=(status:number)=>new NextResponse(null,{status,headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow"}});
export async function POST(req:Request){
 if(!collectionEnvironment(req.headers.get("host")))return reply(204);
 const host=req.headers.get("host");
 if(!host||req.headers.get("origin")!=="https://"+host||req.headers.get("sec-fetch-site")==="cross-site")return reply(403);
 if(req.headers.get("dnt")==="1"||req.headers.get("sec-gpc")==="1"||/bot|crawler|spider|headlesschrome/i.test(req.headers.get("user-agent")??""))return reply(204);
 if(req.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json"||!req.body)return reply(400);
 const reader=req.body.getReader(),dec=new TextDecoder();let n=0,s="";
 try{while(true){const {done,value}=await reader.read();if(done)break;n+=value.byteLength;if(n>2048){await reader.cancel();return reply(413);}s+=dec.decode(value,{stream:true});}
 const e:unknown=JSON.parse(s+dec.decode());if(!validEvent(e))return reply(400);
 const result=await recordAnalytics(req,e);return reply(result==="recorded"||result==="duplicate"||result==="disabled"?204:result==="limited"?429:result==="unavailable"?503:400);
 }catch{return reply(503);}finally{reader.releaseLock();}
}
