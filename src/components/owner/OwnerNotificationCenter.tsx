"use client";
import {useCallback,useEffect,useRef,useState} from "react";
import {OwnerIcon} from "./OwnerIcon";
import s from "./notifications.module.css";

type Entry={id:string;kind:string;name:string;summary:string;createdAt:string;unread:boolean;section:"inbox"|"reading-rooms"};
type Snapshot={unread:number;rows:Entry[]};
const titles:Record<string,string>={cv:"CV request",quote:"Project quote request",consultation:"Consultation request",message:"Project inquiry",contact:"Direct message",hiring:"Hiring inquiry",access:"Private project access request"};
const idPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const valid=(r:unknown):r is Entry=>{
 if(!r||typeof r!=="object")return false;
 const e=r as Entry;
 return typeof e.id==="string"&&idPattern.test(e.id)&&typeof e.kind==="string"&&typeof e.name==="string"&&typeof e.summary==="string"&&typeof e.createdAt==="string"&&Number.isFinite(Date.parse(e.createdAt))&&typeof e.unread==="boolean"&&(e.section==="inbox"||e.section==="reading-rooms");
};
const date=(v:string)=>new Date(v).toLocaleString("en-GB",{timeZone:"Africa/Douala",dateStyle:"medium",timeStyle:"short"});

export function OwnerNotificationCenter(){
 const [snapshot,setSnapshot]=useState<Snapshot|null>(null),[open,setOpen]=useState(false),[error,setError]=useState(""),[busy,setBusy]=useState(false),[loading,setLoading]=useState(true);
 const root=useRef<HTMLDivElement>(null),trigger=useRef<HTMLButtonElement>(null),pending=useRef<AbortController|null>(null),locked=useRef(false),active=useRef(true);
 const refresh=useCallback(async()=>{
  if(!active.current||locked.current)return;
  pending.current?.abort();
  const controller=new AbortController();pending.current=controller;
  try{
   const res=await fetch("/api/owner/notifications",{cache:"no-store",signal:controller.signal});
   if(controller.signal.aborted||!active.current)return;
   if(res.status===401){setSnapshot(null);setError("Session expired. Sign in again.");return;}
   if(!res.ok)throw Error("Notifications unavailable.");
   const d=await res.json(),data=d.notifications;
   if(!data||!Number.isSafeInteger(data.unread)||data.unread<0||!Array.isArray(data.rows)||!data.rows.every(valid))throw Error("Notifications unavailable.");
   if(controller.signal.aborted||!active.current)return;
   setSnapshot(data);setError("");
  }catch(e){if(!controller.signal.aborted&&active.current)setError(e instanceof Error?e.message:"Notifications unavailable.");}
  finally{if(!controller.signal.aborted&&active.current)setLoading(false);}
 },[]);
 useEffect(()=>{
  active.current=true;
  const update=()=>{if(document.visibilityState==="visible")void refresh();};
  const onPush=(e:MessageEvent)=>{if(e.data?.type==="owner-notification")update();};
  const timer=window.setInterval(update,30000);
  window.addEventListener("focus",update);
  document.addEventListener("visibilitychange",update);
  if("serviceWorker" in navigator)navigator.serviceWorker.addEventListener("message",onPush);
  void refresh();
  return()=>{active.current=false;pending.current?.abort();window.clearInterval(timer);window.removeEventListener("focus",update);document.removeEventListener("visibilitychange",update);if("serviceWorker" in navigator)navigator.serviceWorker.removeEventListener("message",onPush);};
 },[refresh]);
 useEffect(()=>{
  if(!open)return;
  const outside=(e:PointerEvent)=>{if(e.target instanceof Node&&!root.current?.contains(e.target))setOpen(false);};
  const escape=(e:KeyboardEvent)=>{if(e.key==="Escape"){setOpen(false);trigger.current?.focus();}};
  document.addEventListener("pointerdown",outside);document.addEventListener("keydown",escape);
  return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",escape);};
 },[open]);
 async function mark(action:"read"|"read_all",id?:string){
  if(locked.current)return false;
  locked.current=true;pending.current?.abort();setBusy(true);setError("");
  try{
   const res=await fetch("/api/owner/notifications",{method:"POST",cache:"no-store",headers:{"Content-Type":"application/json"},body:JSON.stringify({action,id})});
   if(!res.ok)throw Error(res.status===401?"Session expired. Sign in again.":"Could not mark notification as read.");
   return true;
  }catch(e){if(active.current)setError(e instanceof Error?e.message:"Notification update unavailable.");return false;}
  finally{locked.current=false;if(active.current)setBusy(false);}
 }
 async function follow(entry:Entry){
  if(locked.current)return;
  if(entry.unread&&!await mark("read",entry.id)){void refresh();return;}
  window.location.assign("/owner/"+entry.section+"?request="+encodeURIComponent(entry.id));
 }
 async function readAll(){if(await mark("read_all"))await refresh();}
 const count=snapshot?.unread;
 return <div ref={root} className={s.root}>
  <button ref={trigger} type="button" className={s.bell} aria-label={count===undefined?"Notifications":count+" unread notifications"} aria-expanded={open} aria-controls="owner-notification-panel" onClick={()=>{setOpen(v=>!v);if(!open)void refresh();}}><OwnerIcon name="bell" size={23}/>{Boolean(count)&&<span className={s.badge} aria-hidden="true">{count!>99?"99+":count}</span>}</button>
  {open&&<section id="owner-notification-panel" className={s.panel} aria-label="Notifications">
   <div className={s.heading}><div><h2>Notifications</h2><p>{count===undefined?"Your portfolio activity":count===0?"You're all caught up":count+" unread"}</p></div><button type="button" className={s.iconButton} aria-label="Close notifications" onClick={()=>{setOpen(false);trigger.current?.focus();}}><OwnerIcon name="close" size={19}/></button></div>
   <div className={s.actions}><button type="button" disabled={busy||!count} onClick={()=>void readAll()}><OwnerIcon name="check" size={16}/>Mark all as read</button><button type="button" className={s.iconButton} aria-label="Refresh notifications" disabled={busy} onClick={()=>void refresh()}><OwnerIcon name="refresh" size={18}/></button></div>
   {error&&<p className={s.error} role="alert">{error}</p>}
   <div className={s.list} aria-busy={loading||busy}>
    {loading&&!snapshot?<p className={s.empty}>Loading notifications…</p>:snapshot?.rows.length?snapshot.rows.map(entry=><button key={entry.id} type="button" disabled={busy} data-unread={entry.unread} className={s.entry} onClick={()=>void follow(entry)}>
     <span className={s.entryIcon}><OwnerIcon name={entry.section==="reading-rooms"?"reading-rooms":"inbox"} size={20}/></span>
     <span className={s.entryText}><strong>{titles[entry.kind]??"Portfolio request"}</strong><span>{entry.name} · {entry.summary}</span><small>{date(entry.createdAt)}</small></span>
     <span className={s.entryEnd}>{entry.unread&&<i aria-label="Unread" className={s.dot}/>}<OwnerIcon name="right" size={17}/></span>
    </button>):!error?<div className={s.empty}><OwnerIcon name="bell" size={28}/><strong>No notifications yet</strong><span>New portfolio requests will appear here.</span></div>:null}
   </div>
   <div className={s.footer}><span>Latest 30 · Unread first</span><a href="/owner/inbox">View inbox <OwnerIcon name="right" size={15}/></a></div>
  </section>}
 </div>;
}
