/** Server boundary for the owner dashboard. Never import into a client component.
 * The project-bound publishable key is intentionally public/low privilege.
 * It is not the secret API key; no new environment variable is required.
 */
import {createHmac,randomInt,randomUUID} from "node:crypto";
import {isIP} from "node:net";
import {cookies} from "next/headers";
import {workspaceEnvironment,workspaceStore,ownerRpcPrefix,workspaceMediaBucket} from "./workspace-environment";

const publishableKey="sb_publishable_4RdQXzlMrIR9h9fMmJQY1g_FzPAL_SM";
export const OWNER_COOKIE="__Host-be-owner";
export const OWNER_SESSION_SECONDS=1800;

function ownerConfig(){
 const env=workspaceEnvironment(),store=workspaceStore(env);
 if(!store)return null;
 if(env==="production"&&(!process.env.RESEND_API_KEY||!process.env.PORTFOLIO_RESEND_FROM||!emailPattern.test(process.env.PORTFOLIO_RESEND_FROM)||/@(?:[^@.]+\.)*resend\.dev$/i.test(process.env.PORTFOLIO_RESEND_FROM)))return null;
 return store;
}
export function ownerAuthEnabled(){return ownerConfig()!==null;}
export function isAccessToken(value:unknown):value is string{
 return typeof value==="string"&&value.length<=3500&&/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/.test(value);
}
export function isSameOriginPost(req:Request){
 const host=req.headers.get("host");
 return Boolean(host&&req.headers.get("origin")==="https://"+host&&req.headers.get("sec-fetch-site")!=="cross-site");
}
async function call(url:string,path:string,init:RequestInit){
 return fetch(url+path,{...init,cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000)});
}
export async function readLoginBody(req:Request):Promise<{email:string;password:string}|null>{
 if(req.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json")return null;
 const reader=req.body?.getReader();if(!reader)return null;
 let size=0,body="";const decoder=new TextDecoder();
 try{
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>4096){await reader.cancel();return null;}body+=decoder.decode(value,{stream:true});}
  const input:unknown=JSON.parse(body+decoder.decode());
  if(!input||typeof input!=="object"||Array.isArray(input))return null;
  const {email,password}=input as Record<string,unknown>;
  if(typeof email!=="string"||typeof password!=="string"||email.length>254||password.length<1||password.length>1024||!/^\S+@\S+\.\S+$/.test(email.trim()))return null;
  return {email:email.trim().toLowerCase(),password};
 }catch{return null;}finally{reader.releaseLock();}
}
export async function ownerLoginBudget(req:Request,scope:"owner-login"|"owner-mfa"="owner-login"):Promise<boolean>{
 const config=ownerConfig(),ip=req.headers.get("x-vercel-forwarded-for")?.trim();
 if(!config||!ip||!isIP(ip))return false;
 const normalized=ip.includes(":")?new URL("http://["+ip+"]/").hostname:ip;
 const hash=createHmac("sha256",config.rateSecret).update(scope+":"+normalized).digest("hex");
 const res=await call(config.url,"/rest/v1/rpc/portfolio_owner_login_budget",{method:"POST",headers:{apikey:config.key,"Content-Type":"application/json"},body:JSON.stringify({p_environment:config.environment,p_ip_hash:hash})});
 return res.ok&&(await res.json())===true;
}
const isUuid=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const emailPattern=/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
type Identity={userId:string;sessionId:string;email:string};
export type OwnerStage={stage:"denied"}|({stage:"verified"|"challenge";challengeId:string|null;otpVerified:boolean;pauseUntil:string|null}&Identity);
export async function ownerSessionStage(token:unknown):Promise<OwnerStage>{
 const config=ownerConfig();if(!config||!isAccessToken(token))return {stage:"denied"};
 try{
  const res=await call(config.url,"/rest/v1/rpc/portfolio_owner_email_state",{method:"POST",headers:{apikey:publishableKey,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({p_environment:config.environment})});
  if(!res.ok)return {stage:"denied"};
  const d=await res.json() as Record<string,unknown>;
  if((d.stage==="verified"&&d.otpVerified===true||d.stage==="challenge")&&isUuid(d.userId)&&isUuid(d.sessionId)&&typeof d.email==="string"&&d.email.length<=254&&emailPattern.test(d.email))return {stage:d.stage,userId:d.userId,sessionId:d.sessionId,email:d.email,challengeId:isUuid(d.challengeId)?d.challengeId:null,otpVerified:d.otpVerified===true,pauseUntil:typeof d.pauseUntil==="string"?d.pauseUntil:null};
 }catch{}
 return {stage:"denied"};
}
export async function ownerSessionAllowed(token:unknown):Promise<boolean>{return (await ownerSessionStage(token)).stage==="verified";}
export async function currentOwnerStage(){return ownerSessionStage((await cookies()).get(OWNER_COOKIE)?.value);}
export async function currentOwnerAllowed(){return (await currentOwnerStage()).stage==="verified";}
function otpDigest(secret:string,environment:string,session:string,id:string,code:string){return createHmac("sha256",secret).update("owner-email-otp:v1:"+environment+":"+session+":"+id+":"+code).digest("hex");}
async function otpRpc(name:"issue"|"verify",identity:Identity,id:string,digest:string){
 const config=ownerConfig();if(!config)throw new Error("Unavailable");
 const res=await call(config.url,"/rest/v1/rpc/portfolio_owner_email_"+name,{method:"POST",headers:{apikey:config.key,"Content-Type":"application/json"},body:JSON.stringify({p_environment:config.environment,p_user_id:identity.userId,p_session_id:identity.sessionId,p_email:identity.email,p_challenge_id:id,p_digest:digest})});
 if(!res.ok)throw new Error("Owner verification unavailable");
 return res.json() as Promise<unknown>;
}
export async function sendOwnerCode(token:string):Promise<"sent"|"limited"|"unavailable"|"verified"|"denied">{
 const config=ownerConfig(),state=await ownerSessionStage(token);
 if(!config||state.stage==="denied")return "denied";
 if(state.stage==="verified")return "verified";
 const key=config.environment==="preview"?(process.env.RESEND_KEY_PREVIEW||process.env.RESEND_API_KEY):process.env.RESEND_API_KEY;
 const from=process.env.PORTFOLIO_RESEND_FROM;
 if(!key)return "unavailable";
 const sender=from&&emailPattern.test(from)?"Beng Espoir Portfolio <"+from+">":"Beng Espoir Portfolio <onboarding@resend.dev>";
 const id=randomUUID(),code=String(randomInt(0,1000000)).padStart(6,"0");
 const issued=await otpRpc("issue",state,id,otpDigest(config.rateSecret,config.environment,state.sessionId,id,code));
 if(issued==="limited"||issued==="verified")return issued;
 if(issued!=="send")return "unavailable";
 try{
  const res=await fetch("https://api.resend.com/emails",{method:"POST",headers:{Authorization:"Bearer "+key,"Content-Type":"application/json","Idempotency-Key":"portfolio-owner-code/"+id},body:JSON.stringify({from:sender,to:[state.email],subject:"Your portfolio sign-in code",text:"Your one-time owner sign-in code is "+code+". It expires in 5 minutes. Never share this code. If you did not request it, ignore this email."}),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000)});
  if(!res.ok){console.warn("owner_email_delivery_http_"+res.status);return "unavailable";}
  const receipt=await res.json() as {id?:unknown};
  return typeof receipt.id==="string"&&receipt.id.length>0?"sent":"unavailable";
 }catch{console.warn("owner_email_delivery_unconfirmed");return "unavailable";}
}
export async function verifyOwnerCode(token:string,code:string):Promise<boolean>{
 const config=ownerConfig(),state=await ownerSessionStage(token);
 if(!config||state.stage!=="challenge"||!state.challengeId||!/^\d{6}$/.test(code))return false;
 return await otpRpc("verify",state,state.challengeId,otpDigest(config.rateSecret,config.environment,state.sessionId,state.challengeId,code))===true&&(await ownerSessionStage(token)).stage==="verified";
}
export async function revokeOwnerSession(token:unknown):Promise<boolean>{
 const config=ownerConfig();if(!config||!isAccessToken(token))return false;
 try{
  const res=await call(config.url,"/auth/v1/logout?scope=local",{method:"POST",headers:{apikey:publishableKey,Authorization:"Bearer "+token}});
  // An expired or explicitly unauthorized token cannot authorize another owner request.
  return res.ok||res.status===401;
 }catch{return false;}
}
export async function signInOwner(email:string,password:string):Promise<{token:string;maxAge:number}|null>{
 const config=ownerConfig();if(!config)return null;
 const res=await call(config.url,"/auth/v1/token?grant_type=password",{method:"POST",headers:{apikey:publishableKey,"Content-Type":"application/json"},body:JSON.stringify({email,password})});
 if(!res.ok)return null;
 const data=await res.json() as {access_token?:unknown;expires_in?:unknown};
 const token=data.access_token;
 if(!isAccessToken(token))return null;
 if(typeof data.expires_in!=="number"||!Number.isFinite(data.expires_in)||data.expires_in<=0||(await ownerSessionStage(token)).stage==="denied"){await revokeOwnerSession(token);return null;}
 // Do not persist refresh tokens. All access stops within 30 minutes and
 // live membership/session checks invalidate access earlier on revocation.
 return {token,maxAge:Math.min(OWNER_SESSION_SECONDS,Math.floor(data.expires_in))};
}

