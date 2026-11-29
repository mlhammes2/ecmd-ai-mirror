import fs from "node:fs";
import path from "node:path";

const rootDir = "C:\\ECMD";
const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";

const strictSkill = [
  "ECMD CARBON 4 — WORKSPACE, STRICT 4-WAY PARITY & PLASMIC WORKFLOW SKILL",
  "",
  "1. MANDATORY 4-WAY PARITY LAW (EVERY CHANGE, EVERY TURN — ZERO DRIFT):",
  "   The ECMD ecosystem maintains four synchronized sources of truth:",
  "   (1) Local Workspace: C:\\ECMD & C:\\ECMD\\emerald-coast-detailing-hub",
  "   (2) Localhost Diagnostics Console: http://localhost:8080/errors (#ecmd-unified-errors-json, #ecmd-supabase-live-json, /powershell-results.json, /ai-telemetry.json)",
  "   (3) Live Supabase Database: lvynkeuceiqxafgpgdvs (https://lvynkeuceiqxafgpgdvs.supabase.co)",
  "   (4) Public GitHub Mirror & Google Drive Reference: https://github.com/mlhammes2/ecmd-ai-mirror (SITE_MANIFEST.json: https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/SITE_MANIFEST.json) + G:\\My Drive\\ECMD AI Reference",
  "",
  "   STRICT RULE: ANY change made to ANY ONE of these four locations (whether a local code/CSS edit, a Supabase SQL schema/row/function mutation, a Plasmic registration/blueprint update, or a mirror/config update) MUST be propagated to and reflected across ALL OTHER THREE locations on EVERY SINGLE TURN — never leave a partial or single-location change behind:",
  "   - If you mutate Supabase (SQL DDL/DML), you MUST update any corresponding local TypeScript types/migrations/snapshots AND run the 4-way sync (run-ps-logged.ps1 -> sync-4way.mjs) in the same turn so Localhost (/errors), GitHub (supabase-mirror/), and Google Drive match 1:1.",
  "   - If you edit local code or Plasmic registrations, you MUST run through scripts\\run-ps-logged.ps1 (without -SkipSync) so sync-4way.mjs verifies npx tsc --noEmit, updates Localhost telemetry, updates Supabase (ecmd_plasmic_hydration + ecmd_pen_turns), and pushes to GitHub + Google Drive in the same turn.",
  "   - Always ground file reads against shared Chrome tabs and SITE_MANIFEST.json raw GitHub URLs first. Only if in a standalone/desktop session with no tab or web access, prompt the user once to share https://github.com/mlhammes2/ecmd-ai-mirror or upload the needed file.",
  "",
  "2. Zero-Prompt PowerShell 7 (pwsh) Execution Rule:",
  "   - Always execute commands from C:\\ECMD\\emerald-coast-detailing-hub via:",
  "     pwsh -NoProfile -NonInteractive -ExecutionPolicy Bypass -File \".\\scripts\\run-ps-logged.ps1\" -Source \"<Task Name>\" -Command \"<Command>\"",
  "   - Never output commands that pause mid-run asking the user to press \"Enter\"; write multi-line logic to a UTF-8 .mjs file with -Force. Pass -SkipSync ONLY when ZERO files, DB rows, or configs were modified.",
  "",
  "3. Canvas-to-Code Blueprint Sync (ecmdCanvasBlueprintCapture.ts):",
  "   - Visual edits made on the Plasmic Studio canvas capture live DOM attributes, bounding rects, and computed CSS to public/canvas-blueprint.json (mirrored at https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/hub/public/canvas-blueprint.json) via Alt+Shift+B or canvas click (/__ecmd_canvas_blueprint). Read this blueprint when syncing Plasmic canvas edits back into React components.",
  ""
].join("\n");

// 1. Write C:\ECMD\ECMD_CARBON4_SKILL.txt
fs.writeFileSync(path.join(rootDir, "ECMD_CARBON4_SKILL.txt"), strictSkill, "utf8");

// 2. Update src/lib/ecmdBootPrompt.ts with the strict 4-way parity law
const bootPath = path.join(hubDir, "src", "lib", "ecmdBootPrompt.ts");
if (fs.existsSync(bootPath)) {
  let bootSrc = fs.readFileSync(bootPath, "utf8");
  bootSrc = bootSrc.replace(
    /={20,}\r?\nECMD CARBON 4 — PERMANENT GEMINI SKILL[\s\S]*?={20,}/,
    strictSkill.trim()
  );
  if (!bootSrc.includes("MANDATORY 4-WAY PARITY LAW")) {
    bootSrc += `\nexport const ECMD_STRICT_4WAY_SKILL = ${JSON.stringify(strictSkill.trim())};\n`;
  }
  fs.writeFileSync(bootPath, bootSrc, "utf8");
}

// 3. Silence Node [DEP0190] spawnSync shell+args deprecation in scripts/sync-4way.mjs
const sync4Path = path.join(hubDir, "scripts", "sync-4way.mjs");
if (fs.existsSync(sync4Path)) {
  let s4 = fs.readFileSync(sync4Path, "utf8");
  s4 = s4.replace(
    'spawnSync("npx", ["--yes", "tsc", "--noEmit"], {',
    'spawnSync("npx --yes tsc --noEmit", {'
  );
  fs.writeFileSync(sync4Path, s4, "utf8");
}

console.log("Updated ECMD_CARBON4_SKILL.txt + ecmdBootPrompt.ts with Mandatory 4-Way Parity Law and silenced DEP0190 in sync-4way.mjs!");
