import {NextResponse} from "next/server";
import {OWNER_COOKIE,isSameOriginPost,ownerAuthEnabled,ownerLoginBudget,readLoginBody,signInOwner} from "@/server/owner-auth";

export const runtime="nodejs";
export const dynamic="force-dynamic";
const response=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow"}});
export async function POST(req:Request){
 if(!isSameOriginPost(req))return response({ok:false},403);
 if(!ownerAuthEnabled())return response({ok:false},503);
 const input=await readLoginBody(req);if(!input)return response({ok:false},400);
 try{
  if(!await ownerLoginBudget(req))return response({ok:false},429);
  const session=await signInOwner(input.email,input.password);
  if(!session)return response({ok:false},401);
  const result=response({ok:true});
  result.cookies.set(OWNER_COOKIE,session.token,{httpOnly:true,secure:true,sameSite:"strict",path:"/",maxAge:session.maxAge});
  return result;
 }catch{return response({ok:false},503);}
}
