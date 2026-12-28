import {NextResponse} from "next/server";
import {currentOwnerAllowed,ownerAnalyticsReport} from "@/server/owner-auth";
export const dynamic="force-dynamic";
export const runtime="nodejs";
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow"}});
export async function GET(req:Request){
 if(!await currentOwnerAllowed())return reply({ok:false},401);
 const days=Number(new URL(req.url).searchParams.get("days")??"7");
 if(![7,30,90].includes(days))return reply({ok:false},400);
 try{return reply({ok:true,report:await ownerAnalyticsReport(days)});}catch{return reply({ok:false},503);}
}
