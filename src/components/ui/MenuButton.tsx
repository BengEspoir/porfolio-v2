"use client";
import {forwardRef} from "react";
import {SourceIcon} from "./SourceIcon";
import s from "./source-components.module.css";

/** Use actual Hugeicons Menu-04 and the original source close mark. */
export const MenuButton=forwardRef<HTMLButtonElement,{open:boolean;onToggle:()=>void;controls?:string}>(
 function MenuButton({open,onToggle,controls},ref){
  return <button type="button" ref={ref} className={s.menuButton} aria-label={open?"Close navigation":"Open navigation"} aria-expanded={open} aria-controls={controls} onClick={onToggle}>
   <span className={s.menuGlyph} data-open={open}><SourceIcon name="menu-closed"/><SourceIcon name="menu-open"/></span>
  </button>;
 }
);
