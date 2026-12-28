import {cache} from "react";
import {readStoreConfig} from "./submission-store";
import {originalInsights,validInsightPublication,type InsightEntry} from "@/content/managed-insights";
export const portfolioInsights=cache(async():Promise<InsightEntry[]>=>{
 if(process.env.VERCEL_ENV!=="preview")return originalInsights;
 const config=readStoreConfig(process.env);if(!config||config.url!=="https://xayoyhsvnqozorelxzia.supabase.co")return originalInsights;
 const r=await fetch(config.url+"/rest/v1/rpc/portfolio_owner_insight_publications",{method:"POST",headers:{apikey:config.key,"Content-Type":"application/json"},body:"{}",cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000)});
 if(!r.ok)throw new Error("Preview insights unavailable");
 const rows:unknown=await r.json();if(!Array.isArray(rows)||!rows.every(validInsightPublication))throw new Error("Invalid insight snapshots");
 const map=new Map(originalInsights.map(x=>[x.slug,x]));
 for(const row of rows){if(row.hidden)map.delete(row.slug);else if(row.document)map.set(row.slug,{slug:row.slug,document:row.document,managed:true});}
 return [...map.values()].sort((a,b)=>a.document.order-b.document.order||a.slug.localeCompare(b.slug));
});
