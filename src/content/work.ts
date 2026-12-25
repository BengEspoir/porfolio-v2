import {projects,type FeaturedProject} from "./home";
import {extendedArtworkReady} from "./extended-artwork";
export type WorkCategory="all"|"mobile-apps"|"saas"|"dashboards"|"web"|"templates";
export type ProjectContext="academic"|"independent"|"professional";
export type WorkContext="all"|ProjectContext;
export const projectContextLabels:Record<ProjectContext,string>={academic:"Academic project",independent:"Independent project",professional:"Professional project"};
const featuredContexts:Record<FeaturedProject["slug"],ProjectContext>={"vyroq-ai":"professional",agriculnet:"academic",dropam:"independent"};
export type WorkRecord={
 slug:string;title:string;category:string;context:ProjectContext;role:string;summary:string;heading:string;intro:string;
 sections:readonly {title:string;copy:string}[];filters:readonly WorkCategory[];
 preview:string;phone?:string;accent:string;featured?:FeaturedProject;website?:string;
};
const filters:Record<string,WorkCategory[]>={"vyroq-ai":["saas","dashboards","web"],agriculnet:["mobile-apps","dashboards","web"],dropam:["mobile-apps","web"]};
const main:WorkRecord[]=projects.map(p=>({...p,context:featuredContexts[p.slug],featured:p,filters:filters[p.slug],preview:p.asset+"-desktop.webp",phone:p.asset+"-phone.webp",accent:p.slug==="vyroq-ai"?"#955B10":"#1769FF"}));
export const workCatalog:readonly WorkRecord[]=[...main, 
 {slug:"mazal-cosmetics",context:"professional",title:"Mazal Cosmetics",category:"Beauty e-commerce",role:"Grace Branding · Design & front-end development",summary:"Two ways to find the right product.",heading:"Two ways to find the right product",intro:"Some shoppers know a product by name. Others start with a skin concern.",filters:["web"],preview:"mazal-full.webp",phone:"mazal-phone.webp",accent:"#779B29",sections:[{title:"The problem",copy:"Some shoppers know a product by name. Others start with a skin concern."},{title:"My contribution",copy:"I designed both routes in Figma and built the storefront using the team’s Shopify integration."},{title:"What happened",copy:"Customers can search by name or browse by concern. The owner still manages the catalogue in Shopify."}]},
 {slug:"shanor-cosmetics",context:"professional",title:"Shan’Or Cosmetics",category:"Beauty e-commerce · WordPress",role:"WordPress front-end development & site configuration",summary:"Building a cosmetics storefront from existing WordPress templates.",heading:"Putting together a WordPress beauty storefront",intro:"I worked on the front end of Shan’Or Cosmetics, adapting and combining existing WordPress templates to assemble a skincare and beauty storefront.",filters:["web"],preview:"shanor-full.webp",accent:"#8F682A",website:"https://shanorcosmetics.com/",sections:[{title:"Project scope",copy:"The work involved configuring an existing WordPress-based site rather than designing and engineering a custom commerce platform from scratch."},{title:"My contribution",copy:"I adapted templates, assembled the front-end layouts and configured the site through the WordPress dashboard. I also installed and configured security plugins as part of the site setup."},{title:"Implementation",copy:"WordPress templates and plugins provided the foundation. My role was to put the pieces together and adapt the front-end presentation for the cosmetics storefront."},{title:"Live website",copy:"The public website lets visitors browse the skincare and beauty collection. The gallery shows the original storefront screenshot from my portfolio design; the current website may have changed since that capture."}]},
 {slug:"oneplace",context:"professional",title:"OnePlace",category:"International marketplace",role:"Nephus internship · UI/UX & front-end development",summary:"One marketplace, two ways in.",heading:"One marketplace, two ways in",intro:"Buyers needed to find products. Suppliers needed to set up shop.",filters:["mobile-apps","web"],preview:"oneplace-card.webp",phone:"oneplace-phone.webp",accent:"#293B9D",sections:[{title:"The problem",copy:"Buyers needed to find products. Suppliers needed to set up shop."},{title:"My contribution",copy:"I designed separate mobile sign-up paths. For the web, I built most of my team’s responsive front end from another team’s chosen design."},{title:"What happened",copy:"Our web implementation placed second. My mobile design remained a prototype."}]},
 {slug:"afriksabify",context:"professional",title:"AfrikSabify",category:"EdTECH",role:"Grace Branding · Product testing & UX feedback",summary:"Getting past the first step.",heading:"Getting past the first step",intro:"A failed request stopped the school administrator sign-up at the first step.",filters:["saas","web"],preview:"afriksabify-full.webp",accent:"#24724E",sections:[{title:"The problem",copy:"A failed request stopped the school administrator sign-up at the first step."},{title:"My contribution",copy:"I documented the request and browser error for the developer. I retried the same form after the fix."},{title:"What happened",copy:"My test account reached step two. That check covered one step of the journey."}]}
];
export const directoryOrder=["agriculnet","dropam","vyroq-ai","mazal-cosmetics","shanor-cosmetics","oneplace","afriksabify"] as const;
export const artworkDimensions:Record<string,readonly [number,number]>={"agriculnet-full-web":[1440,2598],"agriculnet-full-phone":[624,2576],"agriculnet-full-ios":[624,1416],"agriculnet-full-android":[624,1396],"agriculnet-full-verification":[1440,1080],"dropam-full-ios":[507,1098],"dropam-full-android":[536,1160],"dropam-full-web":[1248,4600],"oneplace-full":[860,3180],"mazal-full":[1348,866],"shanor-full":[1517,774],"vyroq-full":[1600,1844],"afriksabify-full":[1355,604],"dropam-ios-1":[507,1098],"dropam-ios-2":[507,1098],"dropam-ios-3":[507,1098],"dropam-ios-4":[507,1098],"dropam-ios-5":[507,1098],"dropam-android-1":[536,1160],"dropam-android-2":[536,1160],"dropam-android-3":[536,1160],"dropam-android-4":[536,1160],"dropam-android-5":[536,1160],"glass-insight-2":[800,688],"glass-insight-3":[700,602],"oneplace-card":[1600,3325],"oneplace-phone":[720,1624],"mazal-phone":[622,1706]};
export type GalleryRecord={name:string;alt:string;width:number;height:number;kind:"desktop"|"mobile";label:string};
function art(name:string,label:string,title:string,kind:"desktop"|"mobile"):GalleryRecord{
 const [width,height]=artworkDimensions[name];return {name:name+".webp",alt:title+" "+label,width,height,kind,label};
}
export function galleryFor(p:WorkRecord):GalleryRecord[]{
 if(extendedArtworkReady){
  switch(p.slug){
   case "agriculnet":return [art("agriculnet-full-web","Desktop web",p.title,"desktop"),art("agriculnet-full-phone","Phone web",p.title,"mobile"),art("agriculnet-full-verification","Seller verification",p.title,"desktop"),art("agriculnet-full-ios","iOS",p.title,"mobile"),art("agriculnet-full-android","Android",p.title,"mobile")];
   case "dropam":return [art("dropam-full-ios","iOS",p.title,"mobile"),art("dropam-full-android","Android",p.title,"mobile"),art("dropam-full-web","Public website",p.title,"desktop")];
   case "vyroq-ai":return [art("vyroq-full","Design overview",p.title,"desktop")];
   // The owner identified mismatched imagery in this dedicated case gallery.
   // Keep the written case study and directory artwork intact until actual
   // OnePlace source screens are supplied and verified.
   case "oneplace":return [];
   case "shanor-cosmetics":return [art("shanor-full","Storefront screenshot",p.title,"desktop")];
   case "mazal-cosmetics":return [art("mazal-full","Storefront",p.title,"desktop")];
   case "afriksabify":return [art("afriksabify-full","Sign-up",p.title,"desktop")];
  }
 }
 if(!p.featured)return [];
 const a=p.featured.asset;return [
 {name:a+"-desktop.webp",alt:p.title+" desktop design",width:a==="vyroq"?737:1200,height:a==="vyroq"?737:1200,kind:"desktop",label:"Desktop preview"},
 {name:a+"-phone.webp",alt:p.title+" mobile design",width:a==="agriculnet"?302:500,height:a==="agriculnet"?676:1083,kind:"mobile",label:"Mobile preview"}];
}
