import type {Metadata} from "next";
import {canonicalUrl,siteName,homeTitle,homeDescription,socialImagePath} from "@/content/seo";
export const indexingEnabled=()=>process.env.VERCEL_ENV==="production"&&process.env.PORTFOLIO_INDEXING_ENABLED==="true";
export const noIndex={index:false,follow:false,noarchive:true} as const;
export function publicMetadata(path:string,title:string,description:string,type:"website"|"article"="website"):Metadata{
 const fullTitle=path==="/"?homeTitle:title+" - "+siteName;
 const desc=description.replace(/\s+/g," ").trim().slice(0,300);
 const image={url:canonicalUrl(socialImagePath),width:1200,height:630,alt:homeTitle};
 return {title:path==="/"?{absolute:homeTitle}:title,description:desc,alternates:{canonical:canonicalUrl(path)},robots:indexingEnabled()?{index:true,follow:true}:noIndex,
 openGraph:{type,title:fullTitle,description:desc,siteName,url:canonicalUrl(path),images:[image]},
 twitter:{card:"summary_large_image",title:fullTitle,description:desc,images:[image.url]}};
}
export function homepageMetadata():Metadata{
 // Owner supplies the public HTML verification token through Vercel; never read or modify it via connectors.
 const verification=process.env.VERCEL_ENV==="production"?process.env.PORTFOLIO_GOOGLE_SITE_VERIFICATION:undefined;
 return {...publicMetadata("/",homeTitle,homeDescription),...(verification&&/^[A-Za-z0-9_-]{10,200}$/.test(verification)?{verification:{google:verification}}:{})};
}
