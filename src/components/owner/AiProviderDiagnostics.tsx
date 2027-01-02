"use client";
import {useRef,useState} from "react";
import {OwnerIcon} from "./OwnerIcon";
import s from "./projects.module.css";
type Provider="groq"|"cloudflare";
type Task="assistant"|"concept";
type Check={ok:boolean;model?:string;elapsedMs?:number;failure?:string};
const labels:Record<string,string>={not_configured:"Missing Preview configuration",rate_limited:"Provider quota or rate limit reached",rejected:"Provider rejected the request. Check token permissions and model access.",unavailable:"Provider unavailable or timed out",invalid_output:"Response did not pass JSON validation"};
export function AiProviderDiagnostics({configured}:{configured:Record<Provider,boolean>}){
 const [checks,setChecks]=useState<Record<string,Check>>({}),[busy,setBusy]=useState<string|null>(null),[error,setError]=useState("");
 const lock=useRef(false);
 async function test(provider:Provider,task:Task){
  if(lock.current)return;lock.current=true;const key=provider+":"+task;setBusy(key);setError("");
  try{
   const res=await fetch("/api/owner/ai-test?provider="+provider+"&task="+task,{method:"POST",cache:"no-store"});
   if(!res.ok){
    const detail=await res.json().catch(()=>null);
    const reasons:Record<string,string>={preview_required:"Open the Preview deployment.",origin_rejected:"Request origin rejected. Reload this dashboard and retry.",verification_required:"Session requires email verification. Sign in again.",unexpected_body:"Unexpected test request body.",invalid_body:"Could not read test request.",invalid_selection:"Invalid model selection.",internal_error:"Internal diagnostic error."};
    throw Error((reasons[detail?.reason]??"Diagnostic request failed")+" (HTTP "+res.status+").");
   }
   const data=await res.json() as Check;
   if(typeof data.ok!=="boolean"||typeof data.model!=="string")throw Error("Invalid test response.");
   setChecks(old=>({...old,[key]:data}));
  }catch(e){setError(e instanceof Error?e.message:"Test unavailable.");}
  finally{lock.current=false;setBusy(null);}
 }
 return <section className={s.manager} aria-label="AI provider diagnostics">
  <h2 className={s.iconHeading}><OwnerIcon name="settings" size={22}/>AI providers</h2>
  <p>Private Preview diagnostics. Each test makes one small request with fictional data. No visitor-facing AI is enabled.</p>
  {(["groq","cloudflare"] as const).map(provider=><div key={provider} className={s.section}>
   <div className={s.top}><h3>{provider==="groq"?"Groq — Primary":"Cloudflare — Backup"}</h3><span className={s.tag}>{configured[provider]?"Configured in Preview":"Missing Preview configuration"}</span></div>
   {(["assistant","concept"] as const).map(task=>{const key=provider+":"+task,result=checks[key];return <div key={task} className={s.grantRow}><div><strong>{task==="assistant"?"GPT-OSS 20B":"GPT-OSS 120B"}</strong><p>{task==="assistant"?"Portfolio assistant":"Access One"}</p>{result&&<p role="status">{result.ok?"Validated JSON response · "+result.elapsedMs+" ms":labels[result.failure??""]??"Test failed"}</p>}</div><button className={s.primary} disabled={!configured[provider]||busy!==null} onClick={()=>void test(provider,task)}><OwnerIcon name="check" size={16}/>{busy===key?"Testing…":"Test connection"}</button></div>;})}
  </div>)}
  {error&&<p role="alert" className={s.error}>{error}</p>}
  <p className={s.hint}>Keep both accounts on their free plans. Passing a test confirms model access at that moment; it does not establish ongoing free quota or production readiness.</p>
 </section>;
}
