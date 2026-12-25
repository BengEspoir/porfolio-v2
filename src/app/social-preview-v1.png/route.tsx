import {ImageResponse} from "next/og";

export const dynamic = "force-static";

// Server-rendered social preview: no remote image, font, or API dependency.
// The E mark is the exact geometry used in the portfolio favicon.
export function GET(){
 return new ImageResponse(
  <div style={{width:"100%",height:"100%",display:"flex",position:"relative",overflow:"hidden",background:"#171717",color:"#F7F8F5",fontFamily:"sans-serif"}}>
   <div style={{display:"flex",position:"absolute",width:700,height:700,borderRadius:350,right:-270,top:-305,background:"#1769FF"}}/>
   <div style={{display:"flex",position:"absolute",width:495,height:495,borderRadius:248,right:-188,bottom:-265,background:"#105DEA"}}/>
   <div style={{display:"flex",position:"absolute",width:400,height:400,borderRadius:200,left:-284,bottom:-310,background:"#1769FF"}}/>
   <div style={{display:"flex",position:"absolute",right:80,top:182,width:265,height:265,borderRadius:133,background:"#1769FF",alignItems:"center",justifyContent:"center"}}>
    <svg width="220" height="220" viewBox="0 0 64 64"><path fill="#F7F8F5" d="M20 14h26v7H27.5v7.5h16v7h-16V43H46v7H20z"/></svg>
   </div>
   <div style={{display:"flex",position:"absolute",left:72,top:74,flexDirection:"column",width:760}}>
    <div style={{display:"flex",fontSize:22,letterSpacing:5,color:"#A8BFFF",fontWeight:700}}>PERSONAL PORTFOLIO</div>
    <div style={{display:"flex",fontSize:88,fontWeight:700,letterSpacing:-4,marginTop:38,lineHeight:1.05}}>Beng Espoir</div>
    <div style={{display:"flex",flexDirection:"column",fontSize:37,fontWeight:500,marginTop:22,lineHeight:1.3}}>
     <span>Product Designer</span><span>Software Engineer</span>
    </div>
    <div style={{display:"flex",width:88,height:6,background:"#1769FF",borderRadius:3,marginTop:32}}/>
    <div style={{display:"flex",fontSize:24,color:"#CAD4E8",marginTop:24}}>Design thinking. Engineering execution.</div>
   </div>
   <div style={{display:"flex",position:"absolute",left:72,bottom:48,alignItems:"center",fontSize:22,color:"#F7F8F5"}}>
    bengespoir.vercel.app
   </div>
  </div>,{width:1200,height:630,headers:{"Cache-Control":"public, max-age=86400"}}
 );
}
