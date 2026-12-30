import Link from "next/link";
import type {ReactNode} from "react";
import s from "./templates.module.css";
export function StudioShell({children,back="/work"}:{children:ReactNode;back?:string}){
 return <main className={s.shell}><header className={s.top}><Link href="/" className={s.brand}><span className={s.logo} aria-hidden="true">E</span> Beng Espoir · Template Studio</Link><Link className={s.back} href={back}>← {back==="/work"?"Back to portfolio":"All templates"}</Link></header>{children}</main>;
}
export function StudioIntro({kicker,title,description}:{kicker:string;title:string;description:string}){
 return <div className={s.intro}><p className={s.kicker}>{kicker}</p><h1>{title}</h1><p>{description}</p></div>;
}
