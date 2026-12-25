"use client";
import {useEffect,useRef,useState,type CSSProperties} from "react";
import Image from "next/image";
import {workflow,type WorkflowStage,type WorkflowTool} from "@/content/workflow";
import {SourceIcon} from "./SourceIcon";
import s from "@/components/site/site.module.css";
import w from "./workflow-basket.module.css";
type Stage=WorkflowStage["id"];
const allTools=workflow.flatMap(stage=>stage.tools);
function Logo({tool}:{tool:WorkflowTool}){
 return tool.icon?<Image src={"/brands/"+tool.icon+".svg"} alt="" width={64} height={64} unoptimized loading="eager" data-tool-logo={tool.slug}/>:<span className={w.wordMark} data-tool-name={tool.slug}>{tool.label}</span>;
}
function position(count:number,index:number,columns:number){
 const cols=Math.min(count,columns),rows=Math.ceil(count/cols),row=Math.floor(index/cols),n=Math.min(cols,count-row*cols),i=index-row*cols;
 return {x:((i+.5)/n)*100,y:((row+.5)/rows)*100,rows,cols};
}
/** Use native scrolling; the sticky range ends at the third stage.
 * Touch, keyboard, short viewports and reduced-motion all have direct controls.
 */
export function WorkflowBasket(){
 const [active,setActive]=useState<Stage>("research");
 const track=useRef<HTMLDivElement>(null),panel=useRef<HTMLDivElement>(null);
 const last=useRef<Stage>("research");
 const chosen=workflow.find(stage=>stage.id===active)??workflow[0];
 function select(stage:Stage){last.current=stage;setActive(stage);}
 function activate(stage:Stage){
  select(stage);
  const el=track.current,sticky=panel.current;
  if(!el||!sticky||el.dataset.scrollReady!=="true")return;
  const top=parseFloat(getComputedStyle(sticky).top)||0;
  const travel=Math.max(0,el.offsetHeight-sticky.offsetHeight);
  const i=workflow.findIndex(g=>g.id===stage);
  if(travel>0&&i>=0)window.scrollTo({top:window.scrollY+el.getBoundingClientRect().top-top+(i+.10)*travel/3,behavior:"auto"});
 }
 useEffect(()=>{
  const el=track.current,sticky=panel.current;if(!el||!sticky)return;
  const mq=window.matchMedia("(max-width:700px) and (min-height:560px) and (prefers-reduced-motion:no-preference)");
  let frame=0;
  function update(){
   frame=0;
   const enabled=mq.matches&&document.documentElement.dataset.beMotionPaused!=="true";
   const state=enabled?"true":"false";
   if(el!.dataset.scrollReady!==state)el!.dataset.scrollReady=state;
   if(!enabled)return;
   const top=parseFloat(getComputedStyle(sticky!).top)||0,r=el!.getBoundingClientRect(),travel=el!.offsetHeight-sticky!.offsetHeight;
   if(travel<=0||r.bottom<0||r.top>innerHeight)return;
   const progress=Math.max(0,Math.min(.999999,(top-r.top)/travel));
   const stage=workflow[Math.min(2,Math.floor(progress*3))].id;
   if(stage!==last.current){last.current=stage;setActive(stage);}
  }
  const schedule=()=>{if(!frame)frame=requestAnimationFrame(update);};
  update();
  window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule,{passive:true});window.addEventListener("be-motion-preference",schedule);mq.addEventListener("change",schedule);
  return()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);window.removeEventListener("be-motion-preference",schedule);mq.removeEventListener("change",schedule);delete el.dataset.scrollReady;};
 },[]);
 return <section className={s.section} aria-labelledby="workflow-title" data-component="workflow-basket">
  <div className={s.sectionHeading}><h2 id="workflow-title" data-be-reveal>The workflow I use.</h2></div>
  <p className={w.intro} data-be-reveal>From finding the right problem to shipping the right product.</p>
  <div ref={track} className={w.track} data-scroll-ready="false" data-active={active} data-component="workflow-scroll-track">
   <div ref={panel} className={w.frame} data-component="workflow-pinned-panel">
    <div className={w.controls}>
     <div className={w.deck} aria-hidden="true"><div className={w.deckBack}/><div className={w.deckMiddle}/><div className={w.deckFront}><span className={w.deckNumber}>0{workflow.indexOf(chosen)+1} / 03</span><h3>{chosen.title}</h3><p>{chosen.copy}</p></div></div>
     <div className={w.choices} role="group" aria-label="Workflow stages">{workflow.map((stage,i)=><button key={stage.id} type="button" data-stage={stage.id} aria-pressed={active===stage.id} className={w.choice} onPointerEnter={e=>{if(e.pointerType==="mouse"&&track.current?.dataset.scrollReady!=="true")select(stage.id);}} onFocus={()=>{if(track.current?.dataset.scrollReady!=="true")select(stage.id);}} onClick={()=>activate(stage.id)}><span className={w.choiceIndex}>0{i+1}</span><span>{stage.title}</span><span className={w.choiceArrow}><SourceIcon name="arrow-right"/></span></button>)}</div>
     <div className={w.desktopExplanation}><p>{chosen.copy}</p><span>{chosen.tools.length} tools in this stage</span></div>
    </div>
    <div className={w.visual} data-active={active} data-component="workflow-visual">
     <div className={w.visualMeta}><span aria-hidden="true">TOOLKIT / 0{workflow.indexOf(chosen)+1}</span><span className={w.stageCount} aria-live="polite">{chosen.title} · {chosen.tools.length} tools</span></div>
     <div className={w.stage}>
      <div className={w.floor}/>
      <svg className={w.basketBack} viewBox="0 0 480 244" fill="none" aria-hidden="true"><defs><linearGradient id="be-v2-handle" x1="120" y1="0" x2="385" y2="158" gradientUnits="userSpaceOnUse"><stop stopColor="#BCD6FF"/><stop offset=".45" stopColor="#1769FF"/><stop offset="1" stopColor="#093BA5"/></linearGradient><radialGradient id="be-v2-basket-inside"><stop stopColor="#3869B9"/><stop offset="1" stopColor="#082B78"/></radialGradient></defs><path d="M74 106C82 26 151 15 240 15S398 26 406 106" stroke="url(#be-v2-handle)" strokeWidth="13" strokeLinecap="round"/><path d="M77 106C87 32 155 23 240 23S391 32 403 106" stroke="#D9E8FF" strokeOpacity=".5" strokeWidth="2" strokeLinecap="round"/><ellipse cx="240" cy="111" rx="207" ry="49" fill="#76A6FF"/><ellipse cx="240" cy="111" rx="191" ry="37" fill="url(#be-v2-basket-inside)"/></svg>
      <div className={w.pile} aria-hidden="true">{allTools.slice(0,18).map((tool,i)=><div className={w.pileTile} key={tool.slug} style={{"--pile-x":(18+(i%9)*8)+"%","--pile-y":(68+Math.floor(i/9)*7)+"%","--pile-r":((i%5-2)*14)+"deg"} as CSSProperties}><Logo tool={tool}/></div>)}</div>
      <div className={w.logoField}>
       {workflow.map(stage=><div key={stage.id} className={w.toolGroup} data-group={stage.id} data-active={active===stage.id} data-many={stage.tools.length>12} aria-hidden={active!==stage.id} style={{"--tool-count":stage.tools.length} as CSSProperties}>{stage.tools.map((tool,i)=>{
        const desktop=position(stage.tools.length,i,stage.tools.length>12?8:stage.tools.length>5?3:stage.tools.length);
        const mobile=position(stage.tools.length,i,stage.tools.length>12?6:stage.tools.length>4?3:stage.tools.length);
        return <div className={w.tool} key={tool.slug} data-tool={tool.slug} title={tool.label+(tool.note?" — "+tool.note:"")} style={{"--tool-x":desktop.x+"%","--tool-y":desktop.y+"%","--mobile-x":mobile.x+"%","--mobile-y":mobile.y+"%","--desktop-cols":desktop.cols,"--desktop-rows":desktop.rows,"--mobile-cols":mobile.cols,"--mobile-rows":mobile.rows,"--rest-x":(28+(i%6)*8)+"%","--tool-rotation":((i%3)-1)*4+"deg","--tool-delay":Math.min(i*22,300)+"ms"} as CSSProperties}><div className={w.logoTile}><Logo tool={tool}/></div><span className={w.toolLabel}>{tool.label}</span></div>;
       })}</div>)}
      </div>
      <svg className={w.basketFront} viewBox="0 0 480 244" fill="none" aria-hidden="true"><defs><linearGradient id="be-v2-weave" x1="32" y1="66" x2="443" y2="236" gradientUnits="userSpaceOnUse"><stop stopColor="#A9CEFF"/><stop offset=".2" stopColor="#4C91FF"/><stop offset=".55" stopColor="#1769FF"/><stop offset="1" stopColor="#0B389F"/></linearGradient><linearGradient id="be-v2-rim" x1="30" y1="104" x2="444" y2="152" gradientUnits="userSpaceOnUse"><stop stopColor="#E0EEFF"/><stop offset=".45" stopColor="#94BFFF"/><stop offset="1" stopColor="#2C6DE8"/></linearGradient><clipPath id="be-v2-weave-clip"><path d="M32 110C52 159 66 200 95 222C148 254 332 254 385 222C414 200 428 159 448 110C418 166 62 166 32 110Z"/></clipPath></defs><path d="M32 110C52 159 66 200 95 222C148 254 332 254 385 222C414 200 428 159 448 110C418 166 62 166 32 110Z" fill="url(#be-v2-weave)"/><g clipPath="url(#be-v2-weave-clip)" strokeWidth="5" stroke="#E4EFFF" strokeOpacity=".15">{Array.from({length:13},(_,i)=><path key={"a"+i} d={"M"+(i*38-45)+" 104Q"+(i*36-5)+" 186 "+(i*32+55)+" 250"}/>)}{Array.from({length:13},(_,i)=><path key={"b"+i} d={"M"+(i*38+40)+" 104Q"+(i*33+8)+" 187 "+(i*30-35)+" 250"}/>)}<path d="M15 164Q240 229 465 164M28 192Q240 256 452 192" strokeWidth="2"/></g><path d="M32 110C62 166 418 166 448 110" stroke="url(#be-v2-rim)" strokeWidth="12" strokeLinecap="round"/><path d="M99 222C152 248 328 248 381 222" stroke="#0A338C" strokeOpacity=".38" strokeWidth="3" strokeLinecap="round"/><g transform="translate(240 196)" stroke="#E4F0FF" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><circle r="26" fill="#165BD4" fillOpacity=".65" stroke="none"/><path d="M-7-11H10V-6H-2V-2H7V3H-2V7H10V12H-7Z" fill="white" stroke="none"/><path d="M-15 14Q-27 1-16-13M15 14Q27 1 16-13M-21 7Q-32 2-27-5M21 7Q32 2 27-5M-20-1Q-29-9-22-14M20-1Q29-9 22-14"/></g></svg>
     </div>
     <div className={w.progress} aria-hidden="true">{workflow.map(stage=><i key={stage.id} data-selected={stage.id===active}/>)}</div>
    </div>
   </div>
  </div>
  <details className={w.inventory}><summary>Explore all the tools <span aria-hidden="true">+</span></summary><div className={w.inventoryGrid}>{workflow.map(stage=><div key={stage.id}><h3>{stage.title}</h3><ul aria-label={stage.title+" tools"}>{stage.tools.map(tool=><li key={tool.slug}><span className={w.inventoryIcon}><Logo tool={tool}/></span><span>{tool.label}{tool.note&&<small>{tool.note}</small>}</span></li>)}</ul></div>)}</div></details>
 </section>;
}
