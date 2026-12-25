/** Server-only durable submission boundary. Never import this module into client components. */
import {createHmac} from "node:crypto";
import type {SubmissionDocument} from "@/content/submission";

export type SubmissionEnvironment="preview"|"production";
type StoreConfig={url:string;key:string;rateSecret:string};
type ClaimInput={environment:SubmissionEnvironment;requestId:string;claimId:string;doc:SubmissionDocument;ip:string};
export type DeliveryOutcome={ok:true;providerId:string}|{ok:false;failure:"rate_limited"|"rejected"|"unconfirmed"};
type ClaimResult="send"|"accepted"|"limited"|"conflict"|"busy"|"review";
type DurableOutcome=Exclude<ClaimResult,"send">|"pending";
type Store={
 ready:()=>Promise<boolean>;
 claim:(input:ClaimInput)=>Promise<ClaimResult>;
 finish:(input:ClaimInput,outcome:DeliveryOutcome)=>Promise<boolean>;
};
const envNames=["PORTFOLIO_SUPABASE_URL","PORTFOLIO_SUPABASE_SECRET_KEY","PORTFOLIO_RATE_LIMIT_SECRET"] as const;
export function storeConfigured(env:Record<string,string|undefined>){return envNames.some(name=>Boolean(env[name]));}
type StoreConfigIssue="missing_supabase_url"|"invalid_supabase_url"|"missing_supabase_secret_key"|"invalid_supabase_secret_key"|"missing_rate_limit_secret"|"short_rate_limit_secret";
export function storeConfigIssue(env:Record<string,string|undefined>):StoreConfigIssue|null{
 const [url,key,rateSecret]=envNames.map(name=>env[name]);
 if(!url)return "missing_supabase_url";
 try{
  const parsed=new URL(url);
  if(parsed.protocol!=="https:"||!/^([a-z0-9-]+)\.supabase\.co$/.test(parsed.hostname)||parsed.port||parsed.username||parsed.password||parsed.pathname!=="/"||parsed.search||parsed.hash)return "invalid_supabase_url";
 }catch{return "invalid_supabase_url";}
 if(!key)return "missing_supabase_secret_key";
 if(!key.startsWith("sb_secret_"))return "invalid_supabase_secret_key";
 if(!rateSecret)return "missing_rate_limit_secret";
 if(rateSecret.length<32)return "short_rate_limit_secret";
 return null;
}
export function readStoreConfig(env:Record<string,string|undefined>):StoreConfig|null{
 if(storeConfigIssue(env))return null;
 const [url,key,rateSecret]=envNames.map(name=>env[name]);
 return {url:new URL(url!).origin,key:key!,rateSecret:rateSecret!};
}
export class SubmissionStoreHttpError extends Error{
 constructor(public readonly status:number){super("Submission storage unavailable");}
}
export function createSubmissionStore(config:StoreConfig,request:typeof fetch=fetch):Store{
 async function rpc(name:string,args:object):Promise<unknown>{
  const response=await request(config.url+"/rest/v1/rpc/"+name,{
   method:"POST",headers:{apikey:config.key,"Content-Type":"application/json","Accept":"application/json"},
   body:JSON.stringify(args),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000)
  });
  if(!response.ok)throw new SubmissionStoreHttpError(response.status);
  return response.json();
 }
 const hash=(scope:string,value:string)=>createHmac("sha256",config.rateSecret).update(scope+":"+value).digest("hex");
 return {
  async ready(){return (await rpc("portfolio_submission_ready",{}))===true;},
  async claim(input){
   // Never persist the raw IP. Normalize IPv6 representation to avoid alternate spellings.
   const ip=input.ip.includes(":")?new URL("http://["+input.ip+"]/").hostname:input.ip;
   const result=await rpc("portfolio_claim_submission",{
    p_environment:input.environment,p_request_id:input.requestId,p_claim_id:input.claimId,p_document:input.doc,
    p_ip_hash:hash("ip",ip),p_email_hash:hash("email",(input.doc.email??"").trim().toLowerCase())
   });
   if(result==="send"||result==="accepted"||result==="limited"||result==="conflict"||result==="busy"||result==="review")return result;
   throw new Error("Invalid submission storage response");
  },
  async finish(input,outcome){
   return (await rpc("portfolio_finish_submission",{
    p_request_id:input.requestId,p_claim_id:input.claimId,
    p_provider_id:outcome.ok?outcome.providerId:null,p_failure:outcome.ok?null:outcome.failure
   }))===true;
  }
 };
}
/** The database transaction claims a single send lease before calling the provider.
 * A stable idempotency key also protects retries after a lost HTTP response. */
export async function deliverDurableSubmission(store:Store,input:ClaimInput,send:(idempotencyKey:string)=>Promise<DeliveryOutcome>):Promise<DurableOutcome>{
 // PostgreSQL treats upper/lower-case UUID spellings as the same ID.
 // Keep the external provider key canonical too.
 input={...input,requestId:input.requestId.toLowerCase()};
 const claim=await store.claim(input);
 if(claim!=="send")return claim;
 let outcome:DeliveryOutcome;
 try{outcome=await send("portfolio-submission/"+input.environment+"/"+input.requestId);}
 catch{outcome={ok:false,failure:"unconfirmed"};}
 // If finalization fails, do not claim success; the lease can expire and the same
 // provider idempotency key can be retried within the database's safe window.
 const recorded=await store.finish(input,outcome);
 if(!recorded)throw new Error("Submission finalization not confirmed");
 return outcome.ok?"accepted":"pending";
}
