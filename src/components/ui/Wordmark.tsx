import Image from "next/image";
import Link from "next/link";
import s from "./source-components.module.css";

/** The original wordmark lettering is a Figma image fill; badge is real CSS/text. */
export function SourceWordmark({href="/"}:{href?:string}){
 return <Link href={href} aria-label="Beng Espoir, home" className={s.wordmark} data-component="wordmark">
  <span aria-hidden="true" className={s.wordmarkBadge}>E</span>
  <Image className={s.wordmarkLetters} src="/media/wordmark.webp" alt="" width={748} height={94} unoptimized priority/>
 </Link>;
}
