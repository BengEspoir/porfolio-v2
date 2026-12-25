"use client";
import {useEffect,useRef,useState} from "react";
import type {SubmissionDocument} from "@/content/submission";

/** One transport for the original brief and optional short contact dialogs. */
export function useSubmissionTransport(){
 const [available,setAvailable]=useState<boolean|null>(null);
 const [sending,setSending]=useState(false),[sent,setSent]=useState(false),[error,setError]=useState("");
 const busy=useRef(false),request=useRef<{signature:string;id:string}|null>(null);
 useEffect(()=>{
  let active=true;
  fetch("/api/project-brief",{cache:"no-store"}).then(r=>r.json()).then(v=>{if(active)setAvailable(v.available===true);}).catch(()=>{if(active)setAvailable(false);});
  return()=>{active=false;};
 },[]);
 async function send(document:SubmissionDocument,website:string){
  if(!available||busy.current||sent)return false;
  busy.current=true;setSending(true);setError("");
  const signature=JSON.stringify(document);
  try{
   if(!request.current||request.current.signature!==signature)request.current={signature,id:crypto.randomUUID()};
   const response=await fetch("/api/project-brief",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...document,website,requestId:request.current.id})});
   const result=await response.json();
   if(!response.ok||result.ok!==true){setError(typeof result.error==="string"?result.error:"Email could not be sent. Please try again.");return false;}
   setSent(true);return true;
  }catch{setError("Sending could not be confirmed. Please retry the same request.");return false;}
  finally{busy.current=false;setSending(false);}
 }
 function reset(){if(busy.current)return;request.current=null;setSent(false);setError("");}
 return {available,sending,sent,error,send,reset,clearError:()=>setError("")};
}
