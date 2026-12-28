import {redirect} from "next/navigation";
import {currentOwnerAllowed} from "@/server/owner-auth";
import {OwnerWorkspace} from "@/components/owner/OwnerWorkspace";
export const dynamic="force-dynamic";
export default async function OwnerPage(){
 if(!await currentOwnerAllowed())redirect("/owner/login");
 return <OwnerWorkspace section="overview"/>;
}
