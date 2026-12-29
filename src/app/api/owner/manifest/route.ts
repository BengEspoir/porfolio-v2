import {currentOwnerAllowed} from "@/server/owner-auth";
import {workspaceEnvironment} from "@/server/workspace-environment";
export const dynamic="force-dynamic";
export async function GET(){
 const headers={"Content-Type":"application/manifest+json","Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow"};
 if(!await currentOwnerAllowed())return new Response(null,{status:401,headers});
 return new Response(JSON.stringify({id:"/owner",name:workspaceEnvironment()==="production"?"Beng Espoir — Owner Workspace":"Beng Espoir — Preview Workspace",short_name:workspaceEnvironment()==="production"?"BE Workspace":"BE Preview",start_url:"/owner",scope:"/owner",display:"standalone",theme_color:"#1769FF",background_color:"#F7F8F5",icons:[{src:"/owner/app-icon/192",sizes:"192x192",type:"image/png",purpose:"any"},{src:"/owner/app-icon/512",sizes:"512x512",type:"image/png",purpose:"any maskable"}]}),{headers});
}
