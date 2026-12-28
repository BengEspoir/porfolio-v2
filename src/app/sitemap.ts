import type {MetadataRoute} from "next";
import {indexingEnabled} from "@/server/seo";
import {canonicalUrl,intendedIndexPaths} from "@/content/seo";
export default function sitemap():MetadataRoute.Sitemap{
 // The released site currently uses original source content, not Preview drafts or overrides.
 // No fabricated lastModified values.
 return indexingEnabled()?intendedIndexPaths().map(path=>({url:canonicalUrl(path)})):[];
}
