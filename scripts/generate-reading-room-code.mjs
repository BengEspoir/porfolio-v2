// Owner-only local utility. The raw code is displayed once and never stored.
import {randomBytes,createHash} from "node:crypto";
const code=randomBytes(32).toString("hex");
console.log("PRIVATE ACCESS CODE (share only with the approved recipient): "+code);
console.log("SHA-256 digest (store this, not the code): "+createHash("sha256").update(code).digest("hex"));
