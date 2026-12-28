import {ImageResponse} from "next/og";
export const runtime="nodejs";
export async function GET(_req:Request,{params}:{params:Promise<{size:string}>}){
 const size=Number((await params).size);if(size!==192&&size!==512)return new Response(null,{status:404});
 return new ImageResponse(<div style={{display:"flex",alignItems:"center",justifyContent:"center",background:"#1769FF",color:"#fff",fontSize:size*.58,fontWeight:700,width:"100%",height:"100%"}}>E</div>,{width:size,height:size,headers:{"Cache-Control":"public, max-age=86400"}});
}
