import type {ReactNode} from "react";
import Link from "next/link";
import {OwnerLogout} from "./OwnerAuthForms";
import {SourceIcon} from "@/components/ui/SourceIcon";
import {workCatalog,projectContextLabels,galleryFor} from "@/content/work";
import {insights,testimonials} from "@/content/home";
import {caseStories} from "@/content/case-stories";
import {ProjectDraftManager} from "./ProjectDraftManager";
import {SubmissionInbox} from "./SubmissionInbox";
import {PrivateAccessManager} from "./PrivateAccessManager";
import {OwnerIcon,type OwnerIconName} from "./OwnerIcon";
import {projectFilters,type DraftSeed} from "@/content/project-drafts";
import s from "./workspace.module.css";

const sections=[
 {key:"overview",label:"Overview",group:"Workspace",description:"Your portfolio at a glance."},
 {key:"projects",label:"Projects",group:"Content",description:"Review your existing projects, galleries and case studies."},
 {key:"insights",label:"Insights",group:"Content",description:"Review the articles already in your portfolio."},
 {key:"testimonials",label:"Testimonials",group:"Content",description:"Review the testimonials already in your portfolio."},
 {key:"inbox",label:"Submission inbox",group:"Management",description:"Manage CV requests, inquiries and consultation requests."},
 {key:"reading-rooms",label:"Private access",group:"Management",description:"Review access requests, approve reviewers and manage private reading-room codes."},
 {key:"analytics",label:"Analytics",group:"Management",description:"Understand how visitors engage with your portfolio."},
 {key:"settings",label:"Settings",group:"Workspace",description:"Manage workspace security, publishing and release configuration."},
 {key:"workspace",label:"Workspace",group:"Mobile",description:"Manage content, analytics and account settings."},
] as const;
export type OwnerSection=typeof sections[number]["key"];
export function isOwnerSection(value:string):value is OwnerSection{return sections.some(x=>x.key===value);}
const href=(key:OwnerSection)=>key==="overview"?"/owner":"/owner/"+key;
const site="https://bengespoir.vercel.app";
const groups=["Workspace","Content","Management"] as const;
const mobileTabs=[{key:"overview",label:"Home"},{key:"projects",label:"Projects"},{key:"inbox",label:"Inbox"},{key:"reading-rooms",label:"Access"},{key:"workspace",label:"Workspace"}] as const;
const secondarySections=["insights","testimonials","analytics","settings"] as const;
function SecondaryLinks(){return <div className={s.shortcuts}>{secondarySections.map(key=><Link key={key} href={href(key)} prefetch={false}><OwnerIcon name={key}/><span><strong>{sections.find(x=>x.key===key)!.label}</strong><small>{sections.find(x=>x.key===key)!.description}</small></span><OwnerIcon name="right" size={17}/></Link>)}</div>;}

function PublicLink({path,children}:{path:string;children:ReactNode}){
 return <a className={s.textLink} href={site+path} target="_blank" rel="noopener noreferrer">{children}<SourceIcon name="arrow-stack"/></a>;
}
function SectionLink({section,children}:{section:OwnerSection;children:ReactNode}){
 return <Link className={s.textLink} href={href(section)} prefetch={false}>{children}<SourceIcon name="arrow-right"/></Link>;
}
function Panel({title,description,children}:{title:string;description?:string;children:ReactNode}){
 return <section className={s.panel}><div className={s.panelHeading}><h2>{title}</h2>{description&&<p>{description}</p>}</div>{children}</section>;
}
function InventoryList({items}:{items:readonly {key:string;title:string;description:string;meta:string;path:string}[]}){
 return <ul className={s.inventory}>{items.map(item=><li key={item.key}><div className={s.inventoryText}><strong>{item.title}</strong><span>{item.description}</span><small>{item.meta}</small></div><PublicLink path={item.path}>View live<span className="be-sr-only">: {item.title}</span></PublicLink></li>)}</ul>;
}
const projectItems=()=>workCatalog.map(p=>({key:p.slug,title:p.title,description:p.category+" · "+projectContextLabels[p.context],meta:galleryFor(p).length+" gallery items"+(p.featured?" · Featured":""),path:"/work/"+p.slug}));
const insightItems=()=>insights.map(p=>({key:p.slug,title:p.title,description:p.copy,meta:p.category,path:"/insights/"+p.slug}));
const testimonialItems=()=>testimonials.map(p=>({key:p.name,title:p.name,description:p.role,meta:p.quote,path:"/#testimonials"}));

