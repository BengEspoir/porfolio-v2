/** Public booking destination verified against the owner's connected Calendly
 * account. This is deliberately public content, not an API credential.
 */
export const publicConsultationBookingUrl="https://calendly.com/mbengespoir/consultation-with-beng-espoir";

/** Strictly accept supported public booking page URLs. No credentials,
 * personal information, date-specific slots, or arbitrary redirects.
 */
export function consultationBookingUrl(value:string|undefined):string|undefined {
 if(!value)return undefined;
 try{
  const url=new URL(value.trim());
  if(url.protocol!=="https:"||url.username||url.password||url.port||url.hash)return undefined;
  const calendly=url.hostname==="calendly.com"&&/^\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\/?$/.test(url.pathname);
  const full=url.hostname==="calendar.google.com"&&/^\/calendar\/appointments\/schedules\/[A-Za-z0-9_-]+\/?$/.test(url.pathname);
  const short=url.hostname==="calendar.app.google"&&/^\/[A-Za-z0-9_-]+\/?$/.test(url.pathname);
  if(!calendly&&!full&&!short)return undefined;
  const query=Array.from(url.searchParams.entries());
  if(calendly?query.length!==0:query.length>1||query.some(([key,val])=>key!=="gv"||val!=="true"))return undefined;
  return url.href;
 }catch{return undefined;}
}

/** Optional owner override; empty/invalid explicit configuration disables
 * booking. The verified public link is the default; no env edit is needed.
 */
export function configuredConsultationBookingUrl(value:string|undefined):string|undefined {
 return consultationBookingUrl(value===undefined?publicConsultationBookingUrl:value);
}
export function consultationProvider(url:string):"Calendly"|"Google Calendar" {
 return new URL(url).hostname==="calendly.com"?"Calendly":"Google Calendar";
}
