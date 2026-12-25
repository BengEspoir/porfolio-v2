/** Public copy transcribed from the final Figma page frames; case-study rewriting is separate. */
export const aboutParagraphs=[
 "I’m Beng Espoir, a product designer and software engineer based in Yaoundé, Cameroon. I work at the intersection of the two: understanding what people need, shaping how a product should work, and helping teams turn that direction into a real experience.",
 "My route into technology wasn’t planned. I once imagined a future in aviation or medicine, but studying Software Engineering opened a different path. Learning to build software sparked a curiosity about the people using it, the decisions behind an interface, and how design and engineering can work together.",
 "During my internship at Nephus, I designed separate mobile sign-up journeys for buyers and suppliers and contributed to the web front end of a marketplace. Working across both design and implementation taught me to consider not only what a screen looks like, but also how its information, interactions and constraints fit together.",
 "At Grace Branding, I progressed from graphics and WordPress work into UI/UX design and front-end development. Working with designers and developers on products such as Vyroq AI strengthened how I communicate design decisions, investigate problems and collaborate through implementation. I also volunteered as a UI designer at Anexiums.",
 "I enjoy asking what should change for users before deciding what to build. I value research, reusable systems, accessible interactions and practical technical choices. Outside technology, I sing gospel music and enjoy playing football on PlayStation."
] as const;

export type DetailStep={title:string;description:string;output?:{title:string;description:string}};
export const processSteps:readonly DetailStep[]=[
 {title:"What needs to change?",description:"I start with the goal behind the request. I ask who has the problem, what it costs them today and what the team would accept as an improvement. I also check what the current system already does, which parts would change and who else relies on them.",output:{title:"A brief we can challenge",description:"A problem statement, the people affected, constraints and a way to tell whether the change helps."}},
 {title:"What do people do today?",description:"I follow the task as it happens now, using existing feedback and research. I compare how similar products handle the same need. A familiar pattern is a starting point. If the evidence is thin, I identify what an interview or observation could help us check.",output:{title:"A map of the current experience",description:"Where the task starts, who is involved, what breaks down and which assumptions still need evidence."}},
 {title:"What belongs in version one?",description:"I compare the options with the team. Which steps are essential to finish the task? What can someone come back to? I check how each option affects the data we need, the existing features and the effort to build it. Then I recommend a scope and explain what we give up.",output:{title:"An agreed first release",description:"A task flow, a list of what can wait and the conditions the first release has to meet."}},
 {title:"Can someone use it unaided?",description:"I group related actions and sketch the shortest useful path through them. I write the prompts and check what the system knows at each step. I prototype the uncertain parts and, when I can, watch people try them. I refine the flow and turn repeated patterns into reusable components.",output:{title:"A design the team can build from",description:"A prototype, reusable components, responsive layouts and guidance for empty, loading, error and accessible states."}},
 {title:"Does the design hold up in code?",description:"I turn the system decisions from the first sketches into explicit rules. I define where data lives, who can change it and how each API responds. I check what happens when a request is slow, fails or repeats, and how the change affects the rest of the product.",output:{title:"A shared technical plan",description:"A system diagram, a data model, API contracts, permissions and a plan for handling failures."}},
 {title:"How will we know it works?",description:"I build the journey across the interface and the services behind it. I check the main path and the ways it can fail, reproduce issues and verify fixes. Before release I agree who will deploy, what we’ll watch and when to revisit the decision.",output:{title:"A release decision",description:"What passed, what is still uncertain, who owns the next step and which user outcome to check after release."}}
];

export const expertiseDetails={
 "product-design":{
 title:"Product design",intro:"I work out who the product is for and where their current experience breaks down. I turn that research into priorities, prototypes and a design system your team can use across web and mobile.",related:"dropam",relatedLabel:"View Dropam",
 steps:[
 {title:"Research & direction",description:"I review existing evidence, speak with users when needed and map their goals against the business decision. I separate observed patterns from assumptions."},
 {title:"Journeys & information architecture",description:"I organise content and map the paths different people take, including where they switch devices or need help."},
 {title:"Prototyping & UX writing",description:"I compare flows in wireframes, write prompts and recovery messages, then make the risky steps interactive."},
 {title:"Usability & accessibility",description:"I plan realistic tasks, watch for hesitation and check keyboard use, contrast and reading order before refining the design."},
 {title:"Interface design & systems",description:"I design for the web, iOS and Android. I document component behaviour, layout constraints and states so the next feature fits."},
 {title:"Existing products",description:"I audit the live journey and prioritise changes by the impact on users and the effort to build them."}
 ]},
 "software-engineering":{
 title:"Software engineering",intro:"I design the system architecture alongside the user journey. I define how the interface, APIs and database exchange information, who has access and how the software handles failures. I build and test those decisions through release.",related:"agriculnet",relatedLabel:"View AgriculNet",
 steps:[
 {title:"Requirements & architecture",description:"I translate the task into system behaviour, define boundaries and check what we can reuse before choosing a stack."},
 {title:"Data & permissions",description:"I model how records relate, who can read or change them and where the server must check access."},
 {title:"API design & integration",description:"I define requests, responses and failure cases. I connect external services and document how to test the integration."},
 {title:"Implementation",description:"I build responsive front ends, back-end services and Android apps. I connect the interface to actual system states."},
 {title:"Verification & release",description:"I check normal and interrupted journeys, investigate failures, retest fixes and plan deployment with the people responsible."},
 {title:"After release",description:"I agree on what to monitor and which changes need follow-up. I document the decisions another developer will need to maintain the feature."}
 ]}
} as const;
export const insightBodies:Record<string,readonly string[]>={
 "seller-identity-verification":[
 "I kept coming back to one question. What does a farmer need to prove before showing someone a bag of cocoa?",
 "In my AgriculNet research, 9 of 14 respondents named fraud, fake users or payment security as their biggest concern. That gave me a reason to take trust seriously. It didn’t tell me where to put the ID check.",
 "I let sellers list a crop and answer questions first. Verification comes before receiving payments. I’d still want to watch a farmer find that step without help."
 ],
 "payment-stalls":[
 "I tap Pay. The spinner stops, the same button comes back and there’s no receipt. Do I try again?",
 "I’d start by asking the engineer what the system actually knows. A request can reach a provider even if the reply never makes it back to the screen.",
 "While the outcome is unknown, I’d show ‘Checking your payment’ and give the person a way to check the original request. I’d only invite another attempt once the service can confirm the first one failed."
 ],
 "project-cards":[
 "A good image tells you what a product looks like. It still leaves you guessing which part I worked on.",
 "I want a reader to see the project, my role and the stage it reached without opening a second page. That means a concept and a shipped feature need different captions.",
 "I keep the title and action in the same place. The image and the status can change. My check is simple. Can a reader tell which project I built and which one I prototyped?"
 ]
};