/** Calls owner-only database RPCs with the verified user's JWT, never a service key. */
export async function ownerProjectRpc(name:"drafts"|"save"|"remove"|"publications"|"publish"|"unpublish",args:object):Promise<unknown>{
 const config=ownerConfig(),token=(await cookies()).get(OWNER_COOKIE)?.value;
 if(!config||!isAccessToken(token)||!(await ownerSessionAllowed(token)))throw new Error("Owner verification required");
 const res=await call(config.url,"/rest/v1/rpc/"+ownerRpcPrefix(config.environment)+"project_"+(name==="drafts"?"drafts":name),{method:"POST",headers:{apikey:publishableKey,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(args)});
 if(!res.ok)throw new Error("Project storage unavailable");
 return res.json();
}

/** Storage requests run with the verified user's JWT; no service key used. */
export async function ownerMediaRequest(path:string,init:RequestInit={}):Promise<Response>{
 const config=ownerConfig(),token=(await cookies()).get(OWNER_COOKIE)?.value;
 if(!config||!isAccessToken(token)||!(await ownerSessionAllowed(token)))throw new Error("Owner verification required");
 const bucket=workspaceMediaBucket(config.environment);
 const objectPath=new RegExp("^/object/(?:authenticated/)?"+bucket+"/"+config.environment+"/[a-z0-9-]+/[0-9a-f-]{36}\\.(?:png|jpg|webp)$");
 if(path!=="/object/list/"+bucket&&!objectPath.test(path))throw new Error("Invalid media path");
 const headers=new Headers(init.headers);headers.set("apikey",publishableKey);headers.set("Authorization","Bearer "+token);
 return fetch(config.url+"/storage/v1"+path,{...init,headers,cache:"no-store",redirect:"error",signal:AbortSignal.timeout(15000)});
}

export async function ownerInboxRpc(name:"list"|"update",args:object):Promise<unknown>{
 const config=ownerConfig(),token=(await cookies()).get(OWNER_COOKIE)?.value;
 if(!config||!isAccessToken(token)||!(await ownerSessionAllowed(token)))throw new Error("Owner authorization required");
 const res=await call(config.url,"/rest/v1/rpc/"+ownerRpcPrefix(config.environment)+"inbox_"+name,{method:"POST",headers:{apikey:publishableKey,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(args)});
 if(!res.ok)throw new Error("Inbox unavailable");
 return res.json();
}

/** Private access operations always use the owner's own JWT. */
export async function ownerAccessRpc(name:"list"|"decision"|"issue"|"revoke"|"room"|"demo_check",args:object):Promise<unknown>{
 const config=ownerConfig(),token=(await cookies()).get(OWNER_COOKIE)?.value;
 if(!config||!isAccessToken(token)||!(await ownerSessionAllowed(token)))throw new Error("Owner authorization required");
 const res=await call(config.url,"/rest/v1/rpc/"+ownerRpcPrefix(config.environment)+"access_"+name,{method:"POST",headers:{apikey:publishableKey,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(args)});
 if(!res.ok)throw new Error("Private access unavailable");
 return res.json();
}

export async function ownerInsightRpc(name:"drafts"|"publications"|"save"|"remove"|"publish",args:object):Promise<unknown>{
 const config=ownerConfig(),token=(await cookies()).get(OWNER_COOKIE)?.value;
 if(!config||!isAccessToken(token)||!(await ownerSessionAllowed(token)))throw new Error("Owner authorization required");
 const res=await call(config.url,"/rest/v1/rpc/"+ownerRpcPrefix(config.environment)+"insight_"+name,{method:"POST",headers:{apikey:publishableKey,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(args)});
 if(!res.ok)throw new Error("Insight storage unavailable");return res.json();
}

export async function ownerPushDevice(action:"list"|"subscribe"|"remove"|"test",id:string|null=null,endpoint:string|null=null,label:string|null=null):Promise<unknown>{
 const config=ownerConfig(),token=(await cookies()).get(OWNER_COOKIE)?.value;
 if(!config||!isAccessToken(token)||!(await ownerSessionAllowed(token)))throw new Error("Owner authorization required");
 const r=await call(config.url,"/rest/v1/rpc/"+ownerRpcPrefix(config.environment)+"push_device",{method:"POST",headers:{apikey:publishableKey,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({p_action:action,p_id:id,p_endpoint:endpoint,p_label:label})});
 if(!r.ok)throw new Error("Push settings unavailable");return r.json();
}

export async function ownerTestimonialRpc(name:"drafts"|"publications"|"save"|"remove"|"publish",args:object):Promise<unknown>{
 const config=ownerConfig(),token=(await cookies()).get(OWNER_COOKIE)?.value;
 if(!config||!isAccessToken(token)||!(await ownerSessionAllowed(token)))throw new Error("Owner authorization required");
 const res=await call(config.url,"/rest/v1/rpc/"+ownerRpcPrefix(config.environment)+"testimonial_"+name,{method:"POST",headers:{apikey:publishableKey,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify(args)});
 if(!res.ok)throw new Error("Testimonial storage unavailable");return res.json();
}

export async function ownerAnalyticsReport(days:number):Promise<unknown>{
 const config=ownerConfig(),token=(await cookies()).get(OWNER_COOKIE)?.value;
 if(!config||!isAccessToken(token)||!(await ownerSessionAllowed(token)))throw new Error("Owner authorization required");
 const res=await call(config.url,"/rest/v1/rpc/"+ownerRpcPrefix(config.environment)+"analytics_report",{method:"POST",headers:{apikey:publishableKey,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({p_days:days})});
 if(!res.ok)throw new Error("Analytics unavailable");return res.json();
}
