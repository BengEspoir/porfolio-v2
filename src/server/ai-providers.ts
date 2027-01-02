import "server-only";

/** Preview-only provider foundation. No public API, tools, browsing, or executable output.
 * Future visitor-facing features must add durable usage limits before activation.
 */
export type AiProvider="groq"|"cloudflare";
export type AiTask="assistant"|"concept";
export type AiFailure="not_configured"|"rate_limited"|"rejected"|"unavailable"|"invalid_output";
type Result<T>={ok:true;provider:AiProvider;model:string;data:T}|{ok:false;provider:AiProvider;failure:AiFailure};
type Spec<T>={task:AiTask;system:string;input:string;schema:Record<string,unknown>;validate:(value:unknown)=>value is T};
const models={
 groq:{assistant:"openai/gpt-oss-20b",concept:"openai/gpt-oss-120b"},
 cloudflare:{assistant:"@cf/openai/gpt-oss-20b",concept:"@cf/openai/gpt-oss-120b"}
} as const;
function configured(provider:AiProvider){
 if(process.env.VERCEL_ENV!=="preview")return null;
 if(provider==="groq"){
  const key=process.env.GROQ_API_KEY?.trim();
  return key?{key,url:"https://api.groq.com/openai/v1/chat/completions"}:null;
 }
 const key=process.env.CLOUDFLARE_API_TOKEN?.trim(),account=process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
 if(!key||!account||!/^[0-9a-f]{32}$/i.test(account))return null;
 return {key,url:"https://api.cloudflare.com/client/v4/accounts/"+account+"/ai/v1/chat/completions"};
}
export function aiProviderAvailability(){return {groq:Boolean(configured("groq")),cloudflare:Boolean(configured("cloudflare"))};}
function content(value:unknown):string|null{
 if(!value||typeof value!=="object"||!("choices" in value)||!Array.isArray(value.choices))return null;
 const message=value.choices[0]?.message;
 return typeof message?.content==="string"&&message.content.length<=12000?message.content:null;
}
async function boundedResponse(response:Response):Promise<unknown>{
 if(!response.body)throw Error("Missing response");
 const reader=response.body.getReader(),decoder=new TextDecoder();let raw="",size=0;
 try{
  while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>64000){await reader.cancel();throw Error("Oversized response");}raw+=decoder.decode(value,{stream:true});}
  return JSON.parse(raw+decoder.decode());
 }finally{reader.releaseLock();}
}
export async function requestValidated<T>(provider:AiProvider,spec:Spec<T>,request:typeof fetch=fetch):Promise<Result<T>>{
 const cfg=configured(provider);
 if(!cfg)return {ok:false,provider,failure:"not_configured"};
 const schema=JSON.stringify(spec.schema);
 if(spec.system.length>12000||spec.input.length>4000||schema.length>6000)return {ok:false,provider,failure:"rejected"};
 const model=models[provider][spec.task];
 const messages=[{role:"system",content:spec.system+"\nReturn only a JSON object conforming to this schema: "+schema},{role:"user",content:spec.input}];
 // Groq supports strict schema mode for both approved models. Cloudflare's
 // JSON response is checked locally rather than assuming equivalent strict support.
 const body=provider==="groq"?{model,messages,stream:false,reasoning_effort:"low",max_completion_tokens:1024,response_format:{type:"json_schema",json_schema:{name:"portfolio_result",strict:true,schema:spec.schema}}}:{model,messages,stream:false,max_tokens:1024,options:{rejectIfBusy:true}};
 try{
  const response=await request(cfg.url,{method:"POST",headers:{Authorization:"Bearer "+cfg.key,"Content-Type":"application/json"},body:JSON.stringify(body),signal:AbortSignal.timeout(12000),cache:"no-store",redirect:"error"});
  if(!response.ok){await response.body?.cancel().catch(()=>{});return {ok:false,provider,failure:response.status===429?"rate_limited":response.status>=500||response.status===408?"unavailable":"rejected"};}
  const raw=content(await boundedResponse(response));
  if(!raw)return {ok:false,provider,failure:"invalid_output"};
  let data:unknown;try{data=JSON.parse(raw);}catch{return {ok:false,provider,failure:"invalid_output"};}
  return spec.validate(data)?{ok:true,provider,model,data}:{ok:false,provider,failure:"invalid_output"};
 }catch{return {ok:false,provider,failure:"unavailable"};}
}
/** One attempt per provider at most. Future callers must first reserve a quota. */
export async function generateWithFallback<T>(spec:Spec<T>):Promise<Result<T>>{
 const primary=await requestValidated("groq",spec);
 if(primary.ok)return primary;
 return requestValidated("cloudflare",spec);
}
/** Fixed, synthetic owner-only test. Never send an actual visitor brief or account data. */
export async function probeAiProvider(provider:AiProvider,task:AiTask){
 const start=Date.now();
 const result=await requestValidated(provider,{
  task,system:"You are testing a structured JSON interface. Return exactly the requested object.",
  input:'Return {"status":"ready"}.',schema:{type:"object",properties:{status:{type:"string",enum:["ready"]}},required:["status"],additionalProperties:false},
  validate:(v:unknown):v is {status:"ready"}=>Boolean(v&&typeof v==="object"&&Object.keys(v).length===1&&"status" in v&&v.status==="ready")
 });
 // Report sanitized status only. Never expose provider response bodies, secrets or generated text.
 return {ok:result.ok,provider,task,model:models[provider][task],elapsedMs:Date.now()-start,...(result.ok?{}:{failure:result.failure})};
}
