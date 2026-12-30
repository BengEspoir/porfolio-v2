import {notFound,redirect} from "next/navigation";
import {currentOwnerStage} from "@/server/owner-auth";
import {isOwnerSection,OwnerWorkspace} from "@/components/owner/OwnerWorkspace";
export const dynamic="force-dynamic";
export default async function OwnerSectionPage({params,searchParams}:{params:Promise<{section:string}>;searchParams:Promise<{request?:string|string[]}>}){
 const state=await currentOwnerStage();
 if(state.stage==="denied")redirect("/owner/login");
 if(state.stage!=="verified")redirect("/owner/security");
 const {section}=await params;
 if(!isOwnerSection(section))notFound();
 if(section==="overview")redirect("/owner");
 const query=await searchParams;
 const targetRequest=(section==="inbox"||section==="reading-rooms")&&typeof query.request==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(query.request)?query.request:undefined;
 return <OwnerWorkspace targetRequest={targetRequest} section={section} otpVerified={state.otpVerified} pauseUntil={state.pauseUntil}/>;
}
