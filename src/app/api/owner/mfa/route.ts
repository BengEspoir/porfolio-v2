import {NextResponse} from "next/server";
import {cookies} from "next/headers";
import {OWNER_COOKIE,OWNER_SESSION_SECONDS,isSameOriginPost,isAccessToken,isFactorId,ownerAuthEnabled,ownerSessionStage,ownerLoginBudget,ownerAuthCall} from "@/server/owner-auth";
export const runtime="nodejs";
export const dynamic="force-dynamic";
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:{"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow","Referrer-Policy":"no-referrer","X-Content-Type-Options":"nosniff"}});
async function read(req:Request):Promise<Record<string,unknown>|null>{
 if(req.headers.get("content-type")?.split(";")[0].trim().toLowerCase()!=="application/json")return null;
 const reader=req.body?.getReader();if(!reader)return null;
 const decoder=new TextDecoder();let size=0,raw="";
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>1024){await reader.cancel();return null;}raw+=decoder.decode(value,{stream:true});}const value:unknown=JSON.parse(raw+decoder.decode());return value&&typeof value==="object"&&!Array.isArray(value)?value as Record<string,unknown>:null;}catch{return null;}finally{reader.releaseLock();}
}
export async function POST(req:Request){
 if(!isSameOriginPost(req))return reply({ok:false},403);
 if(!ownerAuthEnabled())return reply({ok:false},503);
 const token=(await cookies()).get(OWNER_COOKIE)?.value;
 if(!isAccessToken(token))return reply({ok:false},401);
 const body=await read(req);
 if(!body||!(body.action==="enroll"||body.action==="verify"))return reply({ok:false},400);
 try{
  const state=await ownerSessionStage(token);
  if(state.stage!=="enroll"&&state.stage!=="challenge")return reply({ok:false},403);
  if(body.action==="enroll"&&state.stage!=="enroll")return reply({ok:false},403);
  if(body.action==="verify"&&(!isFactorId(body.factorId)||!state.factorIds.includes(body.factorId)||typeof body.code!=="string"||!/^\d{6}$/.test(body.code)))return reply({ok:false},400);
  if(!await ownerLoginBudget(req,"owner-mfa"))return reply({ok:false},429);
  if(body.action==="enroll"){
   // Explicit new setup action; remove only caller's unverified TOTP factors.
   // Auth also independently enforces factor ownership and assurance for removal.
   for(const id of state.factorIds){
    const remove=await ownerAuthCall(token,"/factors/"+id,"DELETE");
    if(!remove.ok)return reply({ok:false},409);
   }
   if((await ownerSessionStage(token)).stage!=="enroll")return reply({ok:false},403);
   const res=await ownerAuthCall(token,"/factors","POST",{factor_type:"totp",friendly_name:"Beng Espoir owner workspace"});
   if(!res.ok)return reply({ok:false},res.status===429?429:503);
   const data=await res.json() as {id?:unknown;totp?:{qr_code?:unknown;secret?:unknown}};
   const secret=data.totp?.secret,qr=data.totp?.qr_code;
   if(!isFactorId(data.id)||typeof secret!=="string"||!/^[A-Z2-7]{16,128}$/i.test(secret))return reply({ok:false},503);
   // Never insert SVG into HTML; a data URI loaded as an image is inert.
   const image=typeof qr==="string"&&qr.length<=100000&&/^\s*(?:<\?xml[^?]*\?>\s*)?<svg\b/i.test(qr)? "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(qr):null;
   return reply({ok:true,factorId:data.id,secret,qr:image});
  }
  // Create a fresh provider challenge for each code; no application-generated OTP.
  const id=body.factorId as string;
  const challenge=await ownerAuthCall(token,"/factors/"+id+"/challenge","POST",{});
  if(!challenge.ok)return reply({ok:false},challenge.status===429?429:401);
  const result=await challenge.json() as {id?:unknown};
  if(!isFactorId(result.id))return reply({ok:false},503);
  const verify=await ownerAuthCall(token,"/factors/"+id+"/verify","POST",{challenge_id:result.id,code:body.code});
  if(!verify.ok)return reply({ok:false},verify.status===429?429:401);
  const session=await verify.json() as {access_token?:unknown;expires_in?:unknown};
  if(!isAccessToken(session.access_token)||typeof session.expires_in!=="number"||!Number.isFinite(session.expires_in)||session.expires_in<1||(await ownerSessionStage(session.access_token)).stage!=="verified")return reply({ok:false},503);
  const res=reply({ok:true});
  // Replace the password-only cookie. Never return Auth access/refresh tokens.
  res.cookies.set(OWNER_COOKIE,session.access_token,{httpOnly:true,secure:true,sameSite:"strict",path:"/",maxAge:Math.min(OWNER_SESSION_SECONDS,Math.floor(session.expires_in))});
  return res;
 }catch{return reply({ok:false},503);}
}
