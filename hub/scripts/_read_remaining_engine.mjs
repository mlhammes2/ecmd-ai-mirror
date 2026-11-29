import fs from "node:fs";

console.log("=== 1. packagesEngine.js (lines 360 to 600) ===");
const eng = fs.readFileSync("scripts/_dump_src_public_packagesEngine_js.js", "utf8").split(/\r?\n/);
console.log(eng.slice(355).join("\n"));

console.log("\n=== 2. EcmdDeviceGlobalContext.tsx ===");
console.log(fs.readFileSync("src/components/EcmdDeviceGlobalContext.tsx", "utf8"));
