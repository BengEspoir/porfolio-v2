import {NextResponse} from "next/server";
// Retired authenticator endpoint; new deployments require email verification.
export const dynamic="force-dynamic";
export async function POST(){return NextResponse.json({ok:false},{status:410,headers:{"Cache-Control":"private, no-store","X-Robots-Tag":"noindex, nofollow"}});}
