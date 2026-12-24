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