function Overview({otpVerified}:{otpVerified:boolean}){
 const metrics:[OwnerSection,string,number,string][]=[
  ["projects","Projects",workCatalog.length,"In the current build"],
  ["projects","Featured projects",workCatalog.filter(p=>Boolean(p.featured)).length,"Homepage selection"],
  ["insights","Insights",insights.length,"In the current build"],
  ["testimonials","Testimonials",testimonials.length,"In the current build"],
 ];
 return <>
  <div className={s.welcome}><div><p className={s.eyebrow}>YOUR PRIVATE WORKSPACE</p><h2>Welcome back, Beng Espoir.</h2><p>Review your portfolio content and prepare for the next stage of publishing.</p></div><PublicLink path="/">View public portfolio</PublicLink></div>
  <section aria-label="Portfolio inventory" className={s.metrics}>{metrics.map(([key,label,value,detail])=><Link className={s.metric} key={label} href={href(key)} prefetch={false}><div className={s.metricTop}><span>{label}</span><OwnerIcon name={label==="Featured projects"?"star":key} size={22}/></div><strong>{value}</strong><small>{detail}</small><SourceIcon name="arrow-right" className={s.metricArrow}/></Link>)}</section>
  <div className={s.columns}>
   <Panel title="Featured work" description="The homepage selection in this Preview build.">
    <InventoryList items={projectItems().filter(p=>workCatalog.some(w=>w.slug===p.key&&Boolean(w.featured)))}/>
    <SectionLink section="projects">View all projects</SectionLink>
   </Panel>
   <Panel title="Workspace readiness" description="Project drafts and Preview publishing are available.">
    <ul className={s.readiness}><li><span className={s.dot}/>Owner session verified</li><li><span className={s.dot}/>Project draft editor available</li><li><span className={otpVerified?s.dot:s.waitDot}/>{otpVerified?"Email verification completed":"Email OTP temporarily paused"}</li><li><span className={s.dot}/>Preview submission inbox available</li><li><span className={s.dot}/>Private access workflow available</li><li><span className={s.waitDot}/>Production release pending</li></ul>
    <SectionLink section="settings">Security and settings</SectionLink>
   </Panel>
  </div>
  <Panel title="Content management" description="Choose a section to review the existing content.">
   <div className={s.shortcuts}>{(["projects","insights","testimonials","reading-rooms"] as const).map(key=><Link key={key} href={href(key)} prefetch={false}><OwnerIcon name={key}/><strong>{sections.find(x=>x.key===key)!.label}</strong><SourceIcon name="arrow-right"/></Link>)}</div>
  </Panel>
 </>;
}
function SectionContent({section,otpVerified,pauseUntil}:{section:OwnerSection;otpVerified:boolean;pauseUntil:string|null}){
 switch(section){
 case "overview":return <Overview otpVerified={otpVerified}/>;
 case "projects":return <ProjectDraftManager seeds={workCatalog.map((p,i):DraftSeed=>({slug:p.slug,existing:true,galleryCount:galleryFor(p).length,document:{title:p.title,category:p.category,context:p.context,role:p.role,summary:p.summary,heading:p.heading,intro:caseStories[p.slug]?.intro??p.intro,sections:(caseStories[p.slug]?.sections??p.sections).map(x=>({title:x.title,copy:x.copy})),filters:projectFilters.filter(x=>p.filters.includes(x)),featured:Boolean(p.featured),order:i+1,preview:p.preview,phone:p.phone??"",website:p.website??"",accent:p.accent,media:{desktop:p.preview?{source:"bundled",name:p.preview}:null,mobile:p.phone?{source:"bundled",name:p.phone}:null,gallery:galleryFor(p).map(g=>({source:"bundled",name:g.name,alt:g.alt,label:g.label,caption:g.caption??"",kind:g.kind,width:g.width,height:g.height,group:g.group,phase:g.phase}))}}}))}/>;;
 case "insights":return <Panel title={insights.length+" insights"} description="The articles currently supplied by the portfolio source."><InventoryList items={insightItems()}/><div className={s.note}>Article editing and publishing are not enabled yet.</div></Panel>;
 case "testimonials":return <Panel title={testimonials.length+" testimonials"} description="Existing portfolio entries. No wording or rating is changed in this workspace."><InventoryList items={testimonialItems()}/><div className={s.note}>Adding or editing testimonials is not enabled yet.</div></Panel>;
 case "reading-rooms":return <PrivateAccessManager otpVerified={otpVerified}/>;
 case "workspace":return <><Panel title="Workspace tools" description="Your content and account settings."><SecondaryLinks/></Panel><Panel title="Account" description="Manage your current owner session."><OwnerLogout/></Panel></>;
 case "inbox":return <SubmissionInbox otpVerified={otpVerified}/>;
 case "analytics":return <Panel title="Analytics not connected" description="No visitor counts, trends or conversion figures are available yet."><div className={s.note}>Analytics integration is planned after the publishing workflow. No sample statistics are presented as real data.</div></Panel>;
 case "settings":return <><Panel title="Security" description="Your current session was authorized by the server."><dl className={s.details}><div><dt>Authentication</dt><dd>{pauseUntil?"Password · temporary Preview testing":"Supabase password + email code"}</dd></div><div><dt>Access</dt><dd>Approved owner only</dd></div><div><dt>Session lifetime</dt><dd>Up to 30 minutes</dd></div><div><dt>Environment</dt><dd>Preview only</dd></div><div><dt>Email verification</dt><dd>{otpVerified?"Verified for current session":"Temporarily paused for Preview testing"}{pauseUntil&&<><br/>Pause ends {new Date(pauseUntil).toLocaleString("en-GB",{timeZone:"Africa/Douala",dateStyle:"medium",timeStyle:"short"})} (WAT)</>}</dd></div><div><dt>Data access</dt><dd>{otpVerified?"Project drafts, Preview submissions and reading rooms":"Project drafts and fictional workflow test records"}</dd></div></dl></Panel><Panel title="Publishing" description="The live portfolio remains independent of this Preview workspace."><PublicLink path="/">Open production portfolio</PublicLink><div className={s.note}>Preview publishing is available in Projects. Production controls and secrets are not exposed.</div></Panel><Panel title="Account"><OwnerLogout/></Panel></>;
 }
}

