import {redirect} from "next/navigation";
import {currentOwnerStage} from "@/server/owner-auth";
import {OwnerWorkspace} from "@/components/owner/OwnerWorkspace";
export const dynamic="force-dynamic";
export default async function OwnerPage(){
 const state=await currentOwnerStage();
 if(state.stage==="denied")redirect("/owner/login");
 if(state.stage!=="verified")redirect("/owner/security");
 return <OwnerWorkspace section="overview" otpVerified={state.otpVerified} pauseUntil={state.pauseUntil}/>;
}
