/** Server-only outbound email boundary. Never import in client components.
 * Both callers supply server-selected recipients. No visitor can set the envelope recipient.
 */
import {createHash} from "node:crypto";
import nodemailer from "nodemailer";
import type {DeliveryOutcome,SubmissionEnvironment} from "./submission-store";

type EmailEnv=Record<string,string|undefined>;
export type EmailConfig={provider:"resend";key:string;sender:string}|{provider:"gmail";user:string;appPassword:string};
type Message={to:string;subject:string;text:string;html?:string;replyTo?:string;idempotencyKey:string};
const emailPattern=/^[^\s@<>(),;:"\\\[\]]+@[^\s@<>(),;:"\\\[\]]+\.[^\s@<>(),;:"\\\[\]]+$/;
function address(value:unknown):value is string{
 return typeof value==="string"&&value.length<=254&&emailPattern.test(value)&&!/[\x00-\x1f\x7f]/.test(value);
}
export function emailConfiguration(environment:SubmissionEnvironment,env:EmailEnv=process.env):EmailConfig|null{
 const provider=env.PORTFOLIO_EMAIL_PROVIDER??"resend";
 if(provider==="gmail"){
  const user=env.PORTFOLIO_GMAIL_USER?.trim(),appPassword=env.PORTFOLIO_GMAIL_APP_PASSWORD?.replace(/ /g,"");
  if(!address(user)||!/@gmail\.com$/i.test(user)||!appPassword||! /^[a-z0-9]{16}$/i.test(appPassword))return null;
  return {provider,user,appPassword};
 }
 if(provider!=="resend")return null;
 const key=environment==="preview"?(env.RESEND_KEY_PREVIEW||env.RESEND_API_KEY):env.RESEND_API_KEY;
 const from=env.PORTFOLIO_RESEND_FROM;
 if(!key)return null;
 if(environment==="production"&&(!address(from)||/@(?:gmail\.com|googlemail\.com|(?:[^@.]+\.)*resend\.dev)$/i.test(from)))return null;
 const sender=address(from)?from:"onboarding@resend.dev";
 return {provider,key,sender};
}
export async function deliverPortfolioEmail(config:EmailConfig,message:Message,request:typeof fetch=fetch):Promise<DeliveryOutcome>{
 if(!address(message.to)||(message.replyTo!==undefined&&!address(message.replyTo))||
    !message.subject||message.subject.length>200||/[\x00-\x1f\x7f]/.test(message.subject))return {ok:false,failure:"rejected"};
 const name="Beng Espoir Portfolio";
 if(config.provider==="resend"){
  try{
   const response=await request("https://api.resend.com/emails",{method:"POST",
    headers:{Authorization:"Bearer "+config.key,"Content-Type":"application/json","Idempotency-Key":message.idempotencyKey},
    body:JSON.stringify({from:name+" <"+config.sender+">",to:[message.to],reply_to:message.replyTo,subject:message.subject,text:message.text,html:message.html}),
    cache:"no-store",redirect:"error",signal:AbortSignal.timeout(12000)});
   if(!response.ok){
    console.warn("portfolio_email_resend_http_"+response.status);
    return {ok:false,failure:response.status===429?"rate_limited":response.status===409||response.status>=500?"unconfirmed":"rejected"};
   }
   const result:unknown=await response.json();
   if(!result||typeof result!=="object"||!("id" in result)||typeof result.id!=="string"||!result.id||result.id.length>200)return {ok:false,failure:"unconfirmed"};
   return {ok:true,providerId:result.id};
  }catch{console.warn("portfolio_email_resend_unconfirmed");return {ok:false,failure:"unconfirmed"};}
 }
 // Direct authenticated Gmail SMTP. TLS is required; never log messages or SMTP credentials.
 // SMTP has no provider idempotency guarantee. The durable submission lease and stable
 // Message-ID reduce accidental duplicates, but ambiguous delivery may still produce a duplicate.
 const messageId="<"+createHash("sha256").update(message.idempotencyKey).digest("hex")+"@gmail.com>";
 const transport=nodemailer.createTransport({
  host:"smtp.gmail.com",port:465,secure:true,auth:{user:config.user,pass:config.appPassword},
  connectionTimeout:6000,greetingTimeout:6000,socketTimeout:10000,
  tls:{minVersion:"TLSv1.2",rejectUnauthorized:true},disableFileAccess:true,disableUrlAccess:true,
  logger:false,debug:false
 });
 try{
  const receipt=await transport.sendMail({
   from:{name,address:config.user},to:{name:"",address:message.to},
   envelope:{from:config.user,to:[message.to]},replyTo:message.replyTo?{name:"",address:message.replyTo}:undefined,
   subject:message.subject,text:message.text,html:message.html,messageId
  });
  if(receipt.accepted.length!==1||receipt.rejected.length!==0)return {ok:false,failure:"unconfirmed"};
  return {ok:true,providerId:messageId};
 }catch(error:unknown){
  const status=error&&typeof error==="object"&&"responseCode" in error&&typeof error.responseCode==="number"?error.responseCode:0;
  console.warn("portfolio_email_gmail_"+(status>=400&&status<=599?String(status):"unconfirmed"));
  return {ok:false,failure:status>=500&&status<600?"rejected":status>=400&&status<500?"rate_limited":"unconfirmed"};
 }finally{transport.close();}
}
