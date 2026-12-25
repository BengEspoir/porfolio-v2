import {recruiterFaq} from "./home";
export type FaqEntry={q:string;a:string;action?:{label:string;href:string}};
const clients:readonly FaqEntry[]=[
 {q:"Can you help if all I have is an idea?",a:"Yes. Tell me who it’s for and what problem it solves. I’ll help you choose the essential features for a minimum viable product (MVP), then design, build and launch it with you."},
 {q:"Can I hire you for design or development alone?",a:"Yes. I can design your product and hand it off to your developers. If you have Figma designs, I can check layouts and error states across devices, then build and deploy the product."},
 {q:"How much will my project cost?",a:"I base my quote on the scope, complexity and timeline. I’ll list each deliverable and its cost. To get a quote without booking a call, choose “Request a quote” in the project form."},
 {q:"How long will my project take?",a:"It depends on the scope and complexity. Once I understand what you need, I’ll give you a realistic timeline. If you have a launch date in mind, we can discuss what’s feasible."},
 {q:"How do we get started?",a:"Send a consultation request through my portfolio. I’ll review your brief, discuss the project with you and send a detailed quote. Once we agree on the terms and sign the contract, I’ll start work when I receive your deposit.",action:{label:"Discuss a project",href:"/project-brief"}},
 {q:"Can you improve my website or app without rebuilding it?",a:"Yes. I’ll start with a UX audit to look for places where people get stuck or leave. Then I’ll recommend specific changes that preserve what’s working."},
 {q:"How do you handle feedback and revisions?",a:"I’ll involve you at each stage so you can review the work. We’ll agree on the number of revisions before we begin. Changes beyond the agreed scope may cost extra."},
 {q:"How do payments work?",a:"I usually ask for a deposit. We can tie instalments to project milestones. You’ll preview the final version before paying the balance, which is due before handover."},
 {q:"Will I be able to manage my website or app after launch?",a:"Yes. Depending on the project, you can manage content and products through a dashboard while I handle the technical side. For full control, you can request the design files, source code and account access. We’ll agree on the handover in the contract before work begins."},
 {q:"Do you provide ongoing maintenance and support?",a:"Yes. If I continue managing your website, I’ll handle maintenance and technical issues as agreed in our contract. New features or improvements outside that scope cost extra."}
];
const general:readonly FaqEntry[]=[
 {q:"Are you open to collaborations?",a:"Yes. I’m open to building products with designers, developers and startup founders. I’d also love to work with creators on lessons about product design and software engineering.",action:{label:"Get in touch",href:"/contact"}},
 {q:"What’s the best way to reach you?",a:"Use the contact form on my portfolio or email me directly. You can also message me on WhatsApp or connect with me on LinkedIn."},
 {q:"How quickly do you reply?",a:"I usually reply within 24 to 48 hours. It may take a little longer on weekends or public holidays."},
 {q:"Which languages can we communicate in?",a:"I’m comfortable communicating in English and French. English is my primary working language."},
 {q:"Do you offer mentorship or portfolio reviews?",a:"Yes. When my schedule allows, I’m happy to mentor aspiring designers and developers and review their portfolios."},
 {q:"Do you charge for mentorship and portfolio reviews?",a:"I’m happy to offer brief portfolio reviews and general guidance for free. I may charge for a more detailed review or personalised mentorship, depending on the support you need."},
 {q:"Can I invite you to speak or lead a workshop?",a:"Yes. I’m open to speaking engagements, workshops and webinars on product design and software engineering, depending on the topic, the audience and my availability."},
 {q:"Are you open to signing a non-disclosure agreement?",a:"Yes. I’m open to signing an NDA before you share confidential project information, provided I’ve reviewed and agreed to the terms."},
 {q:"Will you ask before sharing my project publicly?",a:"Yes. I’ll always ask your permission before featuring your project in my portfolio or on social media. We’ll agree on what I can share and what should remain confidential."},
 {q:"Where can I find your educational content?",a:"I share most of my product design and software engineering content on LinkedIn. You can also find my work on Facebook, Instagram and TikTok. I’ve recently joined Substack as @bengespoir."}
];
const recruiters:readonly FaqEntry[]=recruiterFaq.map((item,i)=>({...item,...(i===0?{action:{label:"About me",href:"/about"}}:i===2?{action:{label:"See AgriculNet",href:"/work/agriculnet"}}:{})}));
export const faqGroups={Recruiters:recruiters,Clients:clients,General:general} as const;
export type FaqCategory=keyof typeof faqGroups;
