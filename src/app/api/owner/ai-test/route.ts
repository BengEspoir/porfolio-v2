import {NextResponse} from "next/server";
import {currentOwnerStage,isSameOriginPost} from "@/server/owner-auth";
import {probeAiProvider} from "@/server/ai-providers";
export const dynamic="force-dynamic";
export const runtime="nodejs";
const reply=(data:object,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow"}});
export async function POST(req:Request){
 if(process.env.VERCEL_ENV!=="preview")return reply({ok:false},404);
 if(!isSameOriginPost(req))return reply({ok:false},403);
 const owner=await currentOwnerStage();
 if(owner.stage!=="verified"||!owner.otpVerified)return reply({ok:false},401);
 // No arbitrary prompts, models, URLs, or request bodies. Each click runs one fixed test.
 if(req.body!==null)return reply({ok:false},400);
 const query=new URL(req.url).searchParams,provider=query.get("provider"),task=query.get("task");
 if((provider!=="groq"&&provider!=="cloudflare")||(task!=="assistant"&&task!=="concept"))return reply({ok:false},400);
 return reply(await probeAiProvider(provider,task));
}
