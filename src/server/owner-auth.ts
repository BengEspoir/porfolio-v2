/** Server boundary for the owner dashboard. Never import into a client component.
 * The project-bound publishable key is intentionally public/low privilege.
 * It is not the secret API key; no new environment variable is required.
 */
import {createHmac} from "node:crypto";
import {isIP} from "node:net";
import {cookies} from "next/headers";
import {readStoreConfig} from "./submission-store";

const projectUrl="https://xayoyhsvnqozorelxzia.supabase.co";
const publishableKey="sb_publishable_4RdQXzlMrIR9h9fMmJQY1g_FzPAL_SM";
export const OWNER_COOKIE="__Host-be-owner";
export const OWNER_SESSION_SECONDS=1800;

function ownerConfig(){
 // Preview-only until owner account and end-to-end security checks are complete.
 if(process.env.VERCEL_ENV!=="preview")return null;
 const store=readStoreConfig(process.env);
 return store?.url===projectUrl?{...store,environment:"preview" as const}:null;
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
export const isFactorId=(value:unknown):value is string=>typeof value==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
export type OwnerStage={stage:"denied"|"verified"}|{stage:"enroll"|"challenge";factorIds:string[]};
export async function ownerSessionStage(token:unknown):Promise<OwnerStage>{
 const config=ownerConfig();if(!config||!isAccessToken(token))return {stage:"denied"};
 try{
  const res=await call(config.url,"/rest/v1/rpc/portfolio_owner_mfa_state",{method:"POST",headers:{apikey:publishableKey,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({p_environment:config.environment})});
  if(!res.ok)return {stage:"denied"};
  const data=await res.json() as {stage?:unknown;factorIds?:unknown};
  if(data.stage==="verified")return {stage:"verified"};
  if((data.stage==="challenge"||data.stage==="enroll")&&Array.isArray(data.factorIds)&&data.factorIds.length<=20&&data.factorIds.every(isFactorId))return {stage:data.stage,factorIds:data.factorIds};
 }catch{}
 return {stage:"denied"};
}
export async function ownerSessionAllowed(token:unknown):Promise<boolean>{return (await ownerSessionStage(token)).stage==="verified";}
export async function currentOwnerStage(){return ownerSessionStage((await cookies()).get(OWNER_COOKIE)?.value);}
export async function currentOwnerAllowed(){return (await currentOwnerStage()).stage==="verified";}
export async function ownerAuthCall(token:string,path:string,method:"POST"|"DELETE",body?:object){
 const config=ownerConfig();if(!config||!isAccessToken(token)||!/^\/factors(?:\/[0-9a-f-]{36}(?:\/(?:challenge|verify))?)?$/i.test(path))throw new Error("Unavailable");
 return call(config.url,"/auth/v1"+path,{method,headers:{apikey:publishableKey,Authorization:"Bearer "+token,"Content-Type":"application/json"},body:body===undefined?undefined:JSON.stringify(body)});
}
export async function revokeOwnerSession(token:unknown):Promise<boolean>{
 const config=ownerConfig();if(!config||!isAccessToken(token))return false;
 try{
  const res=await call(config.url,"/auth/v1/logout?scope=local",{method:"POST",headers:{apikey:publishableKey,Authorization:"Bearer "+token}});
  return res.ok;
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
