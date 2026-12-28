// Web Push with NO payload. RFC 8292 VAPID (ES256), Node crypto signing.
import {generateKeyPairSync,createPrivateKey,createHash,sign,type JsonWebKey} from "node:crypto";
import {readStoreConfig} from "./submission-store";
type Key={publicKey:string;privateJwk:JsonWebKey};
const origins=new Set(["https://fcm.googleapis.com","https://updates.push.services.mozilla.com","https://web.push.apple.com"]);
export function pushEndpoint(v:unknown):v is string{
 if(typeof v!=="string"||v.length>2048||!/^[\x21-\x7e]+$/.test(v))return false;
 try{const u=new URL(v);return origins.has(u.origin)&&!u.username&&!u.password&&!u.port&&!u.search&&!u.hash&&u.pathname.length>1&&u.href===v;}catch{return false;}
}
export const endpointDigest=(v:string)=>createHash("sha256").update(v).digest("hex");
function config(){if(process.env.VERCEL_ENV!=="preview")return null;const c=readStoreConfig(process.env);return c?.url==="https://xayoyhsvnqozorelxzia.supabase.co"?c:null;}
async function rpc(name:"key"|"claim"|"forget",args:object){
 const c=config();if(!c)throw new Error("Preview push unavailable");
 const r=await fetch(c.url+"/rest/v1/rpc/portfolio_owner_push_"+name,{method:"POST",headers:{apikey:c.key,"Content-Type":"application/json"},body:JSON.stringify(args),cache:"no-store",redirect:"error",signal:AbortSignal.timeout(8000)});
 if(!r.ok)throw new Error("Push storage unavailable");return r.json() as Promise<unknown>;
}
async function getKey(create:boolean):Promise<Key|null>{
 let candidate:JsonWebKey|null=null,publicKey:string|null=null;
 if(create){candidate=generateKeyPairSync("ec",{namedCurve:"prime256v1"}).privateKey.export({format:"jwk"});publicKey=Buffer.concat([Buffer.from([4]),Buffer.from(candidate.x!,"base64url"),Buffer.from(candidate.y!,"base64url")]).toString("base64url");}
 const r=await rpc("key",{p_public:publicKey,p_private:candidate}) as Key|null;
 if(!r||typeof r.publicKey!=="string"||!/^[A-Za-z0-9_-]{87}$/.test(r.publicKey)||!r.privateJwk?.d)return null;return r;
}
export async function pushPublicKey(){return (await getKey(true))?.publicKey??null;}
const b64=(s:object)=>Buffer.from(JSON.stringify(s)).toString("base64url");
export async function sendOwnerPush(endpoint:string,key?:Key):Promise<number>{
 if(!pushEndpoint(endpoint))return 400;
 const k=key??await getKey(false);if(!k)return 503;
 const header=b64({typ:"JWT",alg:"ES256"}),payload=b64({aud:new URL(endpoint).origin,exp:Math.floor(Date.now()/1000)+12*3600,sub:"https://bengespoir.vercel.app"}),data=header+"."+payload;
 const signature=sign("sha256",Buffer.from(data),{key:createPrivateKey({key:k.privateJwk,format:"jwk"}),dsaEncoding:"ieee-p1363"}).toString("base64url");
 // Empty body avoids custom payload encryption and personal data on lock screens.
 try{const response=await fetch(endpoint,{method:"POST",headers:{Authorization:"vapid t="+data+"."+signature+", k="+k.publicKey,TTL:"3600",Urgency:"normal","Content-Length":"0"},cache:"no-store",redirect:"error",signal:AbortSignal.timeout(7000)});return response.status;}catch{return 503;}
}
export async function forgetPushDevice(id:string){await rpc("forget",{p_id:id});}
export async function notifyOwnerSubmission(requestId:string){
 if(!config())return;
 try{
 const targets=await rpc("claim",{p_request:requestId});if(!Array.isArray(targets)||!targets.length)return;
 const key=await getKey(false);if(!key)return;
 await Promise.allSettled(targets.slice(0,5).map(async x=>{if(!x||typeof x.id!=="string"||!pushEndpoint(x.endpoint))return;const status=await sendOwnerPush(x.endpoint,key);if(status===404||status===410)await forgetPushDevice(x.id);}));
 }catch{console.warn("owner_push_delivery_unconfirmed");}
}
