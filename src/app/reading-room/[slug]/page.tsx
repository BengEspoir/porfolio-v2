import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {InteriorPage,PageIntro} from "@/components/site/InteriorPage";
import {ReadingRoom} from "@/components/ui/ReadingRoom";
import {isReadingRoomSlug,readingRooms} from "@/content/reading-rooms";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Private project access",robots:{index:false,follow:false,noarchive:true}};
export default async function ReadingRoomPage({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;if(!isReadingRoomSlug(slug))notFound();
 const room=readingRooms[slug];
 return <InteriorPage><PageIntro eyebrow="PRIVATE PROJECT / READING ROOM" title={room.title+" reading room"} intro={room.description} back={{href:"/work/"+slug,label:"Back to public case study"}}/><ReadingRoom slug={slug}/></InteriorPage>;
}
