/** Initial public-content adapter. Source: final assembled desktop Figma homepage.
 * Copy and testimonials require owner/publication review before production.
 * The same serializable records can later be served from Supabase.
 */
export const projects = [
  {slug:"vyroq-ai",asset:"vyroq",title:"Vyroq AI",category:"SaaS Product · Grace Branding",summary:"I designed the landing page and dashboard, and contributed to navigation and meeting controls.",tone:"vyroq",role:"Product design & front-end development",heading:"A shorter route to campaign tools",intro:"I worked with the Vyroq AI team on its sales platform and helped improve the experience of finding tools and using meeting controls.",sections:[
    {title:"The problem",copy:"Sales reps had to scan a long menu. Some meeting controls also failed during calls."},
    {title:"My contribution",copy:"I grouped navigation by task. I reproduced the meeting issues, used an AI coding agent to help fix them and retested all five controls."},
    {title:"What happened",copy:"The new menu went live. The lead developer deployed my fixes for recording, screen sharing, reactions, hand raising and backgrounds."},
    {title:"Design work",copy:"I designed the public landing page and light and dark dashboard concepts in Figma. The implemented landing page differs from my original design specifications."}
  ]},
  {slug:"agriculnet",asset:"agriculnet",title:"AgriculNet",category:"AgriTECH · E-commerce",summary:"I built a crop marketplace where sellers can list a harvest before they need to verify their identity.",tone:"agriculnet",role:"Independent final-year project",heading:"When should a farmer have to show ID?",intro:"I researched, designed and built the web prototype for a cash-crop marketplace in Cameroon. The screens show the later redesign, including separate iOS and Android concepts.",sections:[
    {title:"The problem",copy:"A farmer selling cocoa beyond a familiar trading circle has two problems. How do I reach a buyer, and how do I know I can trust them? I explored both questions in Cameroon’s cash-crop trade, using CAFCOOP LTD in Yaoundé as my case study."},
    {title:"My solution",copy:"I designed and built AgriculNet as my final-year software engineering project. Buyers can compare listings by crop, location and price. Sellers can post a harvest and answer enquiries first. They need to verify their identity before they can receive payments."},
    {title:"Research",copy:"In a WhatsApp interview, CAFCOOP LTD described short deliveries, mixed quality and late arrivals from new suppliers. I also asked traders about trust in a Google Forms questionnaire. Of 14 eligible respondents, five named fraud or fake users as their biggest concern. Four named payment security."},
    {title:"User journeys",copy:"I mapped the buyer’s route from finding a crop to placing an order, then followed the same transaction from the seller’s side. I put buyers in the marketplace after sign-in and gave sellers a verification step on their dashboard, with an explanation of when it becomes necessary."},
    {title:"Brand and design system",copy:"I used the green and gold of the AgriculNet identity to establish the colour styles, then defined type, spacing and reusable components. I carried the same crop details, prices and verification labels across listing cards and product pages. I adapted the navigation for desktop, mobile web, iOS and Android."},
    {title:"Build and evaluation",copy:"I designed the database, built the web prototype with AI coding tools and documented the API in Postman. I tested checkout with an approved seller using Fapshi’s sandbox and test funds. The iOS and Android screens are design concepts."},
    {title:"Tools",copy:"I used UXPilot and Figma for the early designs, React and Tailwind CSS for the interface, Node.js and Express for the API, and Postman for testing."},
    {title:"What I learned",copy:"12 of the 14 eligible respondents said they were likely or very likely to use AgriculNet once fully operational. That tells me about interest. My next check would be to watch a farmer find the verification step without help."}
  ]},
  {slug:"dropam",asset:"dropam",title:"Dropam",category:"FinTECH",summary:"I designed a way to see what joining a Njangi costs before asking the organiser for a seat.",tone:"dropam",role:"Independent design concept",heading:"What does it cost to join a Njangi?",intro:"I designed an iOS and Android experience for savings groups in Cameroon. It lets people check the rules before they ask for a seat.",sections:[
    {title:"The problem",copy:"In a Njangi, members contribute regularly and take turns receiving the pooled money. When I considered joining a group, the weekly contribution was only part of what I needed to know. What else would I have to pay, and when would my place be confirmed?"},
    {title:"My solution",copy:"I designed Dropam for groups that meet in person or organise online. A member can compare groups, check the contribution schedule and review the deposit and late fee together before requesting a seat. Organisers can review requests and offer places."},
    {title:"Research",copy:"I drew on my own experience in Njangis to identify what a new member would want to know before joining. I still need to check those assumptions with members and organisers."},
    {title:"User journeys",copy:"I mapped both sides of joining a group. A member finds a Njangi, reviews its terms and sends a request. The organiser decides whether to offer a seat. I chose “Request to join” because sending the request neither confirms a place nor moves money."},
    {title:"Brand and design system",copy:"I set up the visual identity, colour and type styles, then built reusable group cards, action buttons and status labels. I gave a pending request and a seat offer different wording and actions, so members can tell when to wait and when to respond."},
    {title:"Prototype",copy:"I linked the key screens into a walkthrough for iOS and Android. The public website introduces the service. Joining a group and managing contributions happen in the mobile app concept."},
    {title:"Tools",copy:"I used ChatGPT and Figma for research, user flows, interface design and prototyping."},
    {title:"What I’d validate next",copy:"I’d ask members and organisers to walk me through the last time someone joined a group. Then I’d watch a new member use the prototype and explain what they owe, whether their seat is confirmed and what happens next."}
  ]}
] as const;
export type FeaturedProject = typeof projects[number];
export const reasons = [
 {title:"I start with what people came to do.",copy:"Before I recommend a feature, I ask who needs it, what they’re trying to do and why it matters to your business. That gives us a way to decide what to build first."},
 {title:"I bring alternatives to the table.",copy:"I study how similar products solve the problem and compare those patterns with what we know about your users. Then I recommend an approach and explain the trade-offs."},
 {title:"I make it easier to get started.",copy:"I separate what people need right away from what they can finish later. I group related tools so people can find their next step without learning the whole product."},
 {title:"I think through the system as I design.",copy:"I trace how information moves through the product and check what else a change could affect. That helps me spot when a shortcut for one person creates extra work for someone else."}
] as const;
export const experience = [
 {date:"Nov 2024 – present",name:"Grace Branding",role:"UI/UX designer & front-end developer",copy:"I moved from graphics and WordPress to UI/UX and front-end development. I built Mazal’s storefront and worked with the Vyroq AI team on its navigation and meeting controls."},
 {date:"Dec 2023 – present",name:"Freelance",role:"Graphic designer",copy:"I design logos, flyers and campaign graphics for small businesses."},
 {date:"Nov 2025 – Apr 2026",name:"Anexiums",role:"Volunteer UI designer",copy:"I turned rough wireframes into a landing page and a student dashboard for a university learning platform."},
 {date:"Jun – Sep 2024",name:"Nephus",role:"UI/UX & front-end intern",copy:"I designed separate sign-up paths for buyers and sellers on mobile and built most of my team’s web front end for a supplier marketplace."}
] as const;
export const services = [
 {key:"design",title:"Product design",copy:"I work out who the product is for and where their current experience breaks down. I turn that research into priorities, prototypes and a design system your team can use across web and mobile.",action:"Explore product design"},
 {key:"engineering",title:"Software engineering",copy:"I design the system architecture alongside the user journey. I define how the interface, APIs and database exchange information, who has access and how the software handles failures. I build and test those decisions through release.",action:"Explore software engineering"}
] as const;
type Testimonial={name:string;role:string;portrait:string;quote:string;paraphrased?:boolean;rating?:5};
export const testimonials:readonly Testimonial[] = [
 {name:"Engr. Yuyen Kiniben Tanlaka",role:"Founder & CEO, Grace Branding",portrait:"mentor-1",paraphrased:true,rating:5,quote:"Beng has good design judgement. I saw it in the way he presented the metrics on Vyroq AI’s dashboard. When he showed me the new product cards for Mazal Cosmetics, the layout made sense to me straight away."},
 {name:"Engr. Abidambe Favour",role:"Founder, QUIZ WIN ACADEMY",portrait:"mentor-2",quote:"Working with Beng Espoir on web development projects is always inspiring. He is consistently one of the first to bring bright, practical ideas to the table when solving real-world problems. Beyond his sharp instincts, his genuine passion for learning new technologies keeps our projects moving forward and elevates the entire team every single time."},
 {name:"Engr. Yuven Carlson",role:"Founder & CEO, Crestlancing LTD",portrait:"mentor-3",quote:"Whenever students needed assistance with the user interface and experience of their final-year projects, Beng was someone I confidently recommended. I trusted his design expertise and his ability to guide students in transforming their ideas into intuitive, visually appealing, and user-centred solutions."},
 {name:"Engr. Abanji Dieudonne",role:"Founder, AneXiums",portrait:"mentor-4",quote:"I gave Beng a rough wireframe for a university learning platform. I loved seeing how he thought it through and brought his own ideas to the landing page and student dashboard."}
] as const;
export const insights = [
 {slug:"seller-identity-verification",category:"PRODUCT DESIGN",title:"When should a seller verify their identity?",copy:"Why I moved an ID check out of sign-up and put it closer to payment.",asset:"glass-insight",project:"agriculnet"},
 {slug:"payment-stalls",category:"ENGINEERING",title:"What happens when a payment stalls?",copy:"A second tap can feel like the safest choice when the first gets no reply.",asset:"glass-design",project:null},
 {slug:"project-cards",category:"DESIGN SYSTEMS",title:"How many jobs can one project card do?",copy:"What I keep consistent when a project moves from design to code.",asset:"glass-engineering",project:null}
] as const;
export const recruiterFaq = [
 {q:"Where can I find your experience and CV?",a:"My About page has a full timeline and a way to request my CV. Include your name, email and the role you’re hiring for."},
 {q:"What roles are you interested in?",a:"I’m primarily looking for a full-time role in product design, software engineering or front-end development. I’m also open to contract work and paid internships."},
 {q:"What’s a product you designed and built from scratch?",a:"I designed and built AgriculNet, a marketplace prototype for cash crop farmers and buyers in Cameroon. It was my solo final-year Software Engineering project. I did the research, used AI coding tools for the full-stack build, tested security and deployed the prototype."},
 {q:"How have you worked with other designers and developers?",a:"At Grace Branding, I work closely with both designers and developers. On Vyroq AI, I led the product design and contributed to the front-end development."},
 {q:"How soon could you start a new role?",a:"I’ll need a short notice period to hand over my current responsibilities. I’m happy to discuss a start date that works for both of us."},
 {q:"How does your engineering background influence your designs?",a:"When I design a feature, I’m already thinking about how I’d build it. That helps me spot technical constraints early and discuss the trade-offs with developers."},
 {q:"How does your design background influence your coding?",a:"When I build a feature, I think about how people will use it. That guides the way I make the interface accessible and consistent across devices."},
 {q:"What tools and technologies do you use?",a:"I use Figma for product design and HTML, CSS, JavaScript, React and Tailwind CSS for front-end development. I also build websites with WordPress and use Git and GitHub for version control and collaboration."},
 {q:"Do you have back-end development experience?",a:"Yes. On AgriculNet, I designed the database, built APIs and implemented user authentication. I’m comfortable with Node.js and Express.js. My main strengths are product design and front-end development."},
 {q:"Are you open to remote, hybrid or on-site roles?",a:"I’m open to on-site and hybrid roles in Cameroon and remote work across time zones with international teams. I’d consider relocating for the right opportunity."}
] as const;
