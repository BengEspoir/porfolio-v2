import type {ReactNode} from "react";
import Link from "next/link";
import {OwnerLogout} from "./OwnerAuthForms";
import {SourceIcon} from "@/components/ui/SourceIcon";
import {workCatalog,projectContextLabels,galleryFor} from "@/content/work";
import {workspaceEnvironment} from "@/server/workspace-environment";
import {portfolioWork,featuredWork} from "@/server/preview-publications";
import {portfolioInsights} from "@/server/preview-insights";
import {portfolioTestimonials} from "@/server/preview-testimonials";
import {caseStories} from "@/content/case-stories";
import {ProjectDraftManager} from "./ProjectDraftManager";
import {SubmissionInbox} from "./SubmissionInbox";
import {PrivateAccessManager} from "./PrivateAccessManager";
import {InsightManager} from "./InsightManager";
import {TestimonialManager} from "./TestimonialManager";
import {AnalyticsDashboard} from "./AnalyticsDashboard";
import {OwnerAppControls} from "./OwnerAppControls";
import {OwnerNotificationCenter} from "./OwnerNotificationCenter";
import {SeoReleasePanel} from "./SeoReleasePanel";
import {ReleaseChecklist} from "./ReleaseChecklist";
import {AiProviderDiagnostics} from "./AiProviderDiagnostics";
import {aiProviderAvailability} from "@/server/ai-providers";
import {OwnerIcon,type OwnerIconName} from "./OwnerIcon";
import {projectFilters,type DraftSeed} from "@/content/project-drafts";
import s from "./workspace.module.css";

