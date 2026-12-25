/** Public reading-room labels only. Never place restricted content here. */
export const readingRooms={agriculnet:{title:"AgriculNet",description:"Request additional academic project evidence and supporting documentation for professional or academic review."}} as const;
export type ReadingRoomSlug=keyof typeof readingRooms;
export function isReadingRoomSlug(value:unknown):value is ReadingRoomSlug{return typeof value==="string"&&Object.prototype.hasOwnProperty.call(readingRooms,value);}
