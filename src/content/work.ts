import {projects,type FeaturedProject} from "./home";
import {publicMediaHref,type ProjectDraft} from "./project-drafts";
import {extendedArtworkReady} from "./extended-artwork";
import {caseStudyArtworkReady} from "./case-artwork";
import {mobileJourneyArtworkReady} from "./mobile-artwork";
export type WorkCategory="all"|"mobile-apps"|"saas"|"dashboards"|"web"|"templates";
export type ProjectContext="academic"|"independent"|"professional";
export type WorkContext="all"|ProjectContext;
export const projectContextLabels:Record<ProjectContext,string>={academic:"Academic project",independent:"Independent project",professional:"Professional project"};
const featuredContexts:Record<FeaturedProject["slug"],ProjectContext>={"vyroq-ai":"professional",agriculnet:"academic",dropam:"independent"};
export type WorkRecord={
 publishedDraft?:ProjectDraft;
 slug:string;title:string;category:string;context:ProjectContext;role:string;summary:string;heading:string;intro:string;
 sections:readonly {title:string;copy:string}[];filters:readonly WorkCategory[];
 preview:string;phone?:string;accent:string;featured?:FeaturedProject;website?:string;casePresentation?:"live-website";
};
const filters:Record<string,WorkCategory[]>={"vyroq-ai":["saas","dashboards","web"],agriculnet:["mobile-apps","dashboards","web"],dropam:["mobile-apps","web"]};
const featuredWebsites:Partial<Record<FeaturedProject["slug"],string>>={"vyroq-ai":"https://vyroqai.com/",agriculnet:"https://agriculnet.farm/"};
const main:WorkRecord[]=projects.map(p=>({...p,context:featuredContexts[p.slug],featured:p,filters:filters[p.slug],preview:p.asset+"-desktop.webp",phone:p.asset+"-phone.webp",accent:p.slug==="vyroq-ai"?"#955B10":"#1769FF",website:featuredWebsites[p.slug]}));
export const workCatalog:readonly WorkRecord[]=[...main, 
 {slug:"mazal-cosmetics",context:"professional",title:"Mazal Cosmetics",category:"Beauty e-commerce",role:"Grace Branding · Design & front-end development",summary:"Two ways to find the right product.",heading:"Two ways to find the right product",intro:"Some shoppers know a product by name. Others start with a skin concern.",filters:["web"],preview:"mazal-full.webp",phone:"mazal-phone.webp",accent:"#779B29",website:"https://mazalcosmetics.com/",casePresentation:"live-website",sections:[{title:"The problem",copy:"Some shoppers know a product by name. Others start with a skin concern."},{title:"My contribution",copy:"I designed both routes in Figma and built the storefront using the team’s Shopify integration."},{title:"What happened",copy:"Customers can search by name or browse by concern. The owner still manages the catalogue in Shopify."}]},
 {slug:"shanor-cosmetics",context:"professional",title:"Shan’Or Cosmetics",category:"Beauty e-commerce · WordPress",role:"WordPress front-end development & site configuration",summary:"Building a cosmetics storefront from existing WordPress templates.",heading:"Putting together a WordPress beauty storefront",intro:"I worked on the front end of Shan’Or Cosmetics, adapting and combining existing WordPress templates to assemble a skincare and beauty storefront.",filters:["web"],preview:"shanor-full.webp",accent:"#8F682A",website:"https://shanorcosmetics.com/",casePresentation:"live-website",sections:[{title:"Project scope",copy:"The work involved configuring an existing WordPress-based site rather than designing and engineering a custom commerce platform from scratch."},{title:"My contribution",copy:"I adapted templates, assembled the front-end layouts and configured the site through the WordPress dashboard. I also installed and configured security plugins as part of the site setup."},{title:"Implementation",copy:"WordPress templates and plugins provided the foundation. My role was to put the pieces together and adapt the front-end presentation for the cosmetics storefront."},{title:"Live website",copy:"The public website lets visitors browse the skincare and beauty collection. The opening image preserves the original storefront screenshot from my portfolio design; the current website may have changed since that capture."}]},
 {slug:"oneplace",context:"professional",title:"OnePlace",category:"International marketplace",role:"Nephus internship · UI/UX & front-end development",summary:"One marketplace, two ways in.",heading:"One marketplace, two ways in",intro:"Buyers needed to find products. Suppliers needed to set up shop.",filters:caseStudyArtworkReady?["mobile-apps","web","dashboards"]:["mobile-apps","web"],preview:"oneplace-card.webp",phone:"oneplace-phone.webp",accent:"#293B9D",sections:[{title:"The problem",copy:"Buyers needed to find products. Suppliers needed to set up shop."},{title:"My contribution",copy:"I designed separate mobile sign-up paths. For the web, I built most of my team’s responsive front end from another team’s chosen design."},{title:"What happened",copy:"Our web implementation placed second. My mobile design remained a prototype."}]},
 {slug:"afriksabify",context:"professional",title:"AfrikSabify",category:"EdTECH",role:"Grace Branding · Product testing & UX feedback",summary:"Getting past the first step.",heading:"Getting past the first step",intro:"A failed request stopped the school administrator sign-up at the first step.",filters:["saas","web"],preview:"afriksabify-full.webp",accent:"#24724E",website:"https://afriksabify.com/",sections:[{title:"The problem",copy:"A failed request stopped the school administrator sign-up at the first step."},{title:"My contribution",copy:"I documented the request and browser error for the developer. I retried the same form after the fix."},{title:"What happened",copy:"My test account reached step two. That check covered one step of the journey."}]}
 ,...(caseStudyArtworkReady?[{slug:"zoro-bids-dashboard",context:"independent",title:"Zoro Bids",category:"Dashboard design exercise · 2024",role:"Independent UI recreation",summary:"An early exercise in organizing sales metrics and data tables.",heading:"Recreating a dashboard in my early design days",intro:"In 2024 I practised recreating a supplied dashboard reference, translating the visual hierarchy into a Figma interface.",filters:["dashboards"],preview:"zoro-bids-dashboard.webp",accent:"#087AC9",sections:[{title:"Learning objective",copy:"Practise reconstructing a reference dashboard, rather than claim a new commercial product."},{title:"Interface",copy:"Navigation, summary cards, visitor trends and a transaction table."},{title:"Evidence",copy:"The original design exercise survives in the exported artwork. Sample identities and transaction identifiers are masked for publication."}]} satisfies WorkRecord]:[])
];
export const directoryOrder=["agriculnet","dropam","vyroq-ai","mazal-cosmetics","shanor-cosmetics","oneplace","afriksabify",...(caseStudyArtworkReady?["zoro-bids-dashboard"]:[])];
export const artworkDimensions:Record<string,readonly [number,number]>={"agriculnet-full-web":[1440,2598],"agriculnet-full-phone":[624,2576],"agriculnet-full-ios":[624,1416],"agriculnet-full-android":[624,1396],"agriculnet-full-verification":[1440,1080],"dropam-full-ios":[507,1098],"dropam-full-android":[536,1160],"dropam-full-web":[1248,4600],"oneplace-full":[860,3180],"mazal-full":[1348,866],"shanor-full":[1517,774],"vyroq-full":[1600,1844],"afriksabify-full":[1355,604],"dropam-ios-1":[507,1098],"dropam-ios-2":[507,1098],"dropam-ios-3":[507,1098],"dropam-ios-4":[507,1098],"dropam-ios-5":[507,1098],"dropam-android-1":[536,1160],"dropam-android-2":[536,1160],"dropam-android-3":[536,1160],"dropam-android-4":[536,1160],"dropam-android-5":[536,1160],"glass-insight-2":[800,688],"glass-insight-3":[700,602],"oneplace-card":[1600,3325],"oneplace-phone":[720,1624],"mazal-phone":[622,1706]};
export type GalleryRecord={src?:string;name:string;alt:string;width:number;height:number;kind:"desktop"|"mobile";label:string;group?:"mobile"|"web"|"dashboard"|"ios"|"android";phase?:"onboarding"|"trading";caption?:string};
const curatedGallery:readonly (GalleryRecord&{project:string})[]=[
  {
    "project": "oneplace",
    "name": "oneplace-01-mobile-early-design.webp",
    "alt": "Early mobile onboarding",
    "width": 1536,
    "height": 1308,
    "label": "Early mobile onboarding",
    "kind": "desktop",
    "group": "mobile",
    "caption": "Original mobile sign-up prototype: buyer and seller routes, email confirmation and recovery."
  },
  {
    "project": "oneplace",
    "name": "oneplace-02-mobile-redesign.webp",
    "alt": "Later mobile redesign",
    "width": 1308,
    "height": 1536,
    "label": "Later mobile redesign",
    "kind": "desktop",
    "group": "mobile",
    "caption": "Retrospective redesign, not the shipped internship interface. It refines role selection, registration hierarchy, verification and login."
  },
  {
    "project": "oneplace",
    "name": "oneplace-03-public-home.webp",
    "alt": "Marketplace landing page",
    "width": 1440,
    "height": 2992,
    "label": "Marketplace landing page",
    "kind": "desktop",
    "group": "web",
    "caption": "Historical team storefront design, showing search and product discovery."
  },
  {
    "project": "oneplace",
    "name": "oneplace-04-marketplace-discovery.webp",
    "alt": "Marketplace discovery",
    "width": 1465,
    "height": 2999,
    "label": "Marketplace discovery",
    "kind": "desktop",
    "group": "web",
    "caption": "Historical team marketplace concept with new arrivals and product categories."
  },
  {
    "project": "oneplace",
    "name": "oneplace-05-manufacturer-sourcing.webp",
    "alt": "Browse manufacturers",
    "width": 1440,
    "height": 1857,
    "label": "Browse manufacturers",
    "kind": "desktop",
    "group": "web",
    "caption": "Early team sourcing screen organized by manufacturer and product category."
  },
  {
    "project": "oneplace",
    "name": "oneplace-06-regional-sourcing.webp",
    "alt": "Source by region",
    "width": 1440,
    "height": 2234,
    "label": "Source by region",
    "kind": "desktop",
    "group": "web",
    "caption": "Early team sourcing concept; figures are illustrative prototype content."
  },
  {
    "project": "oneplace",
    "name": "oneplace-07-orders-empty.webp",
    "alt": "Orders — empty state",
    "width": 1440,
    "height": 1256,
    "label": "Orders — empty state",
    "kind": "desktop",
    "group": "web",
    "caption": "Historical empty-state design."
  },
  {
    "project": "oneplace",
    "name": "oneplace-08-orders-shipped.webp",
    "alt": "Orders — populated state",
    "width": 1376,
    "height": 1032,
    "label": "Orders — populated state",
    "kind": "desktop",
    "group": "web",
    "caption": "Historical team prototype; example orders, not evidence of real transactions."
  },
  {
    "project": "oneplace",
    "name": "oneplace-09-messages-empty.webp",
    "alt": "Message center",
    "width": 1376,
    "height": 1032,
    "label": "Message center",
    "kind": "desktop",
    "group": "web",
    "caption": "Historical communication interface in its empty state."
  },
  {
    "project": "oneplace",
    "name": "oneplace-10-store-reviews.webp",
    "alt": "Supplier reviews",
    "width": 1376,
    "height": 1032,
    "label": "Supplier reviews",
    "kind": "desktop",
    "group": "web",
    "caption": "Illustrative review scores, not verified customer feedback."
  },
  {
    "project": "vyroq-ai",
    "name": "vyroq-dashboard-light.webp",
    "alt": "Light theme",
    "width": 1699,
    "height": 1959,
    "label": "Light theme",
    "kind": "desktop",
    "group": "dashboard",
    "caption": "Original high-fidelity Figma dashboard proposal. Metrics and activity are illustrative."
  },
  {
    "project": "vyroq-ai",
    "name": "vyroq-dashboard-dark.webp",
    "alt": "Dark theme",
    "width": 1698,
    "height": 1957,
    "label": "Dark theme",
    "kind": "desktop",
    "group": "dashboard",
    "caption": "Original high-fidelity Figma dashboard proposal. Metrics and activity are illustrative."
  },
  {
    "project": "agriculnet",
    "name": "agriculnet-dashboard-farmer.webp",
    "alt": "Farmer workspace",
    "width": 1440,
    "height": 1240,
    "label": "Farmer workspace",
    "kind": "desktop",
    "group": "dashboard",
    "caption": "Seller overview, harvest listings and verification before receiving payments. Recovered prototype artwork."
  },
  {
    "project": "agriculnet",
    "name": "agriculnet-dashboard-buyer.webp",
    "alt": "Buyer workspace",
    "width": 1440,
    "height": 1190,
    "label": "Buyer workspace",
    "kind": "desktop",
    "group": "dashboard",
    "caption": "Quotations, orders, messages and activity. Recovered prototype artwork."
  },
  {
    "project": "agriculnet",
    "name": "agriculnet-dashboard-reseller.webp",
    "alt": "Reseller workspace",
    "width": 1440,
    "height": 1240,
    "label": "Reseller workspace",
    "kind": "desktop",
    "group": "dashboard",
    "caption": "Stock and supplier traceability. Recovered prototype artwork."
  },
  {
    "project": "agriculnet",
    "name": "agriculnet-dashboard-admin.webp",
    "alt": "Administrator workspace",
    "width": 1440,
    "height": 1240,
    "label": "Administrator workspace",
    "kind": "desktop",
    "group": "dashboard",
    "caption": "Operations, reviews, disputes and registrations. Recovered prototype artwork."
  },
  {
    "project": "oneplace",
    "name": "oneplace-dashboard.webp",
    "alt": "Marketplace dashboard",
    "width": 1440,
    "height": 1024,
    "label": "Marketplace dashboard",
    "kind": "desktop",
    "group": "dashboard",
    "caption": "Historical team dashboard from the internship export. Sample identities, email addresses and transaction identifiers masked."
  },
  {
    "project": "zoro-bids-dashboard",
    "name": "zoro-bids-dashboard.webp",
    "alt": "2024 dashboard recreation",
    "width": 988,
    "height": 652,
    "label": "2024 dashboard recreation",
    "kind": "desktop",
    "group": "dashboard",
    "caption": "Independent design exercise recreating a supplied PNG reference. Sample identity and transaction identifiers masked."
  }
];
function curatedFor(slug:string):GalleryRecord[]{return caseStudyArtworkReady?curatedGallery.filter(im=>im.project===slug):[];}
export function dashboardGalleryFor(p:WorkRecord):GalleryRecord[]{return (p.publishedDraft?galleryFor(p):curatedFor(p.slug)).filter(im=>im.group==="dashboard");}
function art(name:string,label:string,title:string,kind:"desktop"|"mobile"):GalleryRecord{
 const [width,height]=artworkDimensions[name];return {name:name+".webp",alt:title+" "+label,width,height,kind,label};
}
const agriculnetMobile:readonly GalleryRecord[]=[
  {
    "name": "agriculnet-ios-welcome.webp",
    "alt": "iOS - Welcome",
    "width": 624,
    "height": 1351,
    "kind": "mobile",
    "label": "Welcome",
    "group": "ios",
    "phase": "onboarding"
  },
  {
    "name": "agriculnet-ios-role.webp",
    "alt": "iOS - Choose account type",
    "width": 624,
    "height": 1503,
    "kind": "mobile",
    "label": "Choose account type",
    "group": "ios",
    "phase": "onboarding"
  },
  {
    "name": "agriculnet-ios-buyer-account.webp",
    "alt": "iOS - Buyer account",
    "width": 624,
    "height": 1512,
    "kind": "mobile",
    "label": "Buyer account",
    "group": "ios",
    "phase": "onboarding"
  },
  {
    "name": "agriculnet-ios-buyer-verification.webp",
    "alt": "iOS - Contact verification",
    "width": 624,
    "height": 1455,
    "kind": "mobile",
    "label": "Contact verification",
    "group": "ios",
    "phase": "onboarding"
  },
  {
    "name": "agriculnet-ios-marketplace.webp",
    "alt": "iOS - Buyer marketplace",
    "width": 624,
    "height": 1416,
    "kind": "mobile",
    "label": "Buyer marketplace",
    "group": "ios",
    "phase": "onboarding"
  },
  {
    "name": "agriculnet-ios-quote.webp",
    "alt": "iOS - Request a quote",
    "width": 624,
    "height": 1596,
    "kind": "mobile",
    "label": "Request a quote",
    "group": "ios",
    "phase": "trading"
  },
  {
    "name": "agriculnet-ios-farmer-account.webp",
    "alt": "iOS - Farmer account",
    "width": 624,
    "height": 1512,
    "kind": "mobile",
    "label": "Farmer account",
    "group": "ios",
    "phase": "trading"
  },
  {
    "name": "agriculnet-ios-list-harvest.webp",
    "alt": "iOS - List your harvest",
    "width": 624,
    "height": 1645,
    "kind": "mobile",
    "label": "List your harvest",
    "group": "ios",
    "phase": "trading"
  },
  {
    "name": "agriculnet-ios-scan-id.webp",
    "alt": "iOS - Scan your ID",
    "width": 624,
    "height": 1455,
    "kind": "mobile",
    "label": "Scan your ID",
    "group": "ios",
    "phase": "trading"
  },
  {
    "name": "agriculnet-ios-face-check.webp",
    "alt": "iOS - Face check",
    "width": 624,
    "height": 1455,
    "kind": "mobile",
    "label": "Face check",
    "group": "ios",
    "phase": "trading"
  },
  {
    "name": "agriculnet-android-welcome.webp",
    "alt": "Android - Welcome",
    "width": 624,
    "height": 1351,
    "kind": "mobile",
    "label": "Welcome",
    "group": "android",
    "phase": "onboarding"
  },
  {
    "name": "agriculnet-android-role.webp",
    "alt": "Android - Choose account type",
    "width": 624,
    "height": 1474,
    "kind": "mobile",
    "label": "Choose account type",
    "group": "android",
    "phase": "onboarding"
  },
  {
    "name": "agriculnet-android-buyer-account.webp",
    "alt": "Android - Buyer account",
    "width": 624,
    "height": 1484,
    "kind": "mobile",
    "label": "Buyer account",
    "group": "android",
    "phase": "onboarding"
  },
  {
    "name": "agriculnet-android-buyer-verification.webp",
    "alt": "Android - Contact verification",
    "width": 624,
    "height": 1426,
    "kind": "mobile",
    "label": "Contact verification",
    "group": "android",
    "phase": "onboarding"
  },
  {
    "name": "agriculnet-android-marketplace.webp",
    "alt": "Android - Buyer marketplace",
    "width": 624,
    "height": 1396,
    "kind": "mobile",
    "label": "Buyer marketplace",
    "group": "android",
    "phase": "onboarding"
  },
  {
    "name": "agriculnet-android-quote.webp",
    "alt": "Android - Request a quote",
    "width": 624,
    "height": 1567,
    "kind": "mobile",
    "label": "Request a quote",
    "group": "android",
    "phase": "trading"
  },
  {
    "name": "agriculnet-android-farmer-account.webp",
    "alt": "Android - Farmer account",
    "width": 624,
    "height": 1484,
    "kind": "mobile",
    "label": "Farmer account",
    "group": "android",
    "phase": "trading"
  },
  {
    "name": "agriculnet-android-list-harvest.webp",
    "alt": "Android - List your harvest",
    "width": 624,
    "height": 1616,
    "kind": "mobile",
    "label": "List your harvest",
    "group": "android",
    "phase": "trading"
  },
  {
    "name": "agriculnet-android-scan-id.webp",
    "alt": "Android - Scan your ID",
    "width": 624,
    "height": 1426,
    "kind": "mobile",
    "label": "Scan your ID",
    "group": "android",
    "phase": "trading"
  },
  {
    "name": "agriculnet-android-face-check.webp",
    "alt": "Android - Face check",
    "width": 624,
    "height": 1426,
    "kind": "mobile",
    "label": "Face check",
    "group": "android",
    "phase": "trading"
  }
];
function agriculnetMobileGallery(p:WorkRecord):GalleryRecord[]{
 if(mobileJourneyArtworkReady)return [...agriculnetMobile];
 return extendedArtworkReady?[
  {...art("agriculnet-full-ios","Marketplace",p.title,"mobile"),group:"ios"},
  {...art("agriculnet-full-android","Marketplace",p.title,"mobile"),group:"android"}
 ]:[];
}
function dropamMobileGallery(p:WorkRecord):GalleryRecord[]{
 const labels=["Find a Njangi","Group details","Check the terms","Request sent","Your seat is ready"];
 if(!extendedArtworkReady)return [];
 return (["ios","android"] as const).flatMap(group=>labels.map((label,i)=>({...art("dropam-"+group+"-"+(i+1),label,p.title,"mobile"),group,alt:(group==="ios"?"iOS":"Android")+" - "+label,phase:"onboarding" as const})));
}
export function mobileGalleryFor(p:WorkRecord):GalleryRecord[]{
 if(p.publishedDraft)return galleryFor(p).filter(im=>im.group==="ios"||im.group==="android"||im.group==="mobile"||im.kind==="mobile");
 if(p.slug==="agriculnet")return agriculnetMobileGallery(p);
 if(p.slug==="dropam")return dropamMobileGallery(p);
 return curatedFor(p.slug).filter(im=>im.group==="mobile");
}
export function galleryFor(p:WorkRecord):GalleryRecord[]{
 if(p.publishedDraft)return (p.publishedDraft.media?.gallery??[]).map(g=>({...g,src:publicMediaHref(p.slug,g),width:g.width??(g.kind==="mobile"?500:1200),height:g.height??(g.kind==="mobile"?1080:800)}));
 const curated=curatedFor(p.slug);
 if(curated.length&&(p.slug==="oneplace"||p.slug==="zoro-bids-dashboard"))return curated;
 if(extendedArtworkReady){
  switch(p.slug){
   case "agriculnet":return [...agriculnetMobileGallery(p),{...art("agriculnet-full-web","Desktop web",p.title,"desktop"),group:"web"},{...art("agriculnet-full-phone","Phone web",p.title,"mobile"),group:"web"},{...art("agriculnet-full-verification","Seller verification",p.title,"desktop"),group:"web"},...curated];
   case "dropam":return [...dropamMobileGallery(p),{...art("dropam-full-web","Public website",p.title,"desktop"),group:"web"}];
   case "vyroq-ai":return [art("vyroq-full","Design overview",p.title,"desktop"),...curated];
   // Keep the honest empty fallback until the approved new archive is present.
   case "oneplace":return [];
   case "shanor-cosmetics":return [art("shanor-full","Storefront screenshot",p.title,"desktop")];
   case "mazal-cosmetics":return [art("mazal-full","Storefront",p.title,"desktop")];
   case "afriksabify":return [art("afriksabify-full","Sign-up",p.title,"desktop")];
  }
 }
 if(!p.featured)return [];
 const a=p.featured.asset;return [
 {name:a+"-desktop.webp",alt:p.title+" desktop design",width:a==="vyroq"?737:1200,height:a==="vyroq"?737:1200,kind:"desktop",label:"Desktop preview"},
 {name:a+"-phone.webp",alt:p.title+" mobile design",width:a==="agriculnet"?302:500,height:a==="agriculnet"?676:1083,kind:"mobile",label:"Mobile preview"},...curated];
}
