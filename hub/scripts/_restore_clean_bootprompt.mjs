import fs from "node:fs";
import path from "node:path";

const hubFile = "C:\\ECMD\\emerald-coast-detailing-hub\\src\\lib\\ecmdBootPrompt.ts";
const mirrorBackup = "C:\\ECMD\\.ai-mirror\\hub\\src\\lib\\ecmdBootPrompt.ts";

if (fs.existsSync(mirrorBackup)) {
  fs.copyFileSync(mirrorBackup, hubFile);
  console.log("Restored clean TURN-093 ecmdBootPrompt.ts from C:\\ECMD\\.ai-mirror!");
} else {
  throw new Error("Mirror backup not found at " + mirrorBackup);
}

// Safely append the 0ms Architecture Index instruction at module export level without touching internal quotes
let src = fs.readFileSync(hubFile, "utf8");
if (!src.includes("ecmd-architecture-index-json")) {
  const extraLine =
    "\nexport const ECMD_ARCH_INDEX_BOOT_NOTE = " +
    JSON.stringify(
      "0ms Master Architecture & Brain Index: Read #ecmd-architecture-index-json on /workflow and /errors to locate every Hub file, Wix legacy file, Plasmic component, and Supabase table by domain brain; use scripts/ps-scout.ps1 in Window 1 for read-only file/table dumps."
    ) +
    ";\n";
  fs.writeFileSync(hubFile, src.trimEnd() + extraLine, "utf8");
  console.log("Appended quote-safe ECMD_ARCH_INDEX_BOOT_NOTE to src/lib/ecmdBootPrompt.ts!");
}