/** The calling server page must authorize the session on every request.
 * Project draft API independently checks verified owner access. */
export function OwnerWorkspace({section,otpVerified,pauseUntil}:{section:OwnerSection;otpVerified:boolean;pauseUntil:string|null}){
 const current=sections.find(item=>item.key===section)!;
 const activeMobile=mobileTabs.some(t=>t.key===section)?section:"workspace";
 return <div className={s.workspace} data-owner-workspace={section}>
  <a className={s.skip} href="#owner-main">Skip to content</a>
  <aside className={s.sidebar}>
   <Link className={s.identity} href="/owner" prefetch={false}><span className={s.logo} aria-hidden="true">E</span><span><strong>Beng Espoir</strong><small>Owner workspace</small></span></Link>
   <nav aria-label="Owner navigation" className={s.navigation}>{groups.map(group=><div key={group} className={s.navGroup}><p>{group}</p>{sections.filter(item=>item.group===group).map(item=><Link key={item.key} href={href(item.key)} prefetch={false} aria-current={section===item.key?"page":undefined}><OwnerIcon name={item.key as OwnerIconName}/><span>{item.label}</span></Link>)}</div>)}</nav>
   <div className={s.sidebarFoot}><span className={s.preview}>Preview environment</span><OwnerLogout/></div>
  </aside>
  <header className={s.mobileHeader}><Link href="/owner" className={s.identity} prefetch={false}><span className={s.logo} aria-hidden="true">E</span><span><strong>Beng Espoir</strong><small>Owner workspace</small></span></Link><span className={s.mobilePreview}>Preview</span></header>
  <main id="owner-main" tabIndex={-1} className={s.main}>
   <header className={s.header}><div><p className={s.eyebrow}>PORTFOLIO MANAGEMENT</p><h1 className={s.pageTitle}><OwnerIcon name={current.key as OwnerIconName} size={30}/>{current.label}</h1><p>{current.description}</p></div><span className={s.status}><span className={s.dot}/>Authorized session</span></header>
   <div className={s.content}>{activeMobile==="workspace"&&section!=="workspace"&&<Link className={s.mobileBack} href="/owner/workspace" prefetch={false}><OwnerIcon name="left" size={18}/>Workspace tools</Link>}{pauseUntil&&<div className={s.note+" "+s.securityNotice} role="status"><OwnerIcon name="alert" size={20}/><span>Email OTP temporarily paused for Preview testing. Password protection remains active. Real submission details still require an email-verified session.</span></div>}<SectionContent section={section} otpVerified={otpVerified} pauseUntil={pauseUntil}/></div>
   <footer className={s.footer}>Private workspace · Publishing is limited to Preview.</footer>
  </main>
  <nav className={s.bottomNav} aria-label="Mobile owner navigation">{mobileTabs.map(tab=><Link key={tab.key} href={href(tab.key)} prefetch={false} aria-current={activeMobile===tab.key?"page":undefined}><span className={s.tabIcon}><OwnerIcon name={tab.key} size={23}/></span><span>{tab.label}</span></Link>)}</nav>
 </div>;
}
