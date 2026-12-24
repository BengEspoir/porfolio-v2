/** Public contact destinations from the original Figma footer link reactions. */
export const publicContact={whatsapp:"https://wa.me/237683077263",instagram:"https://www.instagram.com/bengespoir/",github:"https://github.com/BengEspoir"} as const;
export function whatsappMessage(message:string){return publicContact.whatsapp+"?text="+encodeURIComponent(message);}
export const contactOptions=[
 {title:"Hiring for a role?",description:"Tell me about the position, the team and what you need me to take on.",action:"Tell me about the role",href:whatsappMessage("Hi Beng Espoir, I’d like to discuss a job opportunity with you.")},
 {title:"Starting a project?",description:"Tell me who it’s for, what they’re trying to do and where you need a hand.",action:"Discuss a project",href:whatsappMessage("Hi Beng Espoir, I’d like to discuss a project with you.")},
 {title:"Want to collaborate?",description:"Share your idea or send a short question.",action:"Send a message",href:whatsappMessage("Hi Beng Espoir, I’d like to get in touch.")}
] as const;
