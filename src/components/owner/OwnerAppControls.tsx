"use client";
import {useEffect,useState,useRef} from "react";
import {OwnerIcon} from "./OwnerIcon";
import s from "./projects.module.css";
type InstallEvent=Event&{prompt:()=>Promise<void>;userChoice:Promise<{outcome:"accepted"|"dismissed"}>};
type Device={id:string;label:string;createdAt:string;endpointHash:string};
let installEvent:InstallEvent|null=null;
let installed=false;
let registrationPromise:Promise<ServiceWorkerRegistration>|null=null;
function register(){
 if(!registrationPromise)registrationPromise=navigator.serviceWorker.register("/owner/owner-sw.js",{scope:"/owner",updateViaCache:"none"}).then(async r=>{if(r.active)return r;return navigator.serviceWorker.ready;}).catch(e=>{registrationPromise=null;throw e;});
 return registrationPromise;
}
function currentHash(endpoint:string){return crypto.subtle.digest("SHA-256",new TextEncoder().encode(endpoint)).then(x=>Array.from(new Uint8Array(x),v=>v.toString(16).padStart(2,"0")).join(""));}
function installBootstrap(){
 const manifest=document.createElement("link");manifest.rel="manifest";manifest.href="/api/owner/manifest";manifest.crossOrigin="use-credentials";manifest.dataset.ownerManifest="true";
 const prompt=(event:Event)=>{event.preventDefault();installEvent=event as InstallEvent;window.dispatchEvent(new Event("be-install-change"));};
 const done=()=>{installed=true;installEvent=null;window.dispatchEvent(new Event("be-install-change"));};
 window.addEventListener("beforeinstallprompt",prompt);window.addEventListener("appinstalled",done);
 if(!document.querySelector("link[data-owner-manifest]"))document.head.appendChild(manifest);
 if("serviceWorker" in navigator)void register().catch(()=>{});
 return()=>{window.removeEventListener("beforeinstallprompt",prompt);window.removeEventListener("appinstalled",done);manifest.remove();};
}
export function OwnerAppControls({bootstrapOnly=false,production=false}:{bootstrapOnly?:boolean;production?:boolean}){
 const [canInstall,setCanInstall]=useState(false),[standalone,setStandalone]=useState(false),[supported,setSupported]=useState(false),[devices,setDevices]=useState<Device[]>([]),[hash,setHash]=useState(""),[permission,setPermission]=useState("default"),[busy,setBusy]=useState(false),[notice,setNotice]=useState(""),[error,setError]=useState("");
 const lock=useRef(false);
 const request=async(body:object)=>{const r=await fetch("/api/owner/push",{method:"POST",headers:{"Content-Type":"application/json"},cache:"no-store",body:JSON.stringify(body)});const d=await r.json();if(!r.ok)throw new Error(d.error??(r.status===401?"Session expired. Sign in again.":"Notification operation unavailable."));return d;};
 async function refresh(){
 try{const r=await fetch("/api/owner/push",{cache:"no-store"});if(!r.ok)throw new Error("Device settings unavailable.");const d=await r.json();if(!Array.isArray(d.devices))throw new Error("Invalid device list.");setDevices(d.devices);
 if("serviceWorker" in navigator&&"PushManager" in window){const reg=await register(),sub=await reg.pushManager.getSubscription();setHash(sub?await currentHash(sub.endpoint):"");}if("Notification" in window)setPermission(Notification.permission);
 }catch(e){setError(e instanceof Error?e.message:"Could not load device settings.");}
 }
 useEffect(()=>{
 if(bootstrapOnly)return installBootstrap();
 const update=()=>{setCanInstall(!!installEvent);setStandalone(installed||window.matchMedia("(display-mode: standalone)").matches||Boolean((navigator as Navigator&{standalone?:boolean}).standalone));};
 update();window.addEventListener("be-install-change",update);
 setSupported("serviceWorker" in navigator&&"PushManager" in window&&"Notification" in window);
 if("Notification" in window)setPermission(Notification.permission);
 void refresh();
 return()=>window.removeEventListener("be-install-change",update);
 },[bootstrapOnly]);
 if(bootstrapOnly)return null;
 const current=devices.find(d=>d.endpointHash===hash);
 async function install(){try{if(!installEvent){setNotice("Use your browser's Install app or Add to Home screen option while signed in. Browser support varies.");return;}const e=installEvent;await e.prompt();const choice=await e.userChoice;installEvent=null;setCanInstall(false);if(choice.outcome==="accepted")setNotice("Installation accepted.");}catch{setError("Installation prompt unavailable. Use your browser's install option.");}}
 async function enable(){
 if(lock.current||!supported)return;lock.current=true;setBusy(true);setError("");setNotice("");
 try{const consent=await Notification.requestPermission();setPermission(consent);if(consent!=="granted"){setError("Notification permission was not granted. You can change it in browser settings.");return;}
 const {publicKey}=await request({action:"key"});if(typeof publicKey!=="string")throw new Error("Push key unavailable.");
 const reg=await register();let sub=await reg.pushManager.getSubscription();
 if(!sub){const padded=(publicKey+"=".repeat((4-publicKey.length%4)%4)).replace(/-/g,"+").replace(/_/g,"/");const bytes=Uint8Array.from(atob(padded),c=>c.charCodeAt(0));sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes});}
 try{await request({action:"subscribe",endpoint:sub.endpoint,label:/Android/i.test(navigator.userAgent)?"Android device":/iPhone|iPad/i.test(navigator.userAgent)?"iOS device":"Desktop browser"});}catch(e){await sub.unsubscribe().catch(()=>false);throw e;}
 setNotice("Notifications enabled for this device.");await refresh();
 }catch(e){setError(e instanceof Error?e.message:"Could not enable notifications.");}finally{lock.current=false;setBusy(false);}
 }
 async function deviceAction(action:"remove"|"test",device:Device){
 if(lock.current)return;lock.current=true;setBusy(true);setError("");setNotice("");
 try{await request({action,id:device.id});if(action==="remove"&&device.endpointHash===hash){const reg=await register(),sub=await reg.pushManager.getSubscription();if(sub)await sub.unsubscribe();}setNotice(action==="test"?"Test accepted by the push service. Check your device notifications.":"Device notifications disabled.");await refresh();}catch(e){setError(e instanceof Error?e.message:"Could not update device.");}finally{lock.current=false;setBusy(false);}
 }
 return <section className={s.manager} aria-label="Install and notifications"><h2 className={s.iconHeading}><OwnerIcon name="install"/>Install workspace</h2><p>Open your private dashboard from your home screen or desktop. Sign-in is still required.</p><div className={s.actions}><button className={s.primary} onClick={()=>void install()} disabled={standalone}><OwnerIcon name="install" size={18}/>{standalone?"Running as installed app":canInstall?"Install":"Install / add shortcut"}</button></div><p className={s.hint}>The install prompt is available only when your browser supports it. Visitors are not offered this owner app. On iOS, use Safari Share → Add to Home Screen.</p>
 <div className={s.section}><h3 className={s.iconHeading}><OwnerIcon name="bell"/>Push notifications</h3><p>Optional device alerts for accepted {production?"live":"Preview"} portfolio requests. No contact details or private text appears in notifications.</p><div className={s.actions}><button className={s.primary} disabled={busy||!supported||!!current} onClick={()=>void enable()}><OwnerIcon name="bell" size={17}/>{current?"Enabled on this device":"Enable notifications"}</button><button disabled={busy} onClick={()=>void refresh()}><OwnerIcon name="refresh" size={17}/>Refresh</button></div><p>Permission: {permission}{!supported?" · Push unavailable on this browser.":""}</p>
 <div className={s.deviceList}>{devices.length===0?<p>No devices enabled.</p>:devices.map(d=><div className={s.deviceRow} key={d.id}><div><strong>{d.label}{d.id===current?.id?" · This device":""}</strong><p>Enabled {new Date(d.createdAt).toLocaleDateString("en-GB")}</p></div><div className={s.actions}><button disabled={busy} onClick={()=>void deviceAction("test",d)}><OwnerIcon name="bell" size={17}/>Test</button><button disabled={busy} onClick={()=>void deviceAction("remove",d)}><OwnerIcon name="close" size={17}/>Disable</button></div></div>)}</div><p className={s.hint}>Notifications can arrive when the app is closed. Test delivery depends on your browser and OS. Sign-out does not disable an opted-in device; use Disable before sharing a device.</p></div>
 {notice&&<p role="status" className={s.notice}>{notice}</p>}{error&&<p role="alert" className={s.error}>{error}</p>}</section>;
}
