import {canonicalUrl,homeDescription,homeTitle,siteName,siteOrigin,socialImagePath} from "@/content/seo";
type Entry=Record<string,unknown>;
const personId=canonicalUrl("/#person");
const websiteId=canonicalUrl("/#website");
const person:Entry={"@type":"Person","@id":personId,name:siteName,url:canonicalUrl("/about"),image:canonicalUrl("/media/portrait.webp"),jobTitle:["Product Designer","Software Engineer"]};
export function SeoJsonLd({entries}:{entries:Entry[]}){
 // Escape '<' to prevent owner-authored text from terminating the script element.
 const json=JSON.stringify({"@context":"https://schema.org","@graph":entries}).replace(/</g,"\\u003c");
 return <script type="application/ld+json" dangerouslySetInnerHTML={{__html:json}}/>;
}
export function breadcrumbs(items:{name:string;path:string}[]):Entry{return {"@type":"BreadcrumbList","@id":canonicalUrl(items[items.length-1].path)+"#breadcrumb",itemListElement:items.map((x,i)=>({"@type":"ListItem",position:i+1,name:x.name,item:canonicalUrl(x.path)}))};}
export function HomeSchema(){return <SeoJsonLd entries={[person,{"@type":"WebSite","@id":websiteId,url:siteOrigin+"/",name:siteName,description:homeDescription,publisher:{"@id":personId}},{"@type":"WebPage","@id":canonicalUrl("/#webpage"),url:canonicalUrl("/"),name:homeTitle,about:{"@id":personId},isPartOf:{"@id":websiteId}}]}/>;}
export function AboutSchema(){return <SeoJsonLd entries={[person,{"@type":"ProfilePage","@id":canonicalUrl("/about#profile"),url:canonicalUrl("/about"),name:"About Beng Espoir",mainEntity:{"@id":personId}},breadcrumbs([{name:"Home",path:"/"},{name:"About",path:"/about"}]) ]}/>;}
export function ContentSchema({type,title,description,path,parent,category}:{type:"CreativeWork"|"Article"|"Service";title:string;description:string;path:string;parent:{name:string;path:string};category?:string}){
 const entry:Entry={"@type":type,"@id":canonicalUrl(path)+"#content",url:canonicalUrl(path),name:title,description,mainEntityOfPage:canonicalUrl(path),...(type==="Service"?{provider:{"@id":personId},serviceType:title}:{author:{"@id":personId},...(type==="Article"?{headline:title,image:canonicalUrl(socialImagePath)}:{})}),...(category?{genre:category}:{} )};
 return <SeoJsonLd entries={[person,entry,breadcrumbs([{name:"Home",path:"/"},parent,{name:title,path}])]}/>;
}