const sections=[
 {key:"overview",label:"Overview",group:"Workspace",description:"Your portfolio at a glance."},
 {key:"projects",label:"Projects",group:"Content",description:"Review your existing projects, galleries and case studies."},
 {key:"insights",label:"Insights",group:"Content",description:"Create, edit and publish articles."},
 {key:"testimonials",label:"Testimonials",group:"Content",description:"Manage approved feedback, ratings and display order."},
 {key:"inbox",label:"Submission inbox",group:"Management",description:"Manage CV requests, inquiries and consultation requests."},
 {key:"reading-rooms",label:"Private access",group:"Management",description:"Review access requests, approve reviewers and manage private reading-room codes."},
 {key:"analytics",label:"Analytics",group:"Management",description:"Review visits, engagement and performance."},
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
 return <a className={s.textLink} href={path} target="_blank" rel="noopener noreferrer">{children}<SourceIcon name="arrow-stack"/></a>;
}
function SectionLink({section,children}:{section:OwnerSection;children:ReactNode}){
 return <Link className={s.textLink} href={href(section)} prefetch={false}>{children}<SourceIcon name="arrow-right"/></Link>;
}
function Panel({title,description,children}:{title:string;description?:string;children:ReactNode}){
 return <section className={s.panel}><div className={s.panelHeading}><h2>{title}</h2>{description&&<p>{description}</p>}</div>{children}</section>;
}
function InventoryList({items}:{items:readonly {key:string;title:string;description:string;meta:string;path:string}[]}){
 return <ul className={s.inventory}>{items.map(item=><li key={item.key}><div className={s.inventoryText}><strong>{item.title}</strong><span>{item.description}</span><small>{item.meta}</small></div><PublicLink path={item.path}>View published<span className="be-sr-only">: {item.title}</span></PublicLink></li>)}</ul>;
}
async function Overview({otpVerified,production}:{otpVerified:boolean;production:boolean}){
 const [projects,articles,feedback]=await Promise.all([portfolioWork(),portfolioInsights(),portfolioTestimonials()]);
 const featured=featuredWork(projects);
 const projectItems=featured.map(p=>({key:p.slug,title:p.title,description:p.category+" · "+projectContextLabels[p.context],meta:(p.publishedDraft?.media?.gallery.length??galleryFor(p).length)+" gallery items · Featured",path:"/work/"+p.slug}));
 const metrics:[OwnerSection,string,number,string][]=[
  ["projects","Projects",projects.length,"Published and original projects"],
  ["projects","Featured projects",featured.length,"Homepage selection"],
  ["insights","Insights",articles.length,"Visible articles"],
  ["testimonials","Testimonials",feedback.length,"Visible testimonials"],
 ];
 return <>
  <div className={s.welcome}><div><p className={s.eyebrow}>YOUR PRIVATE WORKSPACE</p><h2>Welcome back, Beng Espoir.</h2><p>Review your portfolio content and prepare for the next stage of publishing.</p></div><PublicLink path="/">View public portfolio</PublicLink></div>
  <section aria-label="Portfolio inventory" className={s.metrics}>{metrics.map(([key,label,value,detail])=><Link className={s.metric} key={label} href={href(key)} prefetch={false}><div className={s.metricTop}><span>{label}</span><OwnerIcon name={label==="Featured projects"?"star":key} size={22}/></div><strong>{value}</strong><small>{detail}</small><SourceIcon name="arrow-right" className={s.metricArrow}/></Link>)}</section>
  <div className={s.columns}>
   <Panel title="Featured work" description={production?"Current live homepage selection.":"Current Preview homepage selection."}>
    <InventoryList items={projectItems}/>
    <SectionLink section="projects">View all projects</SectionLink>
   </Panel>
   <Panel title="Workspace readiness" description="Content editors, publishing, owner app tools and analytics are available in this environment.">
    <ul className={s.readiness}><li><span className={s.dot}/>Owner session verified</li><li><span className={s.dot}/>Project draft editor available</li><li><span className={otpVerified?s.dot:s.waitDot}/>{otpVerified?"Email verification completed":"Email OTP temporarily paused"}</li><li><span className={s.dot}/>{production?"Live submission inbox available":"Preview submission inbox available"}</li><li><span className={s.dot}/>Private access workflow available</li><li><span className={production?s.dot:s.waitDot}/>{production?"Production workspace":"Preview testing environment"}</li></ul>
    <SectionLink section="settings">Security and settings</SectionLink>
   </Panel>
  </div>
  <Panel title="Content management" description="Choose a section to review the existing content.">
   <div className={s.shortcuts}>{(["projects","insights","testimonials","reading-rooms"] as const).map(key=><Link key={key} href={href(key)} prefetch={false}><OwnerIcon name={key}/><strong>{sections.find(x=>x.key===key)!.label}</strong><SourceIcon name="arrow-right"/></Link>)}</div>
  </Panel>
 </>;
}
function SectionContent({section,otpVerified,production,targetRequest}:{section:OwnerSection;otpVerified:boolean;production:boolean;targetRequest?:string}){
 switch(section){
 case "overview":return <Overview otpVerified={otpVerified} production={production}/>;
 case "projects":return <ProjectDraftManager production={production} seeds={workCatalog.map((p,i):DraftSeed=>({slug:p.slug,existing:true,galleryCount:galleryFor(p).length,document:{title:p.title,category:p.category,context:p.context,role:p.role,summary:p.summary,heading:p.heading,intro:caseStories[p.slug]?.intro??p.intro,sections:(caseStories[p.slug]?.sections??p.sections).map(x=>({title:x.title,copy:x.copy})),filters:projectFilters.filter(x=>p.filters.includes(x)),featured:Boolean(p.featured),order:i+1,preview:p.preview,phone:p.phone??"",website:p.website??"",accent:p.accent,media:{desktop:p.preview?{source:"bundled",name:p.preview}:null,mobile:p.phone?{source:"bundled",name:p.phone}:null,gallery:galleryFor(p).map(g=>({source:"bundled",name:g.name,alt:g.alt,label:g.label,caption:g.caption??"",kind:g.kind,width:g.width,height:g.height,group:g.group,phase:g.phase}))}}}))}/>;;
 case "insights":return <InsightManager production={production}/>;
 case "testimonials":return <TestimonialManager production={production}/>;
 case "reading-rooms":return <PrivateAccessManager otpVerified={otpVerified} production={production} targetRequest={targetRequest}/>;
 case "workspace":return <><Panel title="Workspace tools" description="Your content and account settings."><SecondaryLinks/></Panel><OwnerAppControls production={production}/><Panel title="Account" description="Manage your current owner session."><OwnerLogout/></Panel></>;
 case "inbox":return <SubmissionInbox otpVerified={otpVerified} production={production} targetRequest={targetRequest}/>;
 case "analytics":return <AnalyticsDashboard production={production}/>;
 case "settings":return <><Panel title="Security" description="Your current session was authorized by the server."><dl className={s.details}><div><dt>Authentication</dt><dd>Supabase password + email code</dd></div><div><dt>Access</dt><dd>Approved owner only</dd></div><div><dt>Session lifetime</dt><dd>Up to 30 minutes</dd></div><div><dt>Environment</dt><dd>{production?"Production":"Preview"}</dd></div><div><dt>Email verification</dt><dd>{otpVerified?"Verified for current session":"Verification required"}</dd></div><div><dt>Data access</dt><dd>{production?"Live drafts, submissions and reading rooms":"Preview drafts, submissions and reading rooms"}</dd></div></dl></Panel><Panel title="Publishing" description={production?"Explicit publishing updates your live public portfolio.":"The live portfolio remains independent of this Preview workspace."}><a className={s.textLink} href={site} target="_blank" rel="noopener noreferrer">Open production portfolio<SourceIcon name="arrow-stack"/></a><div className={s.note}>{production?"Only explicit publications update the live site. Drafts remain private.":"Preview publications stay isolated from production."}</div></Panel><ReleaseChecklist production={production}/>{!production&&<AiProviderDiagnostics configured={aiProviderAvailability()}/>}<SeoReleasePanel production={production}/><OwnerAppControls production={production}/><Panel title="Account"><OwnerLogout/></Panel></>;
 }
}

