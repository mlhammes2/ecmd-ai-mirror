import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const rootDir = "C:\\ECMD";
const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";

function listScripts(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => /\.(ps1|mjs|js|ts|cmd|bat)$/i.test(f));
}

console.log("=== 1. SCRIPTS IN C:\\ECMD\\scripts ===");
console.log(listScripts(path.join(rootDir, "scripts")).join(", "));

console.log("\n=== 2. SCRIPTS IN C:\\ECMD\\emerald-coast-detailing-hub\\scripts ===");
console.log(listScripts(path.join(hubDir, "scripts")).filter((f) => !f.startsWith("_")).join(", "));

const keyFiles = [
  path.join(hubDir, "scripts", "run-ps-logged.ps1"),
  path.join(rootDir, "scripts", "sync-ai-mirror.mjs"),
];

// Also grab any other *sync* or *turn* or *telemetry* scripts in C:\ECMD\scripts
for (const f of listScripts(path.join(rootDir, "scripts"))) {
  if (/sync|mirror|turn|telemetry|supabase/i.test(f) && f !== "sync-ai-mirror.mjs") {
    keyFiles.push(path.join(rootDir, "scripts", f));
  }
}
for (const f of listScripts(path.join(hubDir, "scripts"))) {
  if (/sync|mirror|turn|telemetry|supabase/i.test(f) && f !== "run-ps-logged.ps1" && !f.startsWith("_")) {
    keyFiles.push(path.join(hubDir, "scripts", f));
  }
}

for (const filePath of keyFiles) {
  console.log(`\n================ FILE: ${filePath} ================`);
  if (fs.existsSync(filePath)) {
    console.log(fs.readFileSync(filePath, "utf8"));
  } else {
    console.log("(NOT FOUND)");
  }
}

// Check mirror repo directory & git status
const mirrorCandidates = [
  path.join(rootDir, "ecmd-ai-mirror"),
  path.join(rootDir, "ai-mirror"),
  path.join(rootDir, ".ai-mirror"),
];
for (const dir of mirrorCandidates) {
  if (fs.existsSync(dir)) {
    console.log(`\n=== GIT STATUS IN ${dir} ===`);
    const st = spawnSync("git", ["status", "-sb"], { cwd: dir, encoding: "utf8" });
    console.log(st.stdout || st.stderr);
    const lg = spawnSync("git", ["log", "-n", "3", "--oneline"], { cwd: dir, encoding: "utf8" });
    console.log(lg.stdout || lg.stderr);
  }
}
