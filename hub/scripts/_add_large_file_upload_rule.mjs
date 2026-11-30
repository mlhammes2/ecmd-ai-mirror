import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// 1. Update TWO_WINDOW_BOOTUP_PROTOCOL in EcmdWorkflowTwoWindowCard.tsx
const cardPath = path.join(srcDir, "components", "EcmdWorkflowTwoWindowCard.tsx");
if (fs.existsSync(cardPath)) {
  let cardSrc = fs.readFileSync(cardPath, "utf8");
  const ruleLine =
    "   - Large or Multi-File Reads First: When inspecting large files or multiple files at once, locate and attach/upload the files directly instead of running PowerShell commands to dump them.";

  if (!cardSrc.includes("Large or Multi-File Reads First:")) {
    cardSrc = cardSrc.replace(
      "   - (B) Window 1 Read-Only Scout (agy / Fast Model, <0.3s, no 4-Way Sync):",
      ruleLine + "\n   - (B) Window 1 Read-Only Scout (agy / Fast Model, <0.3s, no 4-Way Sync):"
    );
    fs.writeFileSync(cardPath, cardSrc, "utf8");
    console.log("Updated EcmdWorkflowTwoWindowCard.tsx with large/multi-file upload rule.");
  }
}

// 2. Update ECMD_ARCH_INDEX_BOOT_NOTE in ecmdBootPrompt.ts
const bootPromptPath = path.join(srcDir, "lib", "ecmdBootPrompt.ts");
if (fs.existsSync(bootPromptPath)) {
  let bp = fs.readFileSync(bootPromptPath, "utf8");
  const updatedNote =
    "0ms 4-Hub Architecture & Source Loader: Read #ecmd-architecture-index-json on /workflow and /errors in 0ms. For large files or multiple files, find and upload/attach them directly instead of running PowerShell. For smaller targeted lookups, click 'Load Source for AI' (#ecmd-active-brain-source) or run Window 1 Scout (pwsh -File .\\scripts\\ps-scout.ps1 -Files '<path>' or -SupabaseTable '<table>'). Pure .tsx/.ts/.md files stay untouched and sync across Localhost + Supabase + GitHub + Google Drive.";
  if (bp.includes("export const ECMD_ARCH_INDEX_BOOT_NOTE =")) {
    bp = bp.replace(
      /export const ECMD_ARCH_INDEX_BOOT_NOTE = [^\n]+;/,
      "export const ECMD_ARCH_INDEX_BOOT_NOTE = " + JSON.stringify(updatedNote) + ";"
    );
  } else {
    bp = bp.trimEnd() + "\nexport const ECMD_ARCH_INDEX_BOOT_NOTE = " + JSON.stringify(updatedNote) + ";\n";
  }
  fs.writeFileSync(bootPromptPath, bp, "utf8");
  console.log("Updated src/lib/ecmdBootPrompt.ts.");
}
