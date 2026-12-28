import {testimonials} from "./home";
export const testimonialPortraits=["mentor-1","mentor-2","mentor-3","mentor-4"] as const;
export type TestimonialDocument={name:string;role:string;quote:string;portrait:string;paraphrased:boolean;rating:number|null;order:number;permissionConfirmed:boolean};
export type TestimonialEntry={slug:string;document:TestimonialDocument;managed?:boolean};
export type TestimonialDraft=TestimonialEntry&{revision:number;archived:boolean};
export type TestimonialPublication={slug:string;document:TestimonialDocument|null;hidden:boolean;publicationId:string;draftRevision:number|null};
export type DisplayTestimonial=Omit<TestimonialDocument,"permissionConfirmed"|"order">&{id:string;managed?:boolean};
export const originalTestimonials:TestimonialEntry[]=testimonials.map((t,i)=>({slug:t.portrait,document:{name:t.name,role:t.role,quote:t.quote,portrait:t.portrait,paraphrased:!!t.paraphrased,rating:t.rating??5,order:i+1,permissionConfirmed:false}}));
export const displayTestimonial=(e:TestimonialEntry):DisplayTestimonial=>({id:e.slug,name:e.document.name,role:e.document.role,quote:e.document.quote,portrait:e.document.portrait,paraphrased:e.document.paraphrased,rating:e.document.rating,managed:e.managed});
export const originalDisplayTestimonials=originalTestimonials.map(displayTestimonial);
export const blankTestimonial=():TestimonialDocument=>({name:"",role:"",quote:"",portrait:"",paraphrased:false,rating:null,order:100,permissionConfirmed:false});
export const testimonialSlug=(v:unknown):v is string=>typeof v==="string"&&v.length<=80&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(v);
export const publicationId=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
const text=(v:unknown,max:number,required=false):v is string=>typeof v==="string"&&v.length<=max&&(!required||!!v.trim())&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/.test(v);
export function validTestimonial(v:unknown):v is TestimonialDocument{
 if(!v||typeof v!=="object"||Array.isArray(v))return false;const x=v as TestimonialDocument;
 return text(x.name,120,true)&&text(x.role,180)&&text(x.quote,1800)&&(x.portrait===""||testimonialPortraits.some(p=>p===x.portrait))&&typeof x.paraphrased==="boolean"&&(x.rating===null||Number.isInteger(x.rating)&&x.rating>=1&&x.rating<=5)&&Number.isInteger(x.order)&&x.order>=0&&x.order<=1000&&typeof x.permissionConfirmed==="boolean";
}
export const portraitMatches=(slug:string,d:TestimonialDocument)=>d.portrait===""||d.portrait===slug;
export function publishableTestimonial(v:unknown):v is TestimonialDocument{return validTestimonial(v)&&!!v.role.trim()&&!!v.quote.trim()&&v.permissionConfirmed;}
export function validTestimonialPublication(v:unknown):v is TestimonialPublication{
 if(!v||typeof v!=="object")return false;const p=v as TestimonialPublication;
 return testimonialSlug(p.slug)&&publicationId(p.publicationId)&&typeof p.hidden==="boolean"&&(p.hidden?p.document===null:publishableTestimonial(p.document)&&portraitMatches(p.slug,p.document))&&(p.draftRevision===null||(Number.isInteger(p.draftRevision)&&p.draftRevision>0));
}
export function testimonialInitials(name:string){return name.trim().replace(/^(Engr\.|Dr\.|Mr\.|Mrs\.|Ms\.)\s+/i,"").split(/\s+/).filter(Boolean).slice(0,2).map(x=>Array.from(x)[0]?.toUpperCase()).join("")||"BE";}
