import {notFound,redirect} from "next/navigation";
import {currentOwnerStage} from "@/server/owner-auth";
import {isOwnerSection,OwnerWorkspace} from "@/components/owner/OwnerWorkspace";
export const dynamic="force-dynamic";
export default async function OwnerSectionPage({params}:{params:Promise<{section:string}>}){
 const state=await currentOwnerStage();
 if(state.stage==="denied")redirect("/owner/login");
 if(state.stage!=="verified")redirect("/owner/security");
 const {section}=await params;
 if(!isOwnerSection(section))notFound();
 if(section==="overview")redirect("/owner");
 return <OwnerWorkspace section={section} otpVerified={state.otpVerified} pauseUntil={state.pauseUntil}/>;
}
