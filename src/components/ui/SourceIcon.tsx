import type {CSSProperties} from "react";
import s from "./source-components.module.css";

export type IconName="arrow-right"|"arrow-down"|"arrow-up"|"arrow-stack"|"location"|"menu-closed"|"menu-open"|"snowflake"|"design-icon"|"engineering-icon";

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
 // Figma's vector path data, without duplicated group translations or solid fills.
 if(name==="location"){
  return <svg className={cl} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-source-icon="location">
   <path transform="translate(4 18)" d="M3 0 C1.171 .412 0 1.044 0 1.754 C0 2.994 3.582 4 8 4 C12.418 4 16 2.994 16 1.754 C16 1.044 14.829 .412 13 0"/>
   <circle cx="12" cy="9" r="2.5"/>
   <path transform="translate(5 2)" d="M8.257 15.494 C7.92 15.819 7.469 16.001 7 16.001 C6.532 16.001 6.081 15.819 5.743 15.494 C2.654 12.501 -1.485 9.158 .533 4.304 C1.626 1.679 4.246 0 7 0 C9.754 0 12.375 1.68 13.467 4.304 C15.483 9.151 11.354 12.511 8.257 15.494 Z"/>
  </svg>;
 }
 if(name==="engineering-icon"){
  return <svg className={cl} viewBox="0 0 37 37" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-source-icon="engineering-icon">
   <path transform="translate(3.083 3.083)" d="M27.75 12.531 C27.75 6.623 27.75 3.671 25.943 1.835 C24.136 -.002 21.23 0 15.417 0 L12.333 0 C6.52 0 3.612 0 1.807 1.835 C.002 3.669 0 6.623 0 12.531 C0 18.438 0 21.391 1.807 23.227 C2.531 23.962 3.432 24.403 4.625 24.667"/>
   <path transform="translate(12.333 20.042)" d="M21.583 6.938 C21.583 4.047 21.583 2.602 20.848 1.588 C20.61 1.261 20.323 .973 19.995 .735 C18.981 0 17.536 0 14.646 0 L6.938 0 C4.047 0 2.602 0 1.588 .735 C1.261 .973 .973 1.261 .735 1.588 C0 2.604 0 4.048 0 6.938 C0 9.827 0 11.273 .735 12.287 C.974 12.614 1.262 12.902 1.589 13.14 C2.602 13.875 4.047 13.875 6.938 13.875 L14.646 13.875 C17.536 13.875 18.981 13.875 19.995 13.14 C20.323 12.902 20.61 12.614 20.848 12.287 C21.583 11.273 21.583 9.828 21.583 6.938 Z"/>
   <path transform="translate(3.854 9.25)" d="M21.583 15.417 L23.002 16.639 C23.598 17.153 23.896 17.41 23.896 17.729 C23.896 18.048 23.598 18.306 23.002 18.819 L21.583 20.042 M16.958 15.417 L15.54 16.639 C14.943 17.153 14.646 17.41 14.646 17.729 C14.646 18.048 14.943 18.306 15.54 18.819 L16.958 20.042 M0 0 L26.208 0"/>
  </svg>;
 }
 if(name==="arrow-stack"){
  return <svg className={cl} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" data-source-icon="arrow-stack">
   <path transform="translate(5 9)" d="M9 1 L0 10 M10 10 L10 4 C10 2.114 10 1.172 9.414 .586 C8.828 0 7.886 0 6 0 L0 0"/>
   <path transform="translate(5 5)" d="M14 14 L14 10 C14 5.286 14 2.929 12.535 1.464 C11.072 0 8.715 0 4 0 L0 0"/>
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
