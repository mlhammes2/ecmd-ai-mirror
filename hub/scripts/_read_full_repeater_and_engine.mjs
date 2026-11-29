import fs from "node:fs";

console.log("=== 1. EcmdPackagesRepeater.tsx (lines 110 to end) ===");
const repLines = fs.readFileSync("src/components/EcmdPackagesRepeater.tsx", "utf8").split(/\r?\n/);
console.log(`Total lines: ${repLines.length}`);
console.log(repLines.slice(105).join("\n"));

console.log("\n=== 2. plasmic-init.ts (lines 75 to end) ===");
const initLines = fs.readFileSync("src/plasmic-init.ts", "utf8").split(/\r?\n/);
console.log(`Total lines: ${initLines.length}`);
console.log(initLines.slice(74).join("\n"));

console.log("\n=== 3. packagesEngine.js (core repeater & card hydration logic) ===");
const engLines = fs.readFileSync("scripts/_dump_src_public_packagesEngine_js.js", "utf8").split(/\r?\n/);
console.log(`Total lines: ${engLines.length}`);
console.log(engLines.slice(85, 360).join("\n"));
