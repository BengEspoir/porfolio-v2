import type {Metadata} from "next";
import type {ReactNode} from "react";
export const metadata:Metadata={title:"Owner workspace",robots:{index:false,follow:false,noarchive:true}};
export const dynamic="force-dynamic";
export default function OwnerLayout({children}:{children:ReactNode}){return children;}
