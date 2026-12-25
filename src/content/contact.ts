/** Public contact destinations from the original Figma footer link reactions. */
export const publicContact={whatsapp:"https://wa.me/237683077263",instagram:"https://www.instagram.com/bengespoir/",github:"https://github.com/BengEspoir",linkedin:"https://cm.linkedin.com/in/beng-espoir-%F0%9F%96%8C%EF%B8%8F-a9a279318",behance:"https://www.behance.net/bengespoir"} as const;
export function whatsappMessage(message:string){return publicContact.whatsapp+"?text="+encodeURIComponent(message);}
export const contactOptions=[
 {title:"Hiring for a role?",description:"Tell me about the position, the team and what you need me to take on.",action:"Tell me about the role",href:"/contact?intent=hiring"},
 {title:"Starting a project?",description:"Tell me who it’s for, what they’re trying to do and where you need a hand.",action:"Discuss a project",href:"/project-brief"},
 {title:"Want to collaborate?",description:"Share your idea or send a short question.",action:"Send a message",href:"/contact?intent=message"}
] as const;
