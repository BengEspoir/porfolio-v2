import {NextResponse} from "next/server";
import {cookies} from "next/headers";
import {OWNER_COOKIE,isSameOriginPost,ownerSessionAllowed,revokeOwnerSession} from "@/server/owner-auth";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const reply=(ok:boolean,status=200)=>NextResponse.json({ok},{status,headers:{"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow"}});
export async function POST(req:Request){
 if(!isSameOriginPost(req))return reply(false,403);
 const token=(await cookies()).get(OWNER_COOKIE)?.value;
 if(token){
  const revoked=await revokeOwnerSession(token);
  if(!revoked&&await ownerSessionAllowed(token))return reply(false,503);
 }
 const res=reply(true);
 res.cookies.set(OWNER_COOKIE,"",{httpOnly:true,secure:true,sameSite:"strict",path:"/",maxAge:0});
 return res;
}
