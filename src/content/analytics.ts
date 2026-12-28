export const sources=["direct","search","social","referral","internal"] as const;
export const devices=["mobile","tablet","desktop"] as const;
export const metrics=["LCP","INP","CLS","TTFB","FCP"] as const;
export type Source=typeof sources[number];
export type Device=typeof devices[number];
export type Metric=typeof metrics[number];
export type AnalyticsKind="view"|"engaged"|Metric;
export const publicAnalyticsPath=(p:string)=>/^(\/|\/(?:about|work|insights|process|contact|consultation|project-brief|request-cv|expertise)|\/(?:work|insights)\/[a-z0-9]+(?:-[a-z0-9]+)*)$/.test(p)&&p.length<=100;
export function normalizedPath(p:string){if(/^\/expertise\/[a-z0-9-]+$/.test(p))return "/expertise";return publicAnalyticsPath(p)?p:null;}
export type AnalyticsEvent={id:string;visit:string;path:string;kind:AnalyticsKind;source:Source;device:Device;value:number|null};
export const uuid=(x:unknown):x is string=>typeof x==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(x);
export function validEvent(v:unknown):v is AnalyticsEvent{
 if(!v||typeof v!=="object"||Array.isArray(v))return false;const e=v as AnalyticsEvent;
 if(!uuid(e.id)||!uuid(e.visit)||typeof e.path!=="string"||!publicAnalyticsPath(e.path)||!sources.includes(e.source)||!devices.includes(e.device))return false;
 return e.kind==="view"||e.kind==="engaged"?e.value===null:metrics.includes(e.kind)&&typeof e.value==="number"&&Number.isFinite(e.value)&&e.value>=0&&e.value<=(e.kind==="CLS"?20:120000);
}
export type AnalyticsReport={since:string;days:number;views:number;visits:number;engaged:number;accepted:number;daily:{date:string;views:number;visits:number;accepted:number}[];pages:{path:string;views:number;engaged:number}[];sources:{name:string;count:number}[];devices:{name:string;count:number}[];requests:{kind:string;count:number}[];vitals:{name:Metric;samples:number;p75:number}[]};
