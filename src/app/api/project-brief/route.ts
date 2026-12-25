import {createHash,randomUUID} from "node:crypto";
import {isIP} from "node:net";
import {createSubmissionStore,readStoreConfig,storeConfigured,deliverDurableSubmission,type DeliveryOutcome,type SubmissionEnvironment} from "@/server/submission-store";
import {submissionHtml} from "@/content/submission-html";
import {needs,scopes,stages,submissionTitles,submissionText,isDirectSubmission,type SubmissionDocument,type SubmissionKind} from "@/content/submission";

export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=40;
const MAX_BODY=24000;
const previewSender="Beng Espoir Portfolio <onboarding@resend.dev>";
const emailPattern=/^[^\s@<>(),;:"\\\[\]]+@[^\s@<>(),;:"\\\[\]]+\.[^\s@<>(),;:"\\\[\]]+$/;
const uuidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const json=(body:object,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
/** Preview compatibility is retained; production requires a verified, explicitly
 * enabled durable store and an owner-configured verified sender. */
function configuration(){
 const environment=process.env.VERCEL_ENV as SubmissionEnvironment|undefined;
 const inbox=process.env.PORTFOLIO_INBOX;
 if(!inbox||!emailPattern.test(inbox))return null;
 if(environment!=="preview"&&environment!=="production")return null;
 const key=environment==="preview"?(process.env.RESEND_KEY_PREVIEW||process.env.RESEND_API_KEY):process.env.RESEND_API_KEY;
 if(!key)return null;
 const store=readStoreConfig(process.env);
 const durableRequired=environment==="production"||storeConfigured(process.env);
 if(durableRequired&&!store)return null;
 if(environment==="production"&&process.env.PORTFOLIO_PUBLIC_SUBMISSIONS_ENABLED!=="true")return null;
 const from=process.env.PORTFOLIO_RESEND_FROM;
 if(environment==="production"&&(!from||!emailPattern.test(from)||/@(?:[^@.]+\.)*resend\.dev$/i.test(from)))return null;
 const sender=from&&emailPattern.test(from)?"Beng Espoir Portfolio <"+from+">":previewSender;
 return {environment,inbox,key,sender,store:store?createSubmissionStore(store):null};
}
export async function GET(){
 const config=configuration();
 if(!config)return json({available:false});
 try{return json({available:config.store?await config.store.ready():true});}
 catch{return json({available:false});}
}
function string(v:unknown,max:number,required=true){
 if(typeof v!=="string")return null;
 const s=v.trim();
 return s.length>max||(required&&!s)||/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(s)?null:s;
}
function valid(data:unknown):{doc:SubmissionDocument;requestId:string}|null{
 if(!data||typeof data!=="object"||Array.isArray(data))return null;
 const v=data as Record<string,unknown>;
 if(v.website!==""||typeof v.requestId!=="string"||!uuidPattern.test(v.requestId))return null;
 const kind=v.kind as SubmissionKind;
 if(!["quote","consultation","message","contact","hiring","cv"].includes(kind))return null;
 if(isDirectSubmission(kind)){
  const name=string(v.name,100),email=string(v.email,254),goal=string(v.goal,kind==="cv"?500:1500);
  if(!name||!email||!goal||!emailPattern.test(email)||/[\r\n]/.test(name)||/[\r\n]/.test(email))return null;
  if(kind==="cv"){
   const organization=string(v.organization??"",150,false);
   if(organization===null||/[\r\n]/.test(organization))return null;
   return {doc:{kind,scope:"",stage:"",need:"",goal,name,email,organization,message:""},requestId:v.requestId.toLowerCase()};
  }
  return {doc:{kind,scope:"",stage:"",need:"",goal,name,email,message:""},requestId:v.requestId.toLowerCase()};
 }
 const scope=string(v.scope,80),stage=string(v.stage,80),need=string(v.need,100);
 const goal=string(v.goal,1500),name=string(v.name,100),email=string(v.email,254),message=string(v.message??"",1000,false);
 if(!scope||!stage||!need||!goal||!name||!email||message===null||!emailPattern.test(email)||/[\r\n]/.test(email)||/[\r\n]/.test(name))return null;
 if(!(scopes as readonly string[]).includes(scope)||!(stages as readonly string[]).includes(stage)||!needs[scope]?.includes(need))return null;
 return {doc:{kind,scope,stage,need,goal,name,email,message},requestId:v.requestId.toLowerCase()};
}
async function body(req:Request):Promise<unknown>{
 if(Number(req.headers.get("content-length")||0)>MAX_BODY)throw new Error("size");
 const reader=req.body?.getReader();if(!reader)throw new Error("body");
 const decoder=new TextDecoder();let size=0,out="";
 try{
  while(true){const {value,done}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX_BODY){await reader.cancel();throw new Error("size");}out+=decoder.decode(value,{stream:true});}
  return JSON.parse(out+decoder.decode());
 }finally{reader.releaseLock();}
}
// Best-effort per-instance guard, in addition to protected preview and
// Resend's 24-hour idempotency. Not a distributed production rate limiter.
const buckets=new Map<string,{count:number;until:number}>();
function permit(req:Request){
 const now=Date.now();
 for(const [k,v] of buckets)if(v.until<=now)buckets.delete(k);
 const source=(req.headers.get("x-vercel-forwarded-for")||req.headers.get("x-forwarded-for")||"unknown").split(",")[0].trim();
 const key=createHash("sha256").update(source).digest("hex"),limit=5;
 const old=buckets.get(key);
 if(old&&old.count>=limit)return false;
 if(!old&&buckets.size>=500)return false;
 buckets.set(key,old?{count:old.count+1,until:old.until}:{count:1,until:now+600000});
 return true;
}
export async function POST(req:Request){
 const config=configuration();
 if(!config)return json({ok:false,error:"Email submission is not available yet."},503);
 const host=req.headers.get("host"),origin=req.headers.get("origin");
 if(!host||origin!=="https://"+host||req.headers.get("sec-fetch-site")==="cross-site")return json({ok:false,error:"Invalid request origin."},403);
 if(!req.headers.get("content-type")?.toLowerCase().startsWith("application/json"))return json({ok:false,error:"Invalid request format."},415);
 let input:unknown;try{input=await body(req);}catch{return json({ok:false,error:"Invalid or oversized request."},400);}
 const parsed=valid(input);
 if(!parsed)return json({ok:false,error:"Please review your project and contact details."},400);
 const {doc,requestId}=parsed;
 if(config.store){
  // Only trust Vercel's overwritten client-IP header; fail closed if it is absent.
  const ip=req.headers.get("x-vercel-forwarded-for")?.trim();
  if(!ip||!isIP(ip))return json({ok:false,error:"Submission could not be verified. Please use a direct contact option."},503);
  try{
   const outcome=await deliverDurableSubmission(config.store,{environment:config.environment,requestId,claimId:randomUUID(),doc,ip},idem=>sendEmail(config,doc,idem));
   switch(outcome){
    case "accepted":return json({ok:true});
    case "limited":return json({ok:false,error:"Too many attempts. Please try again later."},429);
    case "conflict":return json({ok:false,error:"This request has changed. Please review your details and start a new request."},409);
    case "busy":return json({ok:false,error:"Your request is being processed. Retry the same request in a minute."},409);
    case "review":return json({ok:false,error:"Your request is saved for review, but email delivery could not be confirmed. Please use a direct contact option if urgent."},502);
    case "pending":return json({ok:false,error:"Your request is saved, but email delivery could not be confirmed. Please retry the same request shortly."},502);
   }
  }catch{
   console.warn("Portfolio durable submission unavailable");
   return json({ok:false,error:"Submission could not be confirmed. Please retry the same request later."},503);
  }
 }
 // Existing protected-preview-only fallback. Production cannot reach this path.
 if(config.environment!=="preview")return json({ok:false,error:"Email submission is not available yet."},503);
 if(!permit(req))return json({ok:false,error:"Too many attempts. Please try again in a few minutes."},429);
 const idem="portfolio-brief/"+createHash("sha256").update(requestId+JSON.stringify(doc)).digest("hex");
 const result=await sendEmail(config,doc,idem);
 if(result.ok)return json({ok:true});
 return json({ok:false,error:result.failure==="rate_limited"?"The email service is busy. Please retry shortly.":"Sending could not be confirmed. Please retry the same request."},result.failure==="rate_limited"?429:502);
}
async function sendEmail(config:{key:string;inbox:string;sender:string},doc:SubmissionDocument,idem:string):Promise<DeliveryOutcome>{
 try{
  const result=await fetch("https://api.resend.com/emails",{method:"POST",headers:{
   Authorization:"Bearer "+config.key,
   "Content-Type":"application/json","Idempotency-Key":idem
  },body:JSON.stringify({from:config.sender,to:[config.inbox],reply_to:doc.email,subject:"Portfolio | "+submissionTitles[doc.kind],html:submissionHtml(doc),text:submissionText(doc)}),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000)});
  if(!result.ok){
   console.warn("Portfolio email rejected",result.status);
   return {ok:false,failure:result.status===429?"rate_limited":result.status===409?"unconfirmed":"rejected"};
  }
  const receipt:unknown=await result.json();
  if(!receipt||typeof receipt!=="object"||!("id" in receipt)||typeof receipt.id!=="string"||!receipt.id||receipt.id.length>200)return {ok:false,failure:"unconfirmed"};
  return {ok:true,providerId:receipt.id};
 }catch{
  console.warn("Portfolio email request failed or timed out");
  return {ok:false,failure:"unconfirmed"};
 }
}