/** The calling server page must authorize the session on every request.
 * Project draft API independently checks verified owner access. */
export function OwnerWorkspace({section,otpVerified,pauseUntil,targetRequest}:{section:OwnerSection;otpVerified:boolean;pauseUntil:string|null;targetRequest?:string}){
 const production=workspaceEnvironment()==="production";
 const current=sections.find(item=>item.key===section)!;
 const activeMobile=mobileTabs.some(t=>t.key===section)?section:"workspace";
 return <div className={s.workspace} data-owner-workspace={section}>
  <OwnerAppControls bootstrapOnly production={production}/><a className={s.skip} href="#owner-main">Skip to content</a>
  <aside className={s.sidebar}>
   <Link className={s.identity} href="/owner" prefetch={false}><span className={s.logo} aria-hidden="true">E</span><span><strong>Beng Espoir</strong><small>Owner workspace</small></span></Link>
   <nav aria-label="Owner navigation" className={s.navigation}>{groups.map(group=><div key={group} className={s.navGroup}><p>{group}</p>{sections.filter(item=>item.group===group).map(item=><Link key={item.key} href={href(item.key)} prefetch={false} aria-current={section===item.key?"page":undefined}><OwnerIcon name={item.key as OwnerIconName}/><span>{item.label}</span></Link>)}</div>)}</nav>
   <div className={s.sidebarFoot}><span className={s.preview}>{production?"Production environment":"Preview environment"}</span><OwnerLogout/></div>
  </aside>
  <header className={s.mobileHeader}><Link href="/owner" className={s.identity} prefetch={false}><span className={s.logo} aria-hidden="true">E</span><span><strong>Beng Espoir</strong><small>Owner workspace</small></span></Link><span className={s.mobilePreview}>{production?"Live":"Preview"}</span></header>
  <main id="owner-main" tabIndex={-1} className={s.main}>
   <header className={s.header}><div><p className={s.eyebrow}>PORTFOLIO MANAGEMENT</p><h1 className={s.pageTitle}><OwnerIcon name={current.key as OwnerIconName} size={30}/>{current.label}</h1><p>{current.description}</p></div><div className={s.headerActions}><span className={s.status}><span className={s.dot}/>Authorized session</span><OwnerNotificationCenter/></div></header>
   <div className={s.content}>{activeMobile==="workspace"&&section!=="workspace"&&<Link className={s.mobileBack} href="/owner/workspace" prefetch={false}><OwnerIcon name="left" size={18}/>Workspace tools</Link>}{pauseUntil&&<div className={s.note+" "+s.securityNotice} role="status"><OwnerIcon name="alert" size={20}/><span>Email OTP temporarily paused for Preview testing. Password protection remains active. Real submission details still require an email-verified session.</span></div>}<SectionContent section={section} otpVerified={otpVerified} production={production} targetRequest={targetRequest}/></div>
   <footer className={s.footer}>Private workspace · {production?"Live publishing enabled.":"Publishing is limited to Preview."}</footer>
  </main>
  <nav className={s.bottomNav} aria-label="Mobile owner navigation">{mobileTabs.map(tab=><Link key={tab.key} href={href(tab.key)} prefetch={false} aria-current={activeMobile===tab.key?"page":undefined}><span className={s.tabIcon}><OwnerIcon name={tab.key} size={23}/></span><span>{tab.label}</span></Link>)}</nav>
 </div>;
}
