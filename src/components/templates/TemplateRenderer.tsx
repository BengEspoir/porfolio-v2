import type {CSSProperties} from "react";
import type {TemplateDefinition,TemplatePreviewConfig,TemplateTheme} from "@/content/templates";
import s from "./templates.module.css";

function vars(theme:TemplateTheme):CSSProperties{
 return {"--tpl-primary":theme.primary,"--tpl-on-primary":theme.onPrimary,"--tpl-accent":theme.accent,"--tpl-bg":theme.background,"--tpl-surface":theme.surface,"--tpl-ink":theme.ink,"--tpl-muted":theme.muted} as CSSProperties;
}
/** Original CSS-only artwork; no external images, stock portraits or invented client evidence. */
function Artwork({layout}:{layout:TemplateDefinition["layout"]}){
 return <div className={s.art} data-art={layout} aria-hidden="true"><i/><i/><i/><i/><span className={s.artIndex}>01 — 03</span></div>;
}
export function TemplateThumbnail({template}:{template:TemplateDefinition}){
 const c=template.content;
 return <div className={s.thumbnail} style={vars(template.theme)} data-layout={template.layout} aria-hidden="true">
  <div className={s.miniNav}><strong>{c.brand}</strong><span>ABOUT &nbsp; WORK &nbsp; CONTACT</span></div>
  <div className={s.miniHero}><div><small>{c.eyebrow}</small><strong>{c.headline}</strong><p>{c.description}</p><span className={s.miniCta}>{c.cta}</span></div><Artwork layout={template.layout}/></div>
  <div className={s.miniCards}>{c.cards.map((card,i)=><div key={card.title}><small>0{i+1}</small><strong>{card.title}</strong></div>)}</div>
 </div>;
}
export function TemplateRenderer({template,config}:{template:TemplateDefinition;config?:TemplatePreviewConfig}){
 // Customization is not yet exposed to visitors. Future inputs must be validated server-side.
 const c=config?.content??template.content,theme=config?.theme??template.theme;
 return <div className={s.template} data-layout={template.layout} data-font={config?.typography??template.typography} style={vars(theme)}>
  <header className={s.templateNav}><a href="#sample-home" className={s.sampleBrand}>{c.brand}<i aria-hidden="true"/></a><nav aria-label="Sample website navigation"><a href="#sample-services">Explore</a><a href="#sample-about">About</a><a href="#sample-contact">Contact</a></nav></header>
  <div id="sample-home" className={s.templateHero}><div className={s.heroCopy}><p className={s.sampleEyebrow}>{c.eyebrow}</p><h2>{c.headline}</h2><p>{c.description}</p><a className={s.sampleCta} href="#sample-services">{c.cta}<span aria-hidden="true">↗</span></a></div><Artwork layout={template.layout}/></div>
  <section id="sample-services" className={s.templateSection}><div className={s.sampleHeading}><p>01 / EXPLORE</p><h3>{c.sectionTitle}</h3></div><div className={s.sampleCards}>{c.cards.map((card,i)=><article key={i}><div className={s.cardArt} data-art-index={i} aria-hidden="true"><i/><i/><span>0{i+1}</span></div><h4>{card.title}</h4><p>{card.description}</p></article>)}</div></section>
  <section id="sample-about" className={s.sampleAbout}><div><p className={s.sampleEyebrow}>02 / ABOUT</p><h3>{c.aboutTitle}</h3></div><p>{c.about}</p></section>
  <section id="sample-contact" className={s.sampleContact}><p>03 / CONTACT</p><h3>{c.contactTitle}</h3><p>{c.contact}</p></section>
  <footer className={s.sampleFooter}><strong>{c.brand}</strong><span>Sample website · Not a live business</span></footer>
 </div>;
}
