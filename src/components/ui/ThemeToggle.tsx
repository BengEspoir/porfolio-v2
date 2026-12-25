"use client";
import {useSyncExternalStore} from "react";
function subscribe(listener:()=>void){
 window.addEventListener("be-theme-change",listener);
 return ()=>window.removeEventListener("be-theme-change",listener);
}
function dark(){return document.documentElement.dataset.theme==="dark";}
function serverDark(){return false;}
export function ThemeToggle({className}:{className?:string}){
 const enabled=useSyncExternalStore(subscribe,dark,serverDark);
 function toggle(){
  const next=dark()?"light":"dark";
  document.documentElement.dataset.theme=next;
  try{localStorage.setItem("be-color-theme",next);}catch{}
  window.dispatchEvent(new Event("be-theme-change"));
 }
 return <button type="button" className={className} aria-label="Dark mode" aria-pressed={enabled} title={enabled?"Switch to light mode":"Switch to dark mode"} data-component="theme-toggle" onClick={toggle}>
  <svg data-theme-icon="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M20.7 15.4A9 9 0 0 1 8.6 3.3 9 9 0 1 0 20.7 15.4Z"/></svg>
  <svg data-theme-icon="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4m0-14.2-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>
 </button>;
}
