"use client";
import {useState,type CSSProperties} from "react";
import Image from "next/image";
import {workflow} from "@/content/workflow";
import {SourceIcon} from "./SourceIcon";
import s from "@/components/site/site.module.css";
import w from "./workflow-basket.module.css";
type Stage=(typeof workflow)[number]["id"];
type Tool=(typeof workflow)[number]["tools"][number];
function Logo({tool}:{tool:Tool}){
 return tool.hasLogo?<Image src={"/brands/"+tool.slug+".svg"} alt="" width={56} height={56} unoptimized/>:<span className={w.logoFallback}>{tool.label.slice(0,3)}</span>;
}
function position(count:number,index:number){
 if(count<=3)return {x:23+index*27,y:index===1?22:33};
 const columns=Math.ceil(count/2),row=index<columns?0:1,n=row?count-columns:columns,i=row?index-columns:index;
 return {x:8+84*(i+.5)/n,y:row?44:19};
}
export function WorkflowBasket(){
 const [active,setActive]=useState<Stage|null>(null);
 const chosen=workflow.find(stage=>stage.id===active);
 return <section className={s.section} aria-labelledby="workflow-title" data-component="workflow-basket">
  <div className={s.sectionHeading}><h2 id="workflow-title" data-be-reveal>The workflow I use.</h2></div>
  <div className={w.frame}>
   <div className={w.controls}>
    <p className={w.kicker}>FROM DISCOVERY TO DEPLOYMENT</p>
    <p className={w.lead}>Different tools for different decisions. Explore what comes out of my toolkit at each stage.</p>
    <div className={w.choices} role="group" aria-label="Workflow stages">{workflow.map((stage,i)=><button key={stage.id} type="button" data-stage={stage.id} aria-pressed={active===stage.id} className={w.choice} onPointerEnter={e=>{if(e.pointerType==="mouse")setActive(stage.id);}} onFocus={()=>setActive(stage.id)} onClick={()=>setActive(stage.id)}><span className={w.choiceIndex}>0{i+1}</span><span>{stage.title}</span><span className={w.choiceArrow}><SourceIcon name="arrow-right"/></span></button>)}</div>
    <div className={w.explanation} aria-live="polite">{chosen?<><p>{chosen.copy}</p><ul aria-label={chosen.title+" tools"}>{chosen.tools.map(tool=><li key={tool.slug}>{tool.label}</li>)}</ul></>:<p>Hover, focus or tap a stage to explore the tools I use.</p>}</div>
   </div>
   <div className={w.visual} data-active={active??"idle"} aria-hidden="true">
    <span className={w.visualLabel}>{chosen?chosen.title.toUpperCase():"MY TOOLKIT"}</span>
    <div className={w.stage}>
     <div className={w.floor}/>
     <svg className={w.basketBack} viewBox="0 0 480 235" fill="none"><defs><linearGradient id="be-basket-inside" x1="240" y1="0" x2="240" y2="235" gradientUnits="userSpaceOnUse"><stop stopColor="#0B286C"/><stop offset="1" stopColor="#1769FF"/></linearGradient></defs><path d="M87 77C88 23 132 12 240 12C348 12 392 23 393 77" stroke="#0D48BC" strokeWidth="14" strokeLinecap="round"/><ellipse cx="240" cy="83" rx="211" ry="58" fill="url(#be-basket-inside)"/><ellipse cx="240" cy="83" rx="198" ry="48" fill="#102B69" stroke="#91B9FF" strokeWidth="2"/></svg>
     <div className={w.pile}>{workflow.flatMap<Tool>(stage=>stage.tools).map((tool,i)=><div className={w.pileTile} key={tool.slug} style={{"--pile-x":(20+(i%7)*10)+"%","--pile-y":(62+Math.floor(i/7)*6)+"%","--pile-r":((i%5-2)*12)+"deg"} as CSSProperties}><Logo tool={tool}/></div>)}</div>
     {workflow.map(stage=><div key={stage.id} className={w.toolGroup} data-group={stage.id} data-active={active===stage.id}>{stage.tools.map((tool,i)=>{
      const p=position(stage.tools.length,i);
      return <div key={tool.slug} className={w.tool} style={{"--tool-x":p.x+"%","--tool-y":p.y+"%","--rest-x":(26+(i%6)*9)+"%","--tool-rotation":((i%3)-1)*6+"deg","--tool-delay":(i*34)+"ms"} as CSSProperties}><div className={w.logoTile}><Logo tool={tool}/></div><span className={w.toolLabel}>{tool.label}</span></div>;
     })}</div>)}
     <svg className={w.basketFront} viewBox="0 0 480 235" fill="none"><defs><linearGradient id="be-basket-face" x1="48" y1="28" x2="408" y2="235" gradientUnits="userSpaceOnUse"><stop stopColor="#A9CEFF"/><stop offset=".2" stopColor="#4C91FF"/><stop offset=".6" stopColor="#1769FF"/><stop offset="1" stopColor="#0B389F"/></linearGradient><linearGradient id="be-basket-rim" x1="38" y1="54" x2="436" y2="115" gradientUnits="userSpaceOnUse"><stop stopColor="#DCEBFF"/><stop offset=".4" stopColor="#8EB9FF"/><stop offset="1" stopColor="#2B6BE9"/></linearGradient><clipPath id="be-basket-clip"><path d="M30 80C39 132 56 172 81 202C117 242 363 242 399 202C424 172 441 132 450 80C408 144 72 144 30 80Z"/></clipPath></defs><path d="M30 80C39 132 56 172 81 202C117 242 363 242 399 202C424 172 441 132 450 80C408 144 72 144 30 80Z" fill="url(#be-basket-face)"/><g clipPath="url(#be-basket-clip)" stroke="#E0EDFF" strokeOpacity=".18" strokeWidth="2">{Array.from({length:12},(_,i)=><path key={i} d={"M"+(30+i*38)+" 98Q"+(70+i*31)+" 180 "+(106+i*24)+" 235"}/>)}<path d="M21 148Q240 223 459 148M28 183Q240 258 452 183"/></g><path d="M29 80C42 147 438 147 451 80" stroke="url(#be-basket-rim)" strokeWidth="13" strokeLinecap="round"/><path d="M95 207C154 226 326 226 385 207" stroke="#082D88" strokeOpacity=".24" strokeWidth="3" strokeLinecap="round"/><rect x="204" y="151" width="72" height="48" rx="23" fill="white" fillOpacity=".15"/><path d="M228 163H252V169H234V174H248V180H234V185H252V191H228V163Z" fill="white"/></svg>
    </div>
   </div>
  </div>
 </section>;
}
