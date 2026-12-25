import {createHash} from "node:crypto";
import {submissionHtml} from "@/content/submission-html";
import {needs,scopes,stages,submissionTitles,submissionText,isDirectSubmission,type SubmissionDocument,type SubmissionKind} from "@/content/submission";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const MAX_BODY=24000;
const sender="Beng Espoir Portfolio <onboarding@resend.dev>";
const emailPattern=/^[^\s@<>(),;:"\\\[\]]+@[^\s@<>(),;:"\\\[\]]+\.[^\s@<>(),;:"\\\[\]]+$/;
const uuidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const json=(body:object,status=200)=>Response.json(body,{status,headers:{"Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
function previewKey(){return process.env.VERCEL_ENV==="preview"?(process.env.RESEND_KEY_PREVIEW||process.env.RESEND_API_KEY):undefined;}
function configured(){
 return Boolean(previewKey()&&process.env.PORTFOLIO_INBOX&&emailPattern.test(process.env.PORTFOLIO_INBOX));
}
/** Public production deliberately fails closed until durable abuse protection
 * has been installed and reviewed. This first test runs on protected Preview.
 */
export async function GET(){return json({available:configured()});}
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
   return {doc:{kind,scope:"",stage:"",need:"",goal,name,email,organization,message:""},requestId:v.requestId};
  }
  return {doc:{kind,scope:"",stage:"",need:"",goal,name,email,message:""},requestId:v.requestId};
 }
 const scope=string(v.scope,80),stage=string(v.stage,80),need=string(v.need,100);
 const goal=string(v.goal,1500),name=string(v.name,100),email=string(v.email,254),message=string(v.message??"",1000,false);
 if(!scope||!stage||!need||!goal||!name||!email||message===null||!emailPattern.test(email)||/[\r\n]/.test(email)||/[\r\n]/.test(name))return null;
 if(!(scopes as readonly string[]).includes(scope)||!(stages as readonly string[]).includes(stage)||!needs[scope]?.includes(need))return null;
 return {doc:{kind,scope,stage,need,goal,name,email,message},requestId:v.requestId};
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
 if(!configured())return json({ok:false,error:"Email submission is not available yet."},503);
 const host=req.headers.get("host"),origin=req.headers.get("origin");
 if(!host||origin!=="https://"+host||req.headers.get("sec-fetch-site")==="cross-site")return json({ok:false,error:"Invalid request origin."},403);
 if(!req.headers.get("content-type")?.toLowerCase().startsWith("application/json"))return json({ok:false,error:"Invalid request format."},415);
 let input:unknown;try{input=await body(req);}catch{return json({ok:false,error:"Invalid or oversized request."},400);}
 const parsed=valid(input);
 if(!parsed)return json({ok:false,error:"Please review your project and contact details."},400);
 if(!permit(req))return json({ok:false,error:"Too many attempts. Please try again in a few minutes."},429);
 const {doc,requestId}=parsed;
 const idem="portfolio-brief/"+createHash("sha256").update(requestId+JSON.stringify(doc)).digest("hex");
 try{
  const result=await fetch("https://api.resend.com/emails",{method:"POST",headers:{
   Authorization:"Bearer "+previewKey(),
   "Content-Type":"application/json","Idempotency-Key":idem
  },body:JSON.stringify({from:sender,to:[process.env.PORTFOLIO_INBOX],reply_to:doc.email,subject:"Portfolio | "+submissionTitles[doc.kind],html:submissionHtml(doc),text:submissionText(doc)}),cache:"no-store",signal:AbortSignal.timeout(12000)});
  if(!result.ok){
   // Status only. Never log provider response bodies, keys or visitor data.
   console.warn("Portfolio email rejected",result.status);
   return json({ok:false,error:result.status===429?"The email service is busy. Please retry shortly.":"Email could not be sent. Your details are still on this page."},result.status===429?429:502);
  }
  const receipt:unknown=await result.json();
  if(!receipt||typeof receipt!=="object"||!("id" in receipt)||typeof receipt.id!=="string"||!receipt.id)return json({ok:false,error:"Sending could not be confirmed. Please retry the same request."},502);
  return json({ok:true});
 }catch{
  console.warn("Portfolio email request failed or timed out");
  return json({ok:false,error:"Sending could not be confirmed. Please retry the same request."},502);
 }
}
