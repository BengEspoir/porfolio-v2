import {publishedImage} from "@/server/preview-publications";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(req:Request){
 const p=new URL(req.url).searchParams;
 try{return await publishedImage(p.get("slug")??"",p.get("name")??"")??new Response(null,{status:404,headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow"}});}
 catch{return new Response(null,{status:503,headers:{"Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow"}});}
}
