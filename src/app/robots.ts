import type {MetadataRoute} from "next";
import {indexingEnabled} from "@/server/seo";
import {canonicalUrl} from "@/content/seo";
export default function robots():MetadataRoute.Robots{
 // Preview is deployment-protected and has noindex response headers as well.
 if(process.env.VERCEL_ENV!=="production")return {rules:{userAgent:"*",disallow:"/"}};
 // Permit crawling so robots meta/noindex headers can be discovered. No private URLs are in the sitemap.
 return {rules:{userAgent:"*",allow:"/"},...(indexingEnabled()?{sitemap:canonicalUrl("/sitemap.xml")}:{})};
}
