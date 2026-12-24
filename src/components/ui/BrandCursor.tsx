"use client";
import {useEffect} from "react";

type RGB=[number,number,number];
type RGBA=[number,number,number,number];
const tones={ink:"#171717",blue:"#1769FF",light:"#FFFFFF"} as const;
type Tone=keyof typeof tones;
const brand:RGB=[23,105,255],ink:RGB=[23,23,23],white:RGB=[255,255,255];

function rgba(value:string):RGBA|null{
 if(!value.startsWith("rgb"))return null;
 const n=value.match(/-?[\d.]+/g)?.map(Number);
 if(!n||n.length<3)return null;
 return [n[0],n[1],n[2],n.length>3?n[3]:1];
}
function composite(fg:RGBA,bg:RGB):RGB{return [0,1,2].map(i=>fg[i]*fg[3]+bg[i]*(1-fg[3])) as RGB;}
function luminance(rgb:RGB){return rgb.map(v=>{const c=Math.max(0,Math.min(255,v))/255;return c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4);}).reduce((n,v,i)=>n+v*[.2126,.7152,.0722][i],0);}
function contrast(a:RGB,b:RGB){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
function surface(node:Element){
 const layers:RGBA[]=[];let complex=false;
 for(let el:Element|null=node;el;el=el.parentElement){
  const style=getComputedStyle(el),bg=rgba(style.backgroundColor);
  if(el instanceof HTMLImageElement||el instanceof HTMLVideoElement||style.backgroundImage!=="none")complex=true;
  if(bg&&bg[3]>0)layers.push(bg);
  if(bg&&bg[3]>=.999)break;
 }
 return {rgb:layers.reverse().reduce<RGB>((bg,fg)=>composite(fg,bg),white),complex};
}
function toneFor(node:Element,hand:boolean):Tone{
 const {rgb,complex}=surface(node);
 // Images/gradients cannot be reliably sampled across origins; the contrasting
 // double-edge glyph remains visible without reading image pixels.
 if(complex)return "ink";
 const onBrand=Math.abs(rgb[0]-23)+Math.abs(rgb[1]-105)+Math.abs(rgb[2]-255)<100;
 if(onBrand)return contrast(ink,rgb)>=3?"ink":"light";
 if(contrast(white,rgb)>contrast(ink,rgb))return "light";
 if((hand||rgb[2]-rgb[0]>12)&&contrast(brand,rgb)>=3)return "blue";
 return "ink";
}
function cursorURI(tone:Tone,hand:boolean){
 const fill=tones[tone],edge=tone==="light"?"#171717":"#FFFFFF";
 const art=hand?
  `<path d="M10.5 13V4.6a1.7 1.7 0 0 1 3.4 0V11l1.8-.4a1.9 1.9 0 0 1 2.2 1.4l1-.2a1.8 1.8 0 0 1 2.2 1.5l.8-.1a1.7 1.7 0 0 1 2.1 1.7v3.7c0 4.5-2.4 7.1-6.8 7.1h-1.5c-2.5 0-4-1-5.5-2.9l-5-6.3c-.6-.8-.5-1.9.3-2.5.7-.6 1.7-.5 2.3.1l2.7 2.6Z" fill="${fill}" stroke="${edge}" stroke-width="1.8" stroke-linejoin="round"/>`:
  `<circle cx="14.5" cy="15.5" r="11.3" fill="#171717" opacity=".14"/><circle cx="14" cy="14" r="10" fill="${fill}" stroke="${edge}" stroke-width="1.15"/>`;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 28 28">${art}</svg>`;
 return `url("data:image/svg+xml,${encodeURIComponent(svg)}") ${hand?"12 4":"14 14"}, ${hand?"pointer":"auto"}`;
}
const glyphs=Object.fromEntries((["ink","blue","light"] as const).flatMap(t=>[[t+"-dot",cursorURI(t,false)],[t+"-hand",cursorURI(t,true)]])) as Record<string,string>;

/** Uses native CSS cursor images, not a JS-positioned fake pointer.
 * The UA retains real pointer hit-testing, hotspots and native fallbacks.
 */
export function BrandCursor(){
 useEffect(()=>{
  const root=document.documentElement;
  const fine=window.matchMedia("(any-hover: hover) and (any-pointer: fine)");
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)");
  let frame=0,last:{x:number;y:number}|null=null,previous="";
  function clear(){root.removeAttribute("data-be-custom-cursor");root.removeAttribute("data-be-cursor-tone");root.removeAttribute("data-be-cursor-kind");root.style.removeProperty("--be-active-cursor");previous="";}
  function update(){
   frame=0;
   if(!last||!fine.matches||reduced.matches||root.dataset.beMotionPaused==="true"){clear();return;}
   const node=document.elementFromPoint(last.x,last.y);if(!node){clear();return;}
   const explicit=node.closest<HTMLElement>("[data-be-cursor]")?.dataset.beCursor;
   const rail=node.closest<HTMLElement>('[role="region"][aria-label^="Testimonials. Drag"]');
   let kind:string,tone:Tone="ink",cursor:string;
   if(node.closest("button:disabled,input:disabled,[aria-disabled='true']"))kind="not-allowed";
   else if(node.closest("input:not([type=button]):not([type=submit]):not([type=checkbox]):not([type=radio]):not([type=range]),textarea,[contenteditable='true']"))kind="text";
   else if(node.closest("select"))kind="default";
   else if(explicit&&["zoom-in","zoom-out","grab","grabbing","ew-resize","ns-resize","text","not-allowed"].includes(explicit))kind=explicit;
   else if(rail)kind=rail.dataset.dragging==="true"?"grabbing":"grab";
   else kind=node.closest("a[href],button,summary,[role='button'],[role='link'],input[type=checkbox],input[type=radio]")?"hand":"dot";
   if(kind==="hand"||kind==="dot"){tone=toneFor(node,kind==="hand");cursor=glyphs[tone+"-"+kind];}
   else cursor=kind;
   const key=kind+":"+tone;if(key===previous)return;previous=key;
   root.style.setProperty("--be-active-cursor",cursor);
   root.dataset.beCustomCursor="true";root.dataset.beCursorKind=kind;root.dataset.beCursorTone=tone;
  }
  function schedule(){if(!frame)frame=requestAnimationFrame(update);}
  function move(e:PointerEvent){
   if(e.pointerType!=="mouse"){last=null;clear();return;}
   last={x:e.clientX,y:e.clientY};schedule();
  }
  function leave(){last=null;clear();}
  document.addEventListener("pointermove",move,{passive:true});document.addEventListener("pointerdown",move,{passive:true});document.addEventListener("pointerup",move,{passive:true});
  document.addEventListener("pointerleave",leave);window.addEventListener("blur",leave);window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule,{passive:true});
  window.addEventListener("be-motion-preference",schedule);fine.addEventListener("change",schedule);reduced.addEventListener("change",schedule);
  return()=>{cancelAnimationFrame(frame);document.removeEventListener("pointermove",move);document.removeEventListener("pointerdown",move);document.removeEventListener("pointerup",move);document.removeEventListener("pointerleave",leave);window.removeEventListener("blur",leave);window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);window.removeEventListener("be-motion-preference",schedule);fine.removeEventListener("change",schedule);reduced.removeEventListener("change",schedule);clear();};
 },[]);
 return null;
}
