import {notFound,redirect} from "next/navigation";
import {currentOwnerAllowed} from "@/server/owner-auth";
import {isOwnerSection,OwnerWorkspace} from "@/components/owner/OwnerWorkspace";
export const dynamic="force-dynamic";
export default async function OwnerSectionPage({params}:{params:Promise<{section:string}>}){
 if(!await currentOwnerAllowed())redirect("/owner/login");
 const {section}=await params;
 if(!isOwnerSection(section))notFound();
 if(section==="overview")redirect("/owner");
 return <OwnerWorkspace section={section}/>;
}
