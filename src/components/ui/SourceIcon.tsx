import type {CSSProperties} from "react";
import s from "./source-components.module.css";

type IconName="arrow-right"|"arrow-down"|"arrow-up"|"arrow-stack"|"location"|"menu-closed"|"menu-open"|"snowflake"|"design-icon"|"engineering-icon";

/** Original Hugeicons path geometry and source menu marks; no alternate icon pack. */
export function SourceIcon({name,className}:{name:IconName;className?:string}){
 const cl=[s.icon,className].filter(Boolean).join(" ");
 if(name==="arrow-right"||name==="arrow-down"||name==="arrow-up"){
  return <svg className={cl} viewBox="0 0 24 24" fill="none" aria-hidden="true">
   <g transform={name==="arrow-down"?"rotate(90 12 12)":name==="arrow-up"?"rotate(-90 12 12)":undefined}>
    <path d="M18.5 12H5 M13 18C13 18 19 13.581 19 12C19 10.419 13 6 13 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
   </g>
  </svg>;
 }
 if(name==="menu-closed"){
  return <svg className={cl} viewBox="0 0 26 26" fill="none" aria-hidden="true"><path d="M7.75 5.75H17.75 M4.75 12.75H20.75 M7.75 19.75H17.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>;
 }
 if(name==="menu-open"){
  return <svg className={cl} viewBox="0 0 26 26" fill="none" aria-hidden="true"><path d="M19.5 6.5L6.5 19.5M6.5 6.5L19.5 19.5" stroke="currentColor" strokeWidth="2.16667" strokeLinecap="round" strokeLinejoin="round"/></svg>;
 }
 return <span className={[cl,s.iconMask].join(" ")} aria-hidden="true" style={{"--source-icon":"url('/media/"+name+".svg')"} as CSSProperties}/>;
}
