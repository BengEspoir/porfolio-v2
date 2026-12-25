import Link from "next/link";
import type {ReactNode,MouseEventHandler} from "react";
import {SourceIcon} from "./SourceIcon";
import s from "./source-components.module.css";

/** Same Figma pill/arrow family for links and real form buttons. */
type ActionProps={children:ReactNode;variant?:"light"|"blue";className?:string} & (
 {href:string;type?:never;disabled?:never;onClick?:never} |
 {href?:never;type?:"button"|"submit";disabled?:boolean;onClick?:MouseEventHandler<HTMLButtonElement>}
);
export function ActionButton(props:ActionProps){
 const {children,variant="light",className}=props;
 const classes=[s.actionButton,className].filter(Boolean).join(" ");
 const content=<><span>{children}</span><span className={s.actionCircle}><SourceIcon name="arrow-right"/></span></>;
 if(typeof props.href==="string")return <Link href={props.href} className={classes} data-variant={variant}>{content}</Link>;
 return <button className={classes} data-variant={variant} type={props.type??"button"} disabled={props.disabled} onClick={props.onClick}>{content}</button>;
}
