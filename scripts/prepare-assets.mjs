import { readFile, mkdir, writeFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { inflateRawSync } from "node:zlib";
import { resolve, dirname } from "node:path";

const archive = "BE-Homepage-Web-Assets.zip";
const expected = "1b59db87ee1cdb37052d610eae3ef9b4e681314fe5ce974fbacf6da8b6db59aa";
const names = new Set([
  "about-portrait.webp","agriculnet-desktop.webp","agriculnet-extra.webp","agriculnet-phone.webp",
  "agriculnet-secondary.webp","arrow-down.svg","arrow-right.svg","arrow-stack.svg","ask-avatar.webp",
  "design-icon.svg","dropam-desktop.webp","dropam-phone.webp","dropam-secondary.webp",
  "engineering-icon.svg","glass-design.webp","glass-engineering.webp","glass-insight.webp",
  "laurel-left.svg","laurel-right.svg","location.svg","mentor-1.webp","mentor-2.webp","mentor-3.webp",
  "mentor-4.webp","mentor-5.webp","menu-closed.svg","menu-open.svg","ornament-one.svg",
  "ornament-three.svg","ornament-two.svg","portrait.webp","shipped-dashboard.webp","snowflake.svg",
  "testimonials-background.webp","vyroq-desktop.webp","vyroq-phone.webp","vyroq-secondary.webp","wordmark.webp",
]);
let buf;
try { buf = await readFile(archive); } catch {
  throw new Error("Missing "+archive+". Upload the curated Figma artwork bundle to the repository root before running the app.");
}
if (createHash("sha256").update(buf).digest("hex") !== expected) {
  throw new Error("Artwork bundle integrity check failed. Use the approved bundle.");
}
// Only the explicitly approved local-header entries in this fixed archive may be extracted.
// The archive is produced by Python zipfile without streamed data descriptors.
const pending = new Set(names);
const output = resolve("public/media");
await mkdir(output,{recursive:true});
let offset = 0;
while(offset+30 <= buf.length && buf.readUInt32LE(offset)===0x04034b50) {
  const flags=buf.readUInt16LE(offset+6), method=buf.readUInt16LE(offset+8);
  const packed=buf.readUInt32LE(offset+18), size=buf.readUInt32LE(offset+22);
  const nlen=buf.readUInt16LE(offset+26), xlen=buf.readUInt16LE(offset+28);
  const name=buf.subarray(offset+30,offset+30+nlen).toString("utf8");
  const start=offset+30+nlen+xlen, end=start+packed;
  const leaf=name.startsWith("public/media/")?name.slice(13):"";
  if ((flags&9)!==0 || !pending.has(leaf) || end>buf.length || size>8_000_000) throw new Error("Unexpected archive entry: "+name);
  const compressed=buf.subarray(start,end);
  const data=method===0?compressed:method===8?inflateRawSync(compressed,{maxOutputLength:8_000_000}):null;
  if(!data || data.length!==size)throw new Error("Corrupt artwork: "+leaf);
  const dest=resolve(output,leaf);
  if(dirname(dest)!==output)throw new Error("Unsafe asset path");
  await writeFile(dest,data);pending.delete(leaf);offset=end;
}
if(pending.size)throw new Error("Missing artwork entries: "+[...pending].join(", "));
console.log("Prepared "+names.size+" verified portfolio artwork files.");

// Optional second curated bundle. Existing preview remains usable before the
// owner uploads it; a present archive must match its exact approved checksum.
const extensionArchive="BE-Portfolio-Extended-Artwork-v2.zip";
let extra=null;
try{extra=await readFile(extensionArchive);}catch(error){if(error.code!=="ENOENT")throw error;}
const extensionNames=new Set(["agriculnet-full-web.webp","agriculnet-full-phone.webp","agriculnet-full-ios.webp","agriculnet-full-android.webp","agriculnet-full-verification.webp","dropam-full-ios.webp","dropam-full-android.webp","dropam-full-web.webp","oneplace-full.webp","mazal-full.webp","shanor-full.webp","vyroq-full.webp","afriksabify-full.webp","dropam-ios-1.webp","dropam-ios-2.webp","dropam-ios-3.webp","dropam-ios-4.webp","dropam-ios-5.webp","dropam-android-1.webp","dropam-android-2.webp","dropam-android-3.webp","dropam-android-4.webp","dropam-android-5.webp","glass-insight-2.webp","glass-insight-3.webp","oneplace-card.webp","oneplace-phone.webp","mazal-phone.webp"]);
if(extra){
 if(createHash("sha256").update(extra).digest("hex")!=="446f2156e4abab3a62222d6d49c8e36de9ec76905ecf99daf7d3b65fa6b1e465")throw new Error("Extended artwork bundle integrity check failed.");
 let o=0;const remaining=new Set(extensionNames);
 while(o+30<=extra.length&&extra.readUInt32LE(o)===0x04034b50){
  const flags=extra.readUInt16LE(o+6),method=extra.readUInt16LE(o+8),packed=extra.readUInt32LE(o+18),size=extra.readUInt32LE(o+22),nl=extra.readUInt16LE(o+26),xl=extra.readUInt16LE(o+28);
  const name=extra.subarray(o+30,o+30+nl).toString("utf8"),start=o+30+nl+xl,end=start+packed;
  const leaf=name.startsWith("public/media/")?name.slice(13):"";
  if((flags&9)!==0||!remaining.has(leaf)||end>extra.length||size>8_000_000)throw new Error("Unexpected extended asset: "+name);
  const data=method===0?extra.subarray(start,end):method===8?inflateRawSync(extra.subarray(start,end),{maxOutputLength:8_000_000}):null;
  if(!data||data.length!==size)throw new Error("Invalid extended asset: "+name);
  const dest=resolve(output,leaf);if(dirname(dest)!==output)throw new Error("Unsafe extended asset path");
  await writeFile(dest,data);remaining.delete(leaf);o=end;
 }
 if(remaining.size)throw new Error("Missing extended assets: "+[...remaining].join(", "));
 console.log("Prepared "+extensionNames.size+" verified extended project artwork files.");
}else console.log("Extended artwork not uploaded yet; source-ready directory fallback enabled.");
await writeFile(resolve("src/content/extended-artwork.ts"),"export const extendedArtworkReady:boolean="+Boolean(extra)+";\n");

/* Optional unified third bundle: only verified original artwork may be extracted.
   The current deployed site remains intact before the owner uploads it. */
const caseArchive="BE-Case-Study-Dashboards-Artwork.zip";
const caseHash="778828240523eeca30e62f852d304ba7f00483972b0fbd581de694e0f7dc0da5";
const caseNames=new Set(["oneplace-01-mobile-early-design.webp","oneplace-02-mobile-redesign.webp","oneplace-03-public-home.webp","oneplace-04-marketplace-discovery.webp","oneplace-05-manufacturer-sourcing.webp","oneplace-06-regional-sourcing.webp","oneplace-07-orders-empty.webp","oneplace-08-orders-shipped.webp","oneplace-09-messages-empty.webp","oneplace-10-store-reviews.webp","vyroq-dashboard-light.webp","vyroq-dashboard-dark.webp","agriculnet-dashboard-farmer.webp","agriculnet-dashboard-buyer.webp","agriculnet-dashboard-reseller.webp","agriculnet-dashboard-admin.webp","oneplace-dashboard.webp","zoro-bids-dashboard.webp"]);
const caseDocs=new Set(["manifest.json","README.md"]);
let cases=null;
try{cases=await readFile(caseArchive);}catch(error){if(error.code!=="ENOENT")throw error;}
if(cases){
 if(createHash("sha256").update(cases).digest("hex")!==caseHash)throw new Error("Case study artwork integrity check failed. Use the approved archive.");
 const remaining=new Set([...caseNames].map(n=>"public/media/"+n).concat([...caseDocs]));
 let o=0;
 while(o+30<=cases.length&&cases.readUInt32LE(o)===0x04034b50){
  const flags=cases.readUInt16LE(o+6),method=cases.readUInt16LE(o+8),packed=cases.readUInt32LE(o+18),size=cases.readUInt32LE(o+22),nl=cases.readUInt16LE(o+26),xl=cases.readUInt16LE(o+28);
  const name=cases.subarray(o+30,o+30+nl).toString("utf8"),start=o+30+nl+xl,end=start+packed;
  if((flags&9)!==0||!remaining.has(name)||end>cases.length||size>8_000_000)throw new Error("Unexpected case artwork entry: "+name);
  const data=method===0?cases.subarray(start,end):method===8?inflateRawSync(cases.subarray(start,end),{maxOutputLength:8_000_000}):null;
  if(!data||data.length!==size)throw new Error("Invalid case artwork: "+name);
  if(name.startsWith("public/media/")){
   const leaf=name.slice(13),dest=resolve(output,leaf);
   if(!caseNames.has(leaf)||dirname(dest)!==output)throw new Error("Unsafe case asset path");
   await writeFile(dest,data);
  }
  remaining.delete(name);o=end;
 }
 if(remaining.size)throw new Error("Missing case artwork entries: "+[...remaining].join(", "));
 console.log("Prepared "+caseNames.size+" verified case-study and dashboard artworks.");
}else console.log("Unified case-study artwork not uploaded; preserving existing gallery fallback.");
await writeFile(resolve("src/content/case-artwork.ts"),"export const caseStudyArtworkReady:boolean="+Boolean(cases)+";\n");

/* Source mobile concept screens, separate from the desktop dashboards. */
const mobileArchive="BE-Mobile-Journey-Artwork.zip";
const mobileHash="cc1b9053c676e02391e8f7f50773d9448ed42429f84e2255a5a8e6a1fbe2a013";
const mobileNames=new Set(["agriculnet-ios-welcome.webp","agriculnet-ios-role.webp","agriculnet-ios-buyer-account.webp","agriculnet-ios-buyer-verification.webp","agriculnet-ios-marketplace.webp","agriculnet-ios-quote.webp","agriculnet-ios-farmer-account.webp","agriculnet-ios-list-harvest.webp","agriculnet-ios-scan-id.webp","agriculnet-ios-face-check.webp","agriculnet-android-welcome.webp","agriculnet-android-role.webp","agriculnet-android-buyer-account.webp","agriculnet-android-buyer-verification.webp","agriculnet-android-marketplace.webp","agriculnet-android-quote.webp","agriculnet-android-farmer-account.webp","agriculnet-android-list-harvest.webp","agriculnet-android-scan-id.webp","agriculnet-android-face-check.webp"]);
let mobileBundle=null;
try{mobileBundle=await readFile(mobileArchive);}catch(error){if(error.code!=="ENOENT")throw error;}
if(mobileBundle){
 if(createHash("sha256").update(mobileBundle).digest("hex")!==mobileHash)throw new Error("Mobile journey artwork integrity check failed.");
 const remaining=new Set([...mobileNames].map(n=>"public/media/"+n).concat(["manifest.json","README.md"]));
 let o=0;
 while(o+30<=mobileBundle.length&&mobileBundle.readUInt32LE(o)===0x04034b50){
  const flags=mobileBundle.readUInt16LE(o+6),method=mobileBundle.readUInt16LE(o+8),packed=mobileBundle.readUInt32LE(o+18),size=mobileBundle.readUInt32LE(o+22),nl=mobileBundle.readUInt16LE(o+26),xl=mobileBundle.readUInt16LE(o+28);
  const name=mobileBundle.subarray(o+30,o+30+nl).toString("utf8"),start=o+30+nl+xl,end=start+packed;
  if((flags&9)!==0||!remaining.has(name)||end>mobileBundle.length||size>8_000_000)throw new Error("Unexpected mobile artwork entry: "+name);
  const data=method===0?mobileBundle.subarray(start,end):method===8?inflateRawSync(mobileBundle.subarray(start,end),{maxOutputLength:8_000_000}):null;
  if(!data||data.length!==size)throw new Error("Invalid mobile artwork: "+name);
  if(name.startsWith("public/media/")){
   const leaf=name.slice(13),dest=resolve(output,leaf);
   if(!mobileNames.has(leaf)||dirname(dest)!==output)throw new Error("Unsafe mobile asset path");
   await writeFile(dest,data);
  }
  remaining.delete(name);o=end;
 }
 if(remaining.size)throw new Error("Missing mobile artwork entries: "+[...remaining].join(", "));
 console.log("Prepared "+mobileNames.size+" verified mobile journey artworks.");
}else console.log("Mobile journey artwork awaits upload; existing mobile previews retained.");
await writeFile(resolve("src/content/mobile-artwork.ts"),"export const mobileJourneyArtworkReady:boolean="+Boolean(mobileBundle)+";\n");
