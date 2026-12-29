import {randomUUID} from "node:crypto";
import {after} from "next/server";
import {notifyOwnerSubmission} from "@/server/owner-push";
import {workspaceEnvironment} from "@/server/workspace-environment";
import {isIP} from "node:net";
import {createSubmissionStore,readStoreConfig,storeConfigIssue,SubmissionStoreHttpError,deliverDurableSubmission,type DeliveryOutcome,type SubmissionEnvironment} from "@/server/submission-store";
import {submissionHtml} from "@/content/submission-html";
import {isReadingRoomSlug} from "@/content/reading-rooms";
import {needs,scopes,stages,submissionTitles,submissionText,isDirectSubmission,type SubmissionDocument,type SubmissionKind} from "@/content/submission";

export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=40;
const MAX_BODY=24000;
const previewSender="Beng Espoir Portfolio <onboarding@resend.dev>";
const emailPattern=/^[^\s@<>(),;:"\\\[\]]+@[^\s@<>(),;:"\\\[\]]+\.[^\s@<>(),;:"\\\[\]]+$/;
const uuidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const json=(body:object,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
/** Both preview and production require durable storage; production additionally
 * requires a verified sender and explicit owner activation. */
function configuration(){
 const environment=process.env.VERCEL_ENV as SubmissionEnvironment|undefined;
 const inbox=process.env.PORTFOLIO_INBOX;
 if(!inbox||!emailPattern.test(inbox))return null;
 if(environment!=="preview"&&environment!=="production")return null;
 const key=environment==="preview"?(process.env.RESEND_KEY_PREVIEW||process.env.RESEND_API_KEY):process.env.RESEND_API_KEY;
 if(!key)return null;
 const store=readStoreConfig(process.env);
 if(!store)return null;
 if(environment==="production"&&process.env.PORTFOLIO_PUBLIC_SUBMISSIONS_ENABLED!=="true")return null;
 const from=process.env.PORTFOLIO_RESEND_FROM;
 if(environment==="production"&&(!from||!emailPattern.test(from)||/@(?:[^@.]+\.)*resend\.dev$/i.test(from)))return null;
 const sender=from&&emailPattern.test(from)?"Beng Espoir Portfolio <"+from+">":previewSender;
 return {environment,inbox,key,sender,store:createSubmissionStore(store)};
}
function previewDiagnostic(reason:string){
 // Fixed codes only: no request data, credential values, URLs or response bodies.
 if(process.env.VERCEL_ENV==="preview")console.warn("portfolio_submission_readiness "+reason);
}
export async function GET(){
 const config=configuration();
 if(!config){
  if(process.env.VERCEL_ENV==="preview"){
   const inbox=process.env.PORTFOLIO_INBOX;
   previewDiagnostic(!inbox||!emailPattern.test(inbox)?"missing_or_invalid_inbox":!(process.env.RESEND_KEY_PREVIEW||process.env.RESEND_API_KEY)?"missing_email_key":storeConfigIssue(process.env)??"configuration_unavailable");
  }
  return json({available:false});
 }
 try{
  const available=await config.store.ready();
  if(!available)previewDiagnostic("unexpected_database_response");
  return json({available});
 }catch(error){
  previewDiagnostic(error instanceof SubmissionStoreHttpError?"database_http_"+error.status:"database_connection_or_response_error");
  return json({available:false});
 }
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
 if(!["quote","consultation","message","contact","hiring","cv","access"].includes(kind))return null;
 if(isDirectSubmission(kind)){
  const name=string(v.name,100),email=string(v.email,254),goal=string(v.goal,kind==="cv"||kind==="access"?500:1500);
  if(!name||!email||!goal||!emailPattern.test(email)||/[\r\n]/.test(name)||/[\r\n]/.test(email))return null;
  if(kind==="access"&&!isReadingRoomSlug(v.scope))return null;
  if(kind==="cv"||kind==="access"){
   const organization=string(v.organization??"",150,false);
   if(organization===null||/[\r\n]/.test(organization))return null;
   return {doc:{kind,scope:kind==="access"?String(v.scope):"",stage:"",need:"",goal,name,email,organization,message:""},requestId:v.requestId.toLowerCase()};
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
 // Only trust Vercel's overwritten client-IP header; fail closed if it is absent.
  const ip=req.headers.get("x-vercel-forwarded-for")?.trim();
  if(!ip||!isIP(ip))return json({ok:false,error:"Submission could not be verified. Please use a direct contact option."},503);
  try{
   const outcome=await deliverDurableSubmission(config.store,{environment:config.environment,requestId,claimId:randomUUID(),doc,ip},idem=>sendEmail(config,doc,idem));
   switch(outcome){
    case "accepted":if(workspaceEnvironment()===config.environment)after(()=>notifyOwnerSubmission(requestId));return json({ok:true});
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
