"use client";
import {useLayoutEffect,useRef} from "react";
import {ReasonCard,type ReasonCardProps} from "./ReasonCard";
import s from "./source-components.module.css";
const clamp=(v:number)=>Math.max(0,Math.min(1,v));
const ease=(v:number)=>{const p=clamp(v);return p*p*(3-2*p);};

type SlotGeometry={x:number;y:number;width:number;height:number};

/** Real page scroll drives the combined deck, independently of entrance observers.
 * The untransformed slots retain the Figma grid's final geometry. A separate
 * scale layer fits the whole deck to ordinary laptop screens while it is pinned.
 */
export function ReasonDeck({reasons}:{reasons:readonly ReasonCardProps[]}){
 const track=useRef<HTMLDivElement>(null),grid=useRef<HTMLDivElement>(null);
 useLayoutEffect(()=>{
  const t=track.current,g=grid.current;if(!t||!g)return;
  const slots=Array.from(g.children) as HTMLElement[];
  const cards=slots.map(slot=>slot.firstElementChild as HTMLElement);
  const media=window.matchMedia("(prefers-reduced-motion: reduce)");
  let mode:"grid"|"deal"|"peel"|"flow"="grid",frame=0,interval=0,travel=0,restoreDistance=0,top=104,fit=1,height=0,width=0;
  let geometry:SlotGeometry[]=[];
  const reduced=()=>media.matches||document.documentElement.dataset.beMotionPaused==="true";
  function reset(){
   t!.dataset.deckMode="grid";g!.dataset.deckMode="grid";
   t!.style.removeProperty("--deck-travel");g!.style.removeProperty("--stage-fit");
   t!.removeAttribute("data-deck-step");t!.removeAttribute("data-deck-fit");
   for(let i=0;i<cards.length;i++){
    for(const key of ["--deal-x","--deal-y","--deal-r","--deal-scale","--deal-opacity","--deal-copy"])cards[i].style.removeProperty(key);
    slots[i].style.removeProperty("z-index");
   }
  }
  function update(){
   if(mode==="grid"||reduced())return;
   const distance=Math.max(0,Math.min(travel,t!.getBoundingClientRect().top<top?top-t!.getBoundingClientRect().top:0));
   const total=interval*(mode==="peel"?cards.length-1:cards.length);
   const restore=mode==="deal"?ease((distance-total)/Math.max(1,restoreDistance)):0;
   const stageFit=mode==="deal"?fit+(1-fit)*restore:mode==="peel"?fit:1;
   g!.style.setProperty("--stage-fit",String(stageFit));
   t!.dataset.deckFit=stageFit.toFixed(3);
   t!.dataset.deckStep=String(mode==="deal"?Math.min(cards.length,Math.floor(distance/interval)):mode==="peel"?Math.min(cards.length-1,Math.floor(distance/interval)):0);
   const flowRects=mode==="flow"?slots.map(slot=>slot.getBoundingClientRect()):[];
   const stackCenterY=Math.min(height/2,(geometry[0]?.height??height)/2+26);
   for(let i=0;i<cards.length;i++){
    const b=geometry[i],card=cards[i];let x=0,y=0,rotate=0,scale=1,opacity=1,copy=1;
    if(mode==="deal"){
     const p=ease((distance-i*interval)/(interval*.95)),rest=1-p;
     x=(width/2-b.x-b.width/2)*rest;
     y=(stackCenterY-b.y-b.height/2+i*7)*rest;
     rotate=[-2,2.3,-4.5,5.5][i%4]*rest;
     scale=1-.035*rest;copy=i===0?1:.4+.6*p;
    }else if(mode==="peel"){
     const progress=distance/interval;
     const layer=Math.max(0,i-progress);
     const out=i===cards.length-1?0:ease((progress-i-.18)/.82);
     y=layer*10-out*(height+48);scale=1-Math.min(3,layer)*.029;
     opacity=1-ease((out-.54)/.46);
    }else{
     const p=ease((window.innerHeight*.95-flowRects[i].top)/(window.innerHeight*.28)),rest=1-p;
     x=window.innerWidth<=600?0:(i%2===0?1:-1)*Math.min(48,b.width*.1)*rest;
     y=16*rest;rotate=(i%2===0?-1:1)*rest;scale=1-.02*rest;copy=.55+.45*p;
    }
    slots[i].style.zIndex=String(cards.length-i);
    card.style.setProperty("--deal-x",x+"px");
    card.style.setProperty("--deal-y",y+"px");
    card.style.setProperty("--deal-r",rotate+"deg");
    card.style.setProperty("--deal-scale",String(scale));
    card.style.setProperty("--deal-opacity",String(opacity));
    card.style.setProperty("--deal-copy",String(copy));
   }
  }
  function measure(){
   reset();mode="grid";
   if(reduced()||cards.length<2)return;
   const vh=window.innerHeight,mobile=window.innerWidth<=600;
   top=mobile?84:104;
   const available=Math.max(1,vh-top-24);
   const natural=g!.offsetHeight;
   const tallest=Math.max(...slots.map(slot=>slot.offsetHeight));
   const desktopFit=Math.min(1,available/natural);
   const mobileFit=Math.min(1,(available-30)/tallest);
   if(mobile&&vh>=480&&mobileFit>=.72){
    mode="peel";fit=mobileFit;interval=Math.max(230,Math.min(500,vh*.55));restoreDistance=0;travel=interval*(cards.length-1);
   }else if(!mobile&&vh>=480&&desktopFit>=.57){
    mode="deal";fit=desktopFit;interval=Math.max(120,Math.min(225,vh*.215));restoreDistance=fit<.999?Math.max(100,Math.min(160,vh*.16)):0;travel=interval*cards.length+restoreDistance;
   }else{
    mode="flow";fit=1;interval=1;travel=0;restoreDistance=0;
   }
   t!.dataset.deckMode=mode;g!.dataset.deckMode=mode;
   // Read slot layout dimensions, not transformed bounding rectangles.
   height=g!.offsetHeight;width=g!.clientWidth;
   geometry=slots.map(slot=>({x:slot.offsetLeft,y:slot.offsetTop,width:slot.offsetWidth,height:slot.offsetHeight}));
   t!.style.setProperty("--deck-top",top+"px");
   t!.style.setProperty("--deck-travel",travel+"px");
   update();
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;update();});}
  measure();
  let live=true;document.fonts?.ready.then(()=>{if(live)measure();});
  window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",measure,{passive:true});
  window.addEventListener("be-motion-preference",measure);media.addEventListener("change",measure);
  return()=>{live=false;cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule);window.removeEventListener("resize",measure);window.removeEventListener("be-motion-preference",measure);media.removeEventListener("change",measure);reset();};
 },[]);
 return <div ref={track} className={s.deckTrack} data-component="reason-deck" data-deck-mode="grid">
  <div className={s.deckStage}>
   <div ref={grid} className={[s.reasonGrid,s.deckGrid].join(" ")} data-deck-mode="grid">
    {reasons.map(r=><div className={s.deckSlot} key={r.number}><ReasonCard {...r}/></div>)}
   </div>
  </div>
 </div>;
}
