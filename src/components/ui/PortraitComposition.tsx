import Image from "next/image";
import {GlassCTA} from "./GlassCTA";
import s from "./source-components.module.css";

/** Each layer is independent: native CSS circle, transparent portrait, native glass tray. */
export function PortraitComposition(){
 return <div className={s.portraitComposition} data-component="portrait" data-be-reveal>
  <div className={s.portraitDisc} aria-hidden="true"/>
  <div className={s.portraitArtwork}>
   <Image src="/media/portrait.webp" alt="Beng Espoir in a blue sweater" fill sizes="(max-width: 600px) 75vw, 437px" unoptimized priority/>
  </div>
  <div className={s.portraitCTA}><GlassCTA/></div>
 </div>;
}
