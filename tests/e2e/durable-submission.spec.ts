import {expect,test} from "@playwright/test";
import {createSubmissionStore,deliverDurableSubmission,readStoreConfig,storeConfigIssue} from "../../src/server/submission-store";
const config={url:"https://example.supabase.co",key:"sb_secret_synthetic",rateSecret:"x".repeat(32)};
const input={environment:"preview" as const,requestId:"11111111-1111-4111-8111-111111111111",claimId:"22222222-2222-4222-8222-222222222222",doc:{kind:"cv" as const,scope:"",stage:"",need:"",goal:"Test",name:"Synthetic",email:"test@example.invalid"},ip:"192.0.2.10"};
const json=(v:unknown)=>Response.json(v);

test("store configuration is server-only and requires a valid secret and HTTPS Supabase URL",()=>{
 expect(readStoreConfig({PORTFOLIO_SUPABASE_URL:config.url,PORTFOLIO_SUPABASE_SECRET_KEY:config.key,PORTFOLIO_RATE_LIMIT_SECRET:config.rateSecret})).toEqual(config);
 expect(readStoreConfig({PORTFOLIO_SUPABASE_URL:"https://example.invalid",PORTFOLIO_SUPABASE_SECRET_KEY:config.key,PORTFOLIO_RATE_LIMIT_SECRET:config.rateSecret})).toBeNull();
 expect(readStoreConfig({PORTFOLIO_SUPABASE_URL:config.url,PORTFOLIO_SUPABASE_SECRET_KEY:"sb_publishable_example",PORTFOLIO_RATE_LIMIT_SECRET:config.rateSecret})).toBeNull();
});
test("only a claimed lease sends, and the raw IP is never sent to storage",async()=>{
 const calls:string[]=[];
 const store=createSubmissionStore(config,async(url,init)=>{
  calls.push(String(url));
  const body=JSON.parse(String(init?.body));
  if(String(url).endsWith("portfolio_claim_submission")){
   expect(body.p_ip_hash).toMatch(/^[a-f0-9]{64}$/);expect(JSON.stringify(body)).not.toContain(input.ip);
   return json("send");
  }
  expect(body.p_provider_id).toBe("provider-receipt");return json(true);
 });
 expect(await deliverDurableSubmission(store,input,async key=>{
  expect(key).toBe("portfolio-submission/preview/"+input.requestId);return {ok:true,providerId:"provider-receipt"};
 })).toBe("accepted");
 expect(calls).toHaveLength(2);
});
for(const decision of ["accepted","limited","conflict","busy","review"] as const){
 test("non-send claim does not call email provider: "+decision,async()=>{
  const store=createSubmissionStore(config,async()=>json(decision));
  let sent=false;
  expect(await deliverDurableSubmission(store,input,async()=>{sent=true;return {ok:true,providerId:"unexpected"};})).toBe(decision);
  expect(sent).toBe(false);
 });
}
test("provider failure is saved and stable retry key is reused",async()=>{
 let result="send";const keys:string[]=[];
 const store=createSubmissionStore(config,async(url,init)=>{
  if(String(url).endsWith("portfolio_claim_submission"))return json("send");
  const body=JSON.parse(String(init?.body));expect(body.p_failure).toBe(result==="send"?"unconfirmed":null);return json(true);
 });
 expect(await deliverDurableSubmission(store,input,async key=>{keys.push(key);throw new Error("simulated timeout");})).toBe("pending");
 result="retry";
 expect(await deliverDurableSubmission(store,{...input,claimId:"33333333-3333-4333-8333-333333333333"},async key=>{keys.push(key);return {ok:true,providerId:"receipt"};})).toBe("accepted");
 expect(keys[0]).toBe(keys[1]);
});
test("store outage or unconfirmed finalization does not report success",async()=>{
 let sent=false;
 const broken=createSubmissionStore(config,async()=>new Response(null,{status:503}));
 await expect(deliverDurableSubmission(broken,input,async()=>{sent=true;return {ok:true,providerId:"receipt"};})).rejects.toThrow();
 expect(sent).toBe(false);
 const stale=createSubmissionStore(config,async(url)=>json(String(url).endsWith("portfolio_claim_submission")?"send":false));
 await expect(deliverDurableSubmission(stale,input,async()=>({ok:true,providerId:"receipt"}))).rejects.toThrow("finalization");
});

test("UUID case cannot change the provider idempotency key",async()=>{
 const id="aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
 const keys:string[]=[];
 const store=createSubmissionStore(config,async(url,init)=>{
  if(String(url).endsWith("portfolio_claim_submission")){
   expect(JSON.parse(String(init?.body)).p_request_id).toBe(id);return json("send");
  }
  return json(true);
 });
 for(const requestId of [id,id.toUpperCase()]){
  await deliverDurableSubmission(store,{...input,requestId},async key=>{keys.push(key);return {ok:true,providerId:"receipt"};});
 }
 expect(keys[0]).toBe(keys[1]);
});

test("missing or partial durable store configuration cannot be treated as available",()=>{
 expect(readStoreConfig({})).toBeNull();
 expect(readStoreConfig({PORTFOLIO_SUPABASE_URL:config.url})).toBeNull();
 expect(readStoreConfig({PORTFOLIO_SUPABASE_URL:config.url,PORTFOLIO_SUPABASE_SECRET_KEY:config.key})).toBeNull();
});

test("configuration diagnostics use fixed codes without revealing values",()=>{
 expect(storeConfigIssue({})).toBe("missing_supabase_url");
 expect(storeConfigIssue({PORTFOLIO_SUPABASE_URL:"https://example.invalid"})).toBe("invalid_supabase_url");
 expect(storeConfigIssue({PORTFOLIO_SUPABASE_URL:config.url})).toBe("missing_supabase_secret_key");
 expect(storeConfigIssue({PORTFOLIO_SUPABASE_URL:config.url,PORTFOLIO_SUPABASE_SECRET_KEY:"sb_publishable_test"})).toBe("invalid_supabase_secret_key");
 expect(storeConfigIssue({PORTFOLIO_SUPABASE_URL:config.url,PORTFOLIO_SUPABASE_SECRET_KEY:config.key})).toBe("missing_rate_limit_secret");
 expect(storeConfigIssue({PORTFOLIO_SUPABASE_URL:config.url,PORTFOLIO_SUPABASE_SECRET_KEY:config.key,PORTFOLIO_RATE_LIMIT_SECRET:"short"})).toBe("short_rate_limit_secret");
 expect(storeConfigIssue({PORTFOLIO_SUPABASE_URL:config.url,PORTFOLIO_SUPABASE_SECRET_KEY:config.key,PORTFOLIO_RATE_LIMIT_SECRET:config.rateSecret})).toBeNull();
});
