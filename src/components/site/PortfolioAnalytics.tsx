"use client";
import {usePathname} from "next/navigation";
import {useEffect} from "react";
import {useReportWebVitals} from "next/web-vitals";
import {normalizedPath,metrics,type Source,type Device,type AnalyticsEvent,type Metric} from "@/content/analytics";
type View={event:AnalyticsEvent;sent:Promise<boolean>};
let visit:string|null=null,initial:View|null=null,current:View|null=null,entrySource:Source="direct";
let enteredFromPrivate=false;
function allowed(){return typeof window!=="undefined"&&!!window.crypto?.randomUUID&&navigator.doNotTrack!=="1"&&(window as Window&{doNotTrack?:string}).doNotTrack!=="1"&&!(navigator as Navigator&{globalPrivacyControl?:boolean}).globalPrivacyControl&&!navigator.webdriver;}
function source():Source{
 try{if(!document.referrer)return "direct";const u=new URL(document.referrer);if(u.origin===location.origin)return "internal";const h=u.hostname.toLowerCase();
 if(/(^|\.)(google\.[a-z.]+|bing\.com|duckduckgo\.com|yahoo\.com|search\.brave\.com)$/.test(h))return "search";
 if(/(^|\.)(linkedin\.com|facebook\.com|instagram\.com|tiktok\.com|twitter\.com|x\.com|t\.co|whatsapp\.com|reddit\.com|substack\.com|youtu\.be|youtube\.com)$/.test(h))return "social";return "referral";
 }catch{return "direct";}
}
function device():Device{return innerWidth<=600?"mobile":innerWidth<=1024?"tablet":"desktop";}
async function send(event:AnalyticsEvent){try{const r=await fetch("/api/analytics",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(event),keepalive:true,cache:"no-store"});return r.status===204;}catch{return false;}}
const vital:Parameters<typeof useReportWebVitals>[0]=metric=>{
 if(!allowed()||!initial||current!==initial||!metrics.includes(metric.name as Metric)||!Number.isFinite(metric.value))return;
 const v=initial;void v.sent.then(ok=>{if(ok)return send({...v.event,kind:metric.name as Metric,value:metric.value});});
};
export function PortfolioAnalytics({production=false}:{production?:boolean}){
 const pathname=usePathname();
 useReportWebVitals(vital);
 useEffect(()=>{
 if(!allowed()||production&&location.hostname!=="bengespoir.vercel.app")return;
 const path=normalizedPath(pathname);
 if(!path){current=null;initial=null;enteredFromPrivate=true;return;}
 if(!visit){visit=crypto.randomUUID();entrySource=source();}
 if(!current||current.event.path!==path){
 if(initial){initial=null;enteredFromPrivate=true;}
 const e:AnalyticsEvent={id:crypto.randomUUID(),visit,path,kind:"view",source:entrySource,device:device(),value:null};
 const v={event:e,sent:send(e)};current=v;
 if(!initial&&!enteredFromPrivate)initial=v;
 }
 const v=current;let timer:ReturnType<typeof setTimeout>|undefined,done=false,closed=false;
 const start=()=>{clearTimeout(timer);if(!done&&!closed&&document.visibilityState==="visible")timer=setTimeout(()=>{done=true;void v.sent.then(ok=>{if(ok)return send({...v.event,kind:"engaged"});});},10000);};
 start();document.addEventListener("visibilitychange",start);
 return()=>{closed=true;clearTimeout(timer);document.removeEventListener("visibilitychange",start);};
 },[pathname,production]);
 return null;
}
