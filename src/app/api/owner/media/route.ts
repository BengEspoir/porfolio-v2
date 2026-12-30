import {randomUUID} from "node:crypto";
import {NextResponse} from "next/server";
import {currentOwnerAllowed,isSameOriginPost,ownerMediaRequest,ownerProjectRpc} from "@/server/owner-auth";
import {uploadedName,validSlug} from "@/content/project-drafts";
import {workspaceEnvironment,workspaceMediaBucket} from "@/server/workspace-environment";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export const maxDuration=40;
const MAX=3*1024*1024;
const environment=()=>workspaceEnvironment()??"preview";
const bucket=()=>workspaceMediaBucket(environment());
const safeHeaders={"Cache-Control":"private, no-store, max-age=0","X-Robots-Tag":"noindex, nofollow","X-Content-Type-Options":"nosniff"};
const reply=(body:object,status=200)=>NextResponse.json(body,{status,headers:safeHeaders});
const typeFor=(name:string)=>name.endsWith(".png")?"image/png":name.endsWith(".jpg")?"image/jpeg":"image/webp";
async function list(slug:string){
 const res=await ownerMediaRequest("/object/list/"+bucket(),{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({prefix:environment()+"/"+slug,limit:101,offset:0,sortBy:{column:"created_at",order:"desc"}})});
 if(!res.ok)throw new Error("Media list unavailable");
 const data:unknown=await res.json();
 if(!Array.isArray(data))throw new Error("Invalid media response");
 return data.filter(x=>x&&uploadedName(x.name)).map(x=>({name:String(x.name)}));
}
async function body(req:Request){
 if(!req.body)return null;
 const reader=req.body.getReader();let size=0;const chunks:Uint8Array[]=[];
 try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.byteLength;if(size>MAX){await reader.cancel();return null;}chunks.push(value);}return Buffer.concat(chunks,size);}finally{reader.releaseLock();}
}
function imageType(b:Buffer){
 if(b.length<24)return null;
 if(b.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10]))&&b.toString("ascii",12,16)==="IHDR"){
  const w=b.readUInt32BE(16),h=b.readUInt32BE(20);return w>0&&h>0&&w<=16000&&h<=16000&&w*h<=64000000?{ext:"png",type:"image/png"}:null;
 }
 if(b[0]===255&&b[1]===216&&b[2]===255&&b[b.length-2]===255&&b[b.length-1]===217){
  let i=2;while(i+4<=b.length){if(b[i++]!==255)return null;while(b[i]===255)i++;const marker=b[i++];if(marker===0xd9||marker===0xda)break;if(i+2>b.length)break;const n=b.readUInt16BE(i);if(n<2||i+n>b.length)break;
   if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)&&n>=8){const h=b.readUInt16BE(i+3),w=b.readUInt16BE(i+5);return w>0&&h>0&&w<=16000&&h<=16000&&w*h<=64000000?{ext:"jpg",type:"image/jpeg"}:null;}i+=n;
  }return null;
 }
 if(b.toString("ascii",0,4)==="RIFF"&&b.toString("ascii",8,12)==="WEBP"&&b.readUInt32LE(4)+8===b.length){
  const kind=b.toString("ascii",12,16);let w=0,h=0;
  if(kind==="VP8X"&&b.length>=30){if(b[20]&2)return null;w=1+b.readUIntLE(24,3);h=1+b.readUIntLE(27,3);}
  if(kind==="VP8L"&&b.length>=25&&b[20]===47){const n=b.readUInt32LE(21);w=(n&0x3fff)+1;h=((n>>>14)&0x3fff)+1;}
  if(kind==="VP8 "&&b.length>=30&&b[23]===157&&b[24]===1&&b[25]===42){w=b.readUInt16LE(26)&0x3fff;h=b.readUInt16LE(28)&0x3fff;}
  return w>0&&h>0&&w<=16000&&h<=16000&&w*h<=64000000?{ext:"webp",type:"image/webp"}:null;
 }
 return null;
}
export async function GET(req:Request){
 if(!await currentOwnerAllowed())return reply({ok:false},401);
 const url=new URL(req.url),slug=url.searchParams.get("slug"),name=url.searchParams.get("name");
 if(!validSlug(slug))return reply({ok:false},400);
 try{
  if(name===null)return reply({ok:true,files:await list(slug)});
  if(!uploadedName(name))return reply({ok:false},400);
  const r=await ownerMediaRequest("/object/authenticated/"+bucket()+"/"+environment()+"/"+slug+"/"+name);
  if(!r.ok||!r.body)return reply({ok:false},404);
  return new Response(r.body,{headers:{...safeHeaders,"Content-Type":typeFor(name),"Content-Security-Policy":"default-src 'none'; sandbox","Content-Disposition":"inline"}});
 }catch{return reply({ok:false},503);}
}
export async function POST(req:Request){
 if(!isSameOriginPost(req))return reply({ok:false},403);
 if(!await currentOwnerAllowed())return reply({ok:false},401);
 const slug=new URL(req.url).searchParams.get("slug");
 if(!validSlug(slug))return reply({ok:false},400);
 if(Number(req.headers.get("content-length")||0)>MAX)return reply({ok:false},413);
 try{
  const drafts=await ownerProjectRpc("drafts",{});
  if(!Array.isArray(drafts)||!drafts.some(d=>d.slug===slug&&!d.archived))return reply({ok:false,error:"Save an active project draft before uploading."},409);
  if((await list(slug)).length>=80)return reply({ok:false,error:"Project media limit reached."},429);
  const bytes=await body(req);if(!bytes)return reply({ok:false},413);
  const image=imageType(bytes);
  if(!image||req.headers.get("content-type")!==image.type)return reply({ok:false,error:"Use a valid PNG, JPEG or static WebP image, up to 3 MB."},415);
  const name=randomUUID()+"."+image.ext;
  const r=await ownerMediaRequest("/object/"+bucket()+"/"+environment()+"/"+slug+"/"+name,{method:"POST",headers:{"Content-Type":image.type,"x-upsert":"false","Cache-Control":"0"},body:new Uint8Array(bytes)});
  return r.ok?reply({ok:true,name}):reply({ok:false,error:"Storage did not accept the upload."},502);
 }catch{return reply({ok:false},503);}
}
