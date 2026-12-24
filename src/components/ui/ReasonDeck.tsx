"use client";
import {useEffect,useRef} from "react";
import {ReasonCard,type ReasonCardProps} from "./ReasonCard";
import s from "./source-components.module.css";
const clamp=(v:number)=>Math.min(1,Math.max(0,v));
const ease=(p:number)=>p*p*(3-2*p);

/** Native-scroll deck: desktop deal, mobile peel, readable short-screen fallback.
 * Grid slots preserve the final Figma geometry while each card moves independently.
 */
export function ReasonDeck({reasons}:{reasons:readonly ReasonCardProps[]}){
 const track=useRef<HTMLDivElement>(null),stage=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const t=track.current,g=stage.current;if(!t||!g)return;
  const slots=Array.from(g.children) as HTMLElement[];
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0,travel=0,interval=0,top=100,mode="grid",height=0;
  const reduced=()=>media.matches||document.documentElement.dataset.beMotionPaused==="true";
  const reset=()=>{for(const slot of slots){const card=slot.firstElementChild as HTMLElement|null;if(!card)continue;for(const key of ["--deal-x","--deal-y","--deal-r","--deal-scale","--deal-opacity","--deal-copy"])card.style.removeProperty(key);slot.style.removeProperty("z-index");}};
  const measure=()=>{
   g.dataset.deckMode="grid";t.dataset.deckMode="grid";t.style.removeProperty("--deck-travel");
   reset();
   const vh=window.innerHeight,mobile=window.innerWidth<=600;
   top=mobile?84:98;const tallest=Math.max(...slots.map(el=>el.offsetHeight),0);
   const natural=g.offsetHeight;
   if(reduced()||slots.length<2){mode="grid";return;}
   if(mobile&&tallest+top+72<=vh){
    mode="peel";interval=Math.min(500,Math.max(tallest+48,vh*.55));travel=interval*(slots.length-1);
   }else if(!mobile&&natural+top+16<=vh){
    mode="deal";interval=Math.min(225,Math.max(120,vh*.215));travel=interval*slots.length;
   }else{mode="flow";travel=0;}
   g.dataset.deckMode=mode;t.dataset.deckMode=mode;
   height=g.offsetHeight;
   t.style.setProperty("--deck-top",top+"px");t.style.setProperty("--deck-travel",travel+"px");
   update();
  };
  const update=()=>{
   if(reduced()||mode==="grid")return;
   const r=t.getBoundingClientRect(),distance=Math.max(0,top-r.top);
   const gb=g.getBoundingClientRect();
   const boxes=slots.map(el=>el.getBoundingClientRect());
   for(let i=0;i<slots.length;i++){
    const slot=slots[i],card=slot.firstElementChild as HTMLElement|null;if(!card)continue;
    const b=boxes[i];let x=0,y=0,rot=0,scale=1,opacity=1,copy=1;
    if(mode==="deal"){
     const p=ease(clamp((distance-i*interval)/Math.max(1,interval*.95))),rest=1-p;
     x=(gb.left+gb.width/2-b.left-b.width/2)*rest;
     y=(gb.top+height/2-b.top-b.height/2+i*7)*rest;
     rot=[-2,2.3,-4.5,5.5][i%4]*rest;scale=1-.035*rest;copy=.25+.75*p;
    }else if(mode==="peel"){
     const p=clamp(distance/interval-i),layer=Math.max(0,i-distance/interval);
     const out=i===slots.length-1?0:ease(clamp((p-.18)/.82));
     y=layer*10-out*(height+42);scale=1-Math.min(3,layer)*.029;opacity=1-ease(clamp((out-.45)/.55));copy=1;
    }else{
     // Short screens: cards unfold from the row centre without pinning or overlap.
     const p=ease(clamp((window.innerHeight*.94-b.top)/(window.innerHeight*.28)));
     const rest=1-p;
     x=window.innerWidth<=600?0:(i%2===0?1:-1)*Math.min(58,b.width*.13)*rest;
     y=20*rest;rot=(i%2===0?-1.5:1.5)*rest;scale=1-.025*rest;copy=.45+.55*p;
    }
    slot.style.zIndex=String(slots.length-i);
    card.style.setProperty("--deal-x",x+"px");card.style.setProperty("--deal-y",y+"px");
    card.style.setProperty("--deal-r",rot+"deg");card.style.setProperty("--deal-scale",String(scale));
    card.style.setProperty("--deal-opacity",String(opacity));card.style.setProperty("--deal-copy",String(copy));
   }
  };
  const onScroll=()=>{if(!frame)frame=requestAnimationFrame(()=>{frame=0;update();});};
  const onResize=()=>measure();
  measure();
  let live=true;document.fonts?.ready.then(()=>{if(live)measure();});
  window.addEventListener("scroll",onScroll,{passive:true});window.addEventListener("resize",onResize,{passive:true});
  media.addEventListener("change",onResize);window.addEventListener("be-motion-preference",onResize);
  return()=>{live=false;cancelAnimationFrame(frame);window.removeEventListener("scroll",onScroll);window.removeEventListener("resize",onResize);media.removeEventListener("change",onResize);window.removeEventListener("be-motion-preference",onResize);reset();g.dataset.deckMode="grid";t.dataset.deckMode="grid";t.style.removeProperty("--deck-travel");};
 },[]);
 return <div ref={track} className={s.deckTrack} data-component="reason-deck">
  <div ref={stage} className={[s.reasonGrid,s.deckStage].join(" ")}>
   {reasons.map(r=><div className={s.deckSlot} key={r.number}><ReasonCard {...r}/></div>)}
  </div>
 </div>;
}
