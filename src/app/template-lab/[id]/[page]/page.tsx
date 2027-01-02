import {notFound} from "next/navigation";
import {templateLab,pages,type TemplatePage} from "@/content/template-lab";
import {TemplateLab} from "@/components/templates/TemplateLab";
export const dynamic="force-dynamic";
export const metadata={title:"Template review",robots:{index:false,follow:false}};
export default async function Page({params}:{params:Promise<{id:string;page:string}>}){
 if(process.env.VERCEL_ENV==="production")notFound();
 const {id,page}=await params;const template=templateLab.find(t=>t.id===id);
 if(!template||!pages.includes(page as TemplatePage))notFound();
 return <TemplateLab key={id+page} template={template} active={page as TemplatePage}/>;
}