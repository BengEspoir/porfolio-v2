/** Versioned, data-only template registry. No HTML, CSS or script from visitors. */
export const templateCategories=[
 {id:"portfolio",label:"Professional portfolios"},
 {id:"consulting",label:"Consultants & coaches"},
 {id:"business",label:"Small businesses"},
 {id:"studio",label:"Agencies & products"},
] as const;
export type TemplateCategory=typeof templateCategories[number]["id"];
export type TemplateLayout="editorial"|"warm"|"local"|"studio";
export type ThemeRole="primary"|"onPrimary"|"accent"|"background"|"surface"|"ink"|"muted";
export type TemplateTheme=Record<ThemeRole,string>;
export type TypographyPreset="modern"|"editorial"|"friendly";
export type TemplateSection="hero"|"services"|"about"|"contact";
export type TemplateCard={title:string;description:string};
export type TemplateContent={
 brand:string; eyebrow:string; headline:string; description:string; cta:string;
 sectionTitle:string; cards:readonly TemplateCard[];
 aboutTitle:string; about:string; contactTitle:string; contact:string;
};
export type TemplateDefinition={
 slug:string;version:1;title:string;category:TemplateCategory;tags:readonly string[];
 description:string;layout:TemplateLayout;theme:TemplateTheme;typography:TypographyPreset;
 sections:readonly TemplateSection[];content:TemplateContent;
};
/** Phase 2.2 will supply this contract after validating bounded visitor input. */
export type TemplatePreviewConfig={
 templateSlug:string;version:1;theme:TemplateTheme;typography:TypographyPreset;content:TemplateContent;
};
const sections=["hero","services","about","contact"] as const;
export const templates:readonly TemplateDefinition[]=[
 {slug:"atlas",version:1,title:"Atlas",category:"portfolio",tags:["Designer","Developer","Creative","Personal brand"],description:"An editorial portfolio for showcasing selected work, expertise and a clear personal point of view.",layout:"editorial",typography:"modern",sections,
 theme:{primary:"#1647D6",onPrimary:"#FFFFFF",accent:"#A8C1FF",background:"#F4F5F0",surface:"#FFFFFF",ink:"#182031",muted:"#48556A"},
 content:{brand:"Alex Morgan",eyebrow:"INDEPENDENT DESIGNER / SAMPLE",headline:"Thoughtful work. Clear impact.",description:"A space for your best projects, your approach and the story behind your work.",cta:"Explore my work",sectionTitle:"Selected work",cards:[{title:"Project one",description:"Introduce the challenge, your role and what changed."},{title:"Project two",description:"Share a design decision and the evidence behind it."},{title:"Project three",description:"Show the experience you created and what you learned."}],aboutTitle:"The person behind the work.",about:"Use this space to introduce your background, skills and the type of collaborations you enjoy.",contactTitle:"Have something in mind?",contact:"Add your preferred contact method here when you customize the site."}},
 {slug:"clarity",version:1,title:"Clarity",category:"consulting",tags:["Coach","Consultant","Personal development","Expert"],description:"A welcoming service-led layout for consultants, mentors and coaches, with a focused introduction and clear next steps.",layout:"warm",typography:"editorial",sections,
 theme:{primary:"#355644",onPrimary:"#FFFFFF",accent:"#E8BE97",background:"#F8F4EA",surface:"#FFFCF7",ink:"#25352D",muted:"#536153"},
 content:{brand:"Clarity Practice",eyebrow:"GUIDANCE / SAMPLE",headline:"Make space for what matters.",description:"Introduce your practice and help the people you serve understand their next step.",cta:"Explore services",sectionTitle:"Ways to work together",cards:[{title:"One-to-one sessions",description:"Describe your individual support and how a session works."},{title:"Guided programmes",description:"Introduce a structured programme and who it is for."},{title:"Workshops",description:"Explain your group experience and the themes it covers."}],aboutTitle:"A human approach.",about:"Introduce your philosophy, relevant qualifications and how you support people. Use only facts you can substantiate.",contactTitle:"Start a conversation.",contact:"Add a booking or inquiry method in your finished website."}},
 {slug:"forma",version:1,title:"Forma",category:"business",tags:["Local business","Services","Trades","Company"],description:"A confident small-business website with bold service cards and a simple route from discovery to inquiry.",layout:"local",typography:"friendly",sections,
 theme:{primary:"#9B3D1B",onPrimary:"#FFFFFF",accent:"#F4CA8C",background:"#FBF4E9",surface:"#FFFFFF",ink:"#2C241D",muted:"#67584B"},
 content:{brand:"Forma Services",eyebrow:"LOCAL SERVICES / SAMPLE",headline:"Good work starts here.",description:"Explain what your business does, where you operate and why customers should get in touch.",cta:"See our services",sectionTitle:"What we can help with",cards:[{title:"Core service",description:"Describe the main service and what a customer receives."},{title:"Additional support",description:"Explain complementary services and useful details."},{title:"Tailored projects",description:"Tell customers how to discuss a specific request."}],aboutTitle:"Built around your needs.",about:"Introduce your team, business story and the values that guide your service.",contactTitle:"Let's discuss your project.",contact:"Add service-area details, opening hours and a verified contact method."}},
 {slug:"orbit",version:1,title:"Orbit",category:"studio",tags:["Agency","Product","SaaS","Studio"],description:"A modern, high-contrast landing page for digital studios and product teams, designed around a clear offer.",layout:"studio",typography:"modern",sections,
 theme:{primary:"#A6E7C3",onPrimary:"#102C24",accent:"#A7B7F7",background:"#142721",surface:"#203830",ink:"#F4F9F4",muted:"#C3D3CC"},
 content:{brand:"Orbit Studio",eyebrow:"DIGITAL STUDIO / SAMPLE",headline:"Make the next thing matter.",description:"Introduce your product or studio with a focused promise and a clear explanation of your capabilities.",cta:"Discover capabilities",sectionTitle:"What we build",cards:[{title:"Strategy",description:"Describe the decisions and research that shape your work."},{title:"Design",description:"Explain how you turn ideas into usable experiences."},{title:"Technology",description:"Share the systems and tools you can deliver."}],aboutTitle:"Ideas into experiences.",about:"Tell visitors what your team believes and how you approach the work.",contactTitle:"Build something together.",contact:"Add your preferred project inquiry process to the finished site."}},
];
export function findTemplate(slug:string){return templates.find(t=>t.slug===slug);}
export function categoryLabel(category:TemplateCategory){return templateCategories.find(c=>c.id===category)?.label??category;}
export function searchTemplates(query:string,category:TemplateCategory|"all"="all"){
 const words=query.trim().toLowerCase().slice(0,120).split(/\s+/).filter(Boolean);
 return templates.filter(t=>(category==="all"||t.category===category)&&words.every(w=>[t.title,categoryLabel(t.category),t.description,...t.tags].join(" ").toLowerCase().includes(w)));
}
