import Link from "next/link";
import type {ReactNode} from "react";
import {SourceIcon} from "./SourceIcon";
import s from "./source-components.module.css";

/** Figma button family. 52px high / 26px radius / 42px icon / 23px leading inset. */
export function ActionButton({href,children,variant="light",className}:{href:string;children:ReactNode;variant?:"light"|"blue";className?:string}){
 return <Link href={href} className={[s.actionButton,className].filter(Boolean).join(" ")} data-variant={variant}>
  <span>{children}</span><span className={s.actionCircle}><SourceIcon name="arrow-right"/></span>
 </Link>;
}
