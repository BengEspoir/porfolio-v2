import type { CSSProperties, ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import s from "./site.module.css";
import {SourceIcon,type IconName} from "@/components/ui/SourceIcon";
import {ActionButton} from "@/components/ui/ActionButton";

export function Icon({name,className}:{name:string;className?:string}){
 if(["location","engineering-icon","arrow-stack","arrow-right","arrow-down","arrow-up","menu-open","menu-closed"].includes(name))return <SourceIcon name={name as IconName} className={className}/>;
 return <span aria-hidden="true" className={[s.icon,className].filter(Boolean).join(" ")} style={{"--icon-url":"url('/media/"+name+".svg')"} as CSSProperties}/>;
}
export function Wordmark(){
 return <Link href="/" className={s.wordmark} aria-label="Beng Espoir, home">
  <span className={s.wordmarkE} aria-hidden="true">E</span>
  <Image src="/media/wordmark.webp" alt="" width={748} height={94} className={s.wordmarkImage} priority unoptimized/>
 </Link>;
}
export function Action({href,children,blue=false}:{href:string;children:ReactNode;blue?:boolean}){
 return <ActionButton href={href} variant={blue?"blue":"light"}>{children}</ActionButton>;
}
export function SectionHeading({title,action,href}:{title:string;action?:string;href?:string}){
 return <div className={s.sectionHeading}><h2 data-be-reveal>{title}</h2>{action&&href&&<div data-be-reveal><Action href={href}>{action}</Action></div>}</div>;
}
export function Artwork({name,src,alt="",className,priority=false}:{name:string;src?:string;alt?:string;className?:string;priority?:boolean}){
 // Curated local assets already have WebP derivatives. The containing geometry is defined by the component.
 return <Image src={src??"/media/"+name} alt={alt} fill sizes="(max-width: 600px) 90vw, (max-width: 1000px) 50vw, 60vw" priority={priority} unoptimized className={className}/>;
}
