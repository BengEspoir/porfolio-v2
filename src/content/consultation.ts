/** Accept only the owner's public Google Calendar appointment schedule link.
 * No calendar IDs, OAuth tokens, private calendar URLs or user data are accepted.
 * This is a syntax/origin check, not proof that the schedule has been published.
 */
export function consultationBookingUrl(value:string|undefined):string|undefined {
 if(!value)return undefined;
 try{
  const url=new URL(value.trim());
  if(url.protocol!=="https:"||url.username||url.password||url.port||url.hash)return undefined;
  const full=url.hostname==="calendar.google.com"&&/^\/calendar\/appointments\/schedules\/[A-Za-z0-9_-]+\/?$/.test(url.pathname);
  const short=url.hostname==="calendar.app.google"&&/^\/[A-Za-z0-9_-]+\/?$/.test(url.pathname);
  if(!full&&!short)return undefined;
  // Google may include a display flag. Do not forward arbitrary parameters.
  const query=Array.from(url.searchParams.entries());
  if(query.length>1||query.some(([key,val])=>key!=="gv"||val!=="true"))return undefined;
  return url.href;
 }catch{return undefined;}
}
