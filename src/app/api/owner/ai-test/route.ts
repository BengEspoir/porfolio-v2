import {NextResponse} from "next/server";
import {currentOwnerStage,isSameOriginPost} from "@/server/owner-auth";
import {probeAiProvider} from "@/server/ai-providers";
export const dynamic="force-dynamic";
export const runtime="nodejs";
const reply=(data:object,status=200)=>NextResponse.json(data,{status,headers:{"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow"}});
const fail=(reason:string,status:number)=>{console.warn("owner_ai_test_"+reason);return reply({ok:false,reason},status);};
export async function POST(req:Request){
 if(process.env.VERCEL_ENV!=="preview")return fail("preview_required",404);
 if(!isSameOriginPost(req))return fail("origin_rejected",403);
 const owner=await currentOwnerStage();
 if(owner.stage!=="verified"||!owner.otpVerified)return fail("verification_required",401);
 // No arbitrary prompts, models, URLs, or request bodies. Each click runs one fixed test.
 if(req.body){
  const reader=req.body.getReader();
  try{while(true){const {done,value}=await reader.read();if(done)break;if(value.byteLength){await reader.cancel();return fail("unexpected_body",400);}}}catch{return fail("invalid_body",400);}finally{reader.releaseLock();}
 }
 const query=new URL(req.url).searchParams,provider=query.get("provider"),task=query.get("task");
 if((provider!=="groq"&&provider!=="cloudflare")||(task!=="assistant"&&task!=="concept"))return fail("invalid_selection",400);
 try{const result=await probeAiProvider(provider,task);console.info("owner_ai_test_"+provider+"_"+task+"_"+(result.ok?"passed":result.failure));return reply(result);}catch{return fail("internal_error",500);}
}
