/** Editorial layer for the existing portfolio case studies.
 * Facts are limited to the original Figma copy and owner-confirmed contributions.
 * This does not assert unmeasured business outcomes or production validation.
 */
export type CaseStory={status:string;evidence:string;scope:string;intro:string;sections:readonly {title:string;copy:string}[];limit:string};
export const caseStories:Record<string,CaseStory>={
 "vyroq-ai":{
 status:"Professional team project · Shipped contributions",
 evidence:"Released task-based navigation and five meeting-control fixes",
 scope:"Product design, front-end development and verification",
 intro:"I helped make Vyroq AI’s sales platform easier to navigate and more reliable during meetings, combining interface design with implementation and retesting.",
 sections:[
 {title:"The problem",copy:"Sales reps had to scan a long navigation menu to find campaign tools. Some meeting controls also failed during calls."},
 {title:"My design decision",copy:"I regrouped navigation around tasks rather than keeping every tool at the same level. I also designed the public landing page and light and dark dashboard concepts in Figma, including a custom visual for the AI assistant Sophie."},
 {title:"Implementation and verification",copy:"I reproduced the meeting issues, used an AI coding agent to help implement the fixes, then retested recording, screen sharing, reactions, hand raising and backgrounds."},
 {title:"What shipped",copy:"The task-based menu went live. The lead developer deployed my fixes to the five meeting controls. My contribution spans the original design decisions, code changes and the verification that followed."}
 ],
 limit:"The dashboard and landing-page gallery shows my design work. The implemented landing page differs from my original Figma specifications. No measured conversion or efficiency gain is claimed."
 },
 agriculnet:{
 status:"Independent final-year project · Built web prototype",
 evidence:"14 eligible research respondents; Fapshi sandbox checkout tested",
 scope:"Research, product design, architecture, development and testing",
 intro:"I explored how farmers and buyers in Cameroon could trade cash crops beyond familiar networks, then researched, designed and built a web marketplace prototype. The later mobile screens extend the design to iOS and Android.",
 sections:[
 {title:"Intent and context",copy:"A farmer selling cocoa beyond a familiar trading circle needs to reach buyers and establish trust. I explored both needs using CAFCOOP LTD in Yaoundé as my case study."},
 {title:"Research evidence",copy:"In a WhatsApp interview, CAFCOOP LTD described short deliveries, mixed quality and late arrivals from new suppliers. In my questionnaire, five of 14 eligible respondents named fraud or fake users as their biggest concern; four named payment security."},
 {title:"The design decision",copy:"I separated finding a trading partner from the financial trust requirement. Sellers can list a harvest and answer inquiries before verifying their identity. Verification is required before they can receive payments. Buyers can enter the marketplace after account verification and compare crops by location and price."},
 {title:"The journey and system",copy:"I mapped buyer and seller journeys around the same transaction. The seller dashboard explains when verification becomes necessary. I used the green and gold brand identity and reusable listing cards, navigation, prices and verification labels across desktop, mobile web and the later app concepts."},
 {title:"Working prototype",copy:"I designed the database, built the web interface with React and Tailwind CSS, used Node.js and Express for the API, and documented the integration in Postman. I used AI coding tools during implementation and tested checkout with an approved seller using Fapshi’s sandbox and test funds."},
 {title:"Evaluation and next question",copy:"12 of 14 eligible respondents said they were likely or very likely to use AgriculNet once fully operational. This indicates reported interest, not adoption. My next usability check would be to observe a farmer locating and completing verification without help."}
 ],
 limit:"The web prototype and sandbox checkout are implementation evidence. The iOS and Android designs are concepts, and the survey is not evidence of commercial adoption."
 },
 dropam:{
 status:"Independent mobile product concept · Interactive prototype",
 evidence:"Five-step iOS and Android joining walkthrough",
 scope:"Product direction, UX, interface design and prototyping",
 intro:"I designed an experience for savings groups in Cameroon that makes the cost and conditions of joining a Njangi clear before a member requests a seat.",
 sections:[
 {title:"Intent and context",copy:"Njangi members contribute regularly and take turns receiving the pooled money. When I considered joining a group, the weekly contribution was only part of what I needed to know: what else would I owe, and when would my seat actually be confirmed?"},
 {title:"The design decision",copy:"I made the contribution schedule, deposit and late fee visible before the joining request. A member can compare groups and understand the terms; an organizer can review requests before offering a seat."},
 {title:"Behavior and trust",copy:"I chose the action ‘Request to join’ because sending a request neither confirms a seat nor moves money. A pending request and an offered seat use different status labels and next actions, so the member knows whether to wait or respond."},
 {title:"Design system",copy:"I established visual identity, typography and color styles, then reusable group cards, action buttons and status labels. I applied them across the iOS and Android journeys."},
 {title:"Working prototype",copy:"The guided walkthrough connects discovery, rules, request review, waiting and a seat offer. The public website concept introduces the service; joining and contribution management are represented in the mobile concept."},
 {title:"What I would validate next",copy:"My assumptions come from my own Njangi experience. I would interview members and organizers about their most recent joining experience, then observe a participant using the prototype and explaining what they owe, whether their place is confirmed and what happens next."}
 ],
 limit:"This is a design concept with sample-data interactions, not a live financial service. The proposed flow has not yet been validated with members and organizers."
 },
 "mazal-cosmetics":{
 status:"Professional e-commerce contribution",
 evidence:"Original storefront preview and live website",
 scope:"Design and front-end development · Grace Branding",
 intro:"I helped shoppers find cosmetics whether they already knew a product name or started with a skincare concern.",
 sections:[
 {title:"The problem",copy:"Some shoppers know a product by name. Others need to browse according to a skin concern."},
 {title:"My contribution",copy:"I designed both discovery routes in Figma and built the storefront using the team’s Shopify integration."},
 {title:"What the implementation supports",copy:"Shoppers can search by name or browse by concern. The owner continues to manage the catalog through Shopify."}
 ],
 limit:"The opening artwork documents my storefront design; the live site provides implementation context and may have changed since my contribution. No sales or conversion result is measured here."
 },
 "shanor-cosmetics":{
 status:"Professional WordPress implementation",
 evidence:"Original storefront screenshot and public website",
 scope:"Front-end template customization and site configuration",
 intro:"I assembled and adapted existing WordPress templates to create the front-end presentation for Shan’Or Cosmetics, and configured the site from the WordPress dashboard.",
 sections:[
 {title:"Project scope",copy:"The project used a WordPress foundation. The task was to adapt existing components and templates for a cosmetics storefront, rather than build a commerce platform from scratch."},
 {title:"My contribution",copy:"I combined templates, adjusted the front-end layouts and configured the WordPress site. I also installed and configured security plugins as part of the setup."},
 {title:"Implementation",copy:"The project demonstrates practical front-end delivery within a content management system: selecting existing patterns, assembling the interface and configuring the tools needed to maintain the site."},
 {title:"Public website",copy:"The live-site link lets visitors inspect the storefront directly. The opening image preserves the original browser capture used in my portfolio design."}
 ],
 limit:"The public site may have changed since my contribution. No security, sales or conversion improvement is claimed without supporting evidence."
 },
 oneplace:{
 status:"Internship project · Responsive implementation and prototype",
 evidence:"Web implementation placed second; mobile sign-up prototype",
 scope:"UI/UX and front-end development · Nephus",
 intro:"I worked on separate paths into an international marketplace for buyers and suppliers, while contributing to my internship team’s responsive web implementation.",
 sections:[
 {title:"The problem",copy:"Buyers needed to find products; suppliers needed to set up shop. Their starting tasks were different."},
 {title:"My contribution",copy:"I designed separate mobile sign-up paths. For the web experience, I built most of my team’s responsive front end from another team’s selected design."},
 {title:"What happened",copy:"Our web implementation placed second. My mobile sign-up design remained a prototype."},
 {title:"Revisiting the design",copy:"I later revisited my early mobile onboarding, refining role selection, registration hierarchy, verification and login. The gallery distinguishes this later redesign from the original internship screens and historical team web designs."}
 ],
 limit:"The web implementation and mobile design are separate contributions. I do not claim authorship of the selected web design. The later onboarding redesign is retrospective, not evidence that it shipped. The dashboard displays illustrative values with sample identities masked."
 },
 "zoro-bids-dashboard":{
 status:"Independent design exercise · 2024",
 evidence:"Original reference-based dashboard design export",
 scope:"UI recreation and visual hierarchy practice",
 intro:"This dashboard is an example of my early design practice in 2024. I recreated a supplied PNG reference to develop my ability to organize a data-heavy interface.",
 sections:[
  {title:"The exercise",copy:"Rather than begin with a new product brief, I worked from a visual reference and practised recreating its structure."},
  {title:"The interface",copy:"A sidebar organizes the main destinations, summary cards highlight sales and customers, a chart shows visitor trends, and a table presents transaction states."},
  {title:"Why it belongs here",copy:"This is evidence of my development as a designer, not a claim that I invented or deployed the underlying product."}
 ],
 limit:"An independent recreation exercise, separate from OnePlace. All values are illustrative; sample identity, email and transaction identifiers have been masked. No commercial launch, original product ownership or measured outcomes are claimed."
 },
 afriksabify:{
 status:"Professional team contribution · Tested fix",
 evidence:"Test account progressed from step one to step two",
 scope:"Product testing and UX feedback · Grace Branding",
 intro:"I investigated a failure that prevented a school administrator from continuing through sign-up.",
 sections:[
 {title:"The problem",copy:"A failed request stopped the administrator at the first step of registration."},
 {title:"My contribution",copy:"I documented the request and browser error for the developer, then repeated the same form submission after the fix."},
 {title:"What I verified",copy:"My test account reached step two. This provided evidence that the specific failure I reproduced had been resolved."}
 ],
 limit:"The test covered the affected step, not the complete onboarding journey or a broader production reliability measure."
 }
};
