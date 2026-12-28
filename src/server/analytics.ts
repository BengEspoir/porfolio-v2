import {createHmac} from "node:crypto";
import {isIP} from "node:net";
import {readStoreConfig} from "./submission-store";
import {workCatalog} from "@/content/work";
import {insights} from "@/content/home";
import {getPreviewPublications} from "./preview-publications";
import {portfolioInsights} from "./preview-insights";
import type {AnalyticsEvent} from "@/content/analytics";
export async function recordAnalytics(req:Request,event:AnalyticsEvent){
 if(process.env.VERCEL_ENV!=="preview")return "disabled";
 const c=readStoreConfig(process.env);if(!c||c.url!=="https://xayoyhsvnqozorelxzia.supabase.co")return "unavailable";
 const ip=req.headers.get("x-vercel-forwarded-for")?.trim();if(!ip||!isIP(ip))return "unavailable";
 if(event.kind==="view"){
 const [area,slug]=event.path.slice(1).split("/");
 if(area==="work"&&slug&&!workCatalog.some(p=>p.slug===slug)&&!(await getPreviewPublications(slug)).some(p=>p.slug===slug))return "invalid";
 if(area==="insights"&&slug&&!insights.some(p=>p.slug===slug)&&!(await portfolioInsights()).some(p=>p.slug===slug))return "invalid";
 }
 const normalized=ip.includes(":")?new URL("http://["+ip+"]/").hostname:ip;
 const budget=createHmac("sha256",c.rateSecret).update("analytics-preview:"+new Date().toISOString().slice(0,13)+":"+normalized).digest("hex");
 const r=await fetch(c.url+"/rest/v1/rpc/portfolio_analytics_record",{method:"POST",headers:{apikey:c.key,"Content-Type":"application/json"},body:JSON.stringify({p_id:event.id,p_visit:event.visit,p_kind:event.kind,p_path:event.path,p_source:event.source,p_device:event.device,p_value:event.value,p_budget:budget}),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(6000)});
 if(!r.ok)return "unavailable";return r.json() as Promise<string>;
}
