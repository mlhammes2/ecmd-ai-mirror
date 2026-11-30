import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");
const mirrorRoot = "C:\\ECMD\\.ai-mirror";

// ---------------------------------------------------------------------------
// 1. Write modern Node-24-clean GitHub Pages workflow to C:\ECMD\.ai-mirror
//    (eliminates the Node.js 20 deprecation warning & cuts build to ~20s)
// ---------------------------------------------------------------------------
const ghWorkflowDir = path.join(mirrorRoot, ".github", "workflows");
fs.mkdirSync(ghWorkflowDir, { recursive: true });
const pagesYml = `name: Deploy ECMD AI Mirror to GitHub Pages

on:
  push:
    branches: ["main"]
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: "pages"
  cancel-in-progress: true

env:
  FORCE_JAVASCRIPT_ACTIONS_TO_NODE24: "true"

jobs:
  deploy:
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v5

      - name: Setup Pages
        uses: actions/configure-pages@v5

      - name: Upload static mirror artifact
        uses: actions/upload-pages-artifact@v4
        with:
          path: "."

      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
`;
fs.writeFileSync(path.join(ghWorkflowDir, "pages.yml"), pagesYml, "utf8");
fs.writeFileSync(path.join(mirrorRoot, ".nojekyll"), "", "utf8");
console.log("Step 1: Wrote Node-24-clean .github/workflows/pages.yml + .nojekyll in C:\\ECMD\\.ai-mirror");

// Ensure any sync-ai-mirror script in scripts/ preserves .nojekyll and .github/workflows/pages.yml
const scriptsDir = path.join(hubRoot, "scripts");
for (const sf of fs.readdirSync(scriptsDir)) {
  if (/sync.*mirror/i.test(sf) && /\.(mjs|js|ts|ps1)$/.test(sf)) {
    console.log("Detected mirror sync script:", sf);
  }
}

// ---------------------------------------------------------------------------
// 2. Upgrade EcmdWorkflowTwoWindowCard.tsx so it embeds BOTH the full Boot Prompt
//    from ecmdBootPrompt.ts AND the 4-Hub / Local Browser-Agent / GitHub Pages rules,
//    kept visible right on /errors as a persistent 0ms reminder!
// ---------------------------------------------------------------------------
const bootPromptLibPath = path.join(srcDir, "lib", "ecmdBootPrompt.ts");
let bootExportIdent = "";
if (fs.existsSync(bootPromptLibPath)) {
  const bpSrc = fs.readFileSync(bootPromptLibPath, "utf8");
  const m = bpSrc.match(/export\s+const\s+([A-Za-z0-9_]+)\s*=/);
  if (m && m[1] && m[1] !== "ECMD_ARCH_INDEX_BOOT_NOTE") {
    bootExportIdent = m[1];
  }
}

const cardCompPath = path.join(srcDir, "components", "EcmdWorkflowTwoWindowCard.tsx");
const importBootLine = bootExportIdent
  ? `import { ${bootExportIdent} as CORE_BOOT_PROMPT } from "../lib/ecmdBootPrompt";\n`
  : `const CORE_BOOT_PROMPT = "";\n`;

const updatedCardCode = `import React, { useState } from "react";
${importBootLine}
export const TWO_WINDOW_BOOTUP_PROTOCOL = \`=== ECMD PERSISTENT /errors BOOT-UP & ZERO-ROADBLOCK PROTOCOL (V3) ===
1. PRIMARY HOME TAB (/errors — 99% Active Anchor):
   - Chrome Gemini reads ALL persistent state directly from http://localhost:8080/errors in 0ms on every turn:
     * #ecmd-bootup-reminder-json       -> Full Boot-Up Rules & Architecture Guardrails (never forgotten in long chats)
     * #ecmd-unified-errors-json        -> Compiler/TSC, Desktop/Tablet/Mobile Canvas, and Runtime JS errors
     * #ecmd-supabase-live-json         -> Live 57-table directory, row counts, RLS status & latest TURN history
     * #ecmd-architecture-index-json    -> Complete 9-brain map of Hub .tsx/.ts files, Plasmic components & DB tables
     * #ecmd-active-brain-source        -> Full .tsx source or DB schema bundle exposed in 0ms

2. HANDS-FREE CODE BROWSING (Bypassing Cloud Crawler PERMISSION_DENIED):
   - Google's cloud browsing tool blocks unindexed raw.githubusercontent.com & brand-new github.io URLs.
   - Instead, Chrome Gemini can ALWAYS inspect any file or table with ZERO roadblocks via:
     (A) Autonomous Local Browser Agent: Click "Load Source for AI" on any domain card below on /errors (or open http://localhost:8080/domain-bundles/ECMD_BRAIN_<domain>.txt) to read 100% of the .tsx code in 0ms.
     (B) Window 1 Read-Only Scout (agy / Fast Model, <0.3s, no 4-Way Sync):
         pwsh -File .\\\\scripts\\\\ps-scout.ps1 -Search "keyword"
         pwsh -File .\\\\scripts\\\\ps-scout.ps1 -Files "src/components/MyFile.tsx"
         pwsh -File .\\\\scripts\\\\ps-scout.ps1 -SupabaseTable "ecmd_whats_included"

3. WINDOW 2 BUILDER & 4-WAY SYNC (C:\\\\ECMD\\\\emerald-coast-detailing-hub>):
   - Paste Chrome Gemini's scripts/run-ps-logged.ps1 block into Window 2.
   - Runs npx tsc --noEmit first; when tscClean === true, syncs Local C:\\\\ Drive + Supabase + GitHub (+ GitHub Pages https://mlhammes2.github.io/ecmd-ai-mirror/) + Google Drive!\`;

export function EcmdWorkflowTwoWindowCard() {
  const [copiedRules, setCopiedRules] = useState(false);
  const [copiedFull, setCopiedFull] = useState(false);
  const [expandedPrompt, setExpandedPrompt] = useState(false);

  const combinedBootPrompt = CORE_BOOT_PROMPT
    ? CORE_BOOT_PROMPT + "\\n\\n" + TWO_WINDOW_BOOTUP_PROTOCOL
    : TWO_WINDOW_BOOTUP_PROTOCOL;

  const copyText = (txt: string, setFlag: (v: boolean) => void) => {
    navigator.clipboard?.writeText(txt);
    setFlag(true);
    setTimeout(() => setFlag(false), 2000);
  };

  return (
    <section
      id="ecmd-two-window-scout-protocol"
      data-ecmd-bootup-protocol="errors-anchored-v3"
      style={{
        margin: "16px auto",
        maxWidth: "1180px",
        padding: "14px 18px",
        borderRadius: "12px",
        border: "1px solid rgba(20, 184, 166, 0.42)",
        background: "rgba(15, 23, 42, 0.92)",
        color: "#F8FAFC",
        fontFamily: "Inter, system-ui, sans-serif",
        boxShadow: "0 12px 30px rgba(2, 6, 23, 0.42)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", flexWrap: "wrap", marginBottom: "8px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <span style={{ fontSize: "10.5px", fontWeight: 800, padding: "2px 8px", borderRadius: "999px", background: "rgba(20, 184, 166, 0.20)", color: "#5EEAD4", letterSpacing: "0.04em" }}>
            PERSISTENT 0ms BOOT-UP REMINDER
          </span>
          <h3 style={{ margin: 0, fontSize: "14.5px", fontWeight: 700, color: "#F8FAFC" }}>
            Boot-Up Rules &amp; 4-Hub Zero-Roadblock Workflow (Anchored on /errors)
          </h3>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => setExpandedPrompt((v) => !v)}
            style={{
              padding: "5px 10px",
              borderRadius: "6px",
              border: "1px solid #334155",
              background: "#1E293B",
              color: "#CBD5E1",
              fontSize: "11.5px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {expandedPrompt ? "Collapse Boot-Up Text" : "Expand Full Boot-Up Prompt"}
          </button>
          <button
            type="button"
            onClick={() => copyText(TWO_WINDOW_BOOTUP_PROTOCOL, setCopiedRules)}
            style={{
              padding: "5px 10px",
              borderRadius: "6px",
              border: "1px solid rgba(56, 189, 248, 0.4)",
              background: copiedRules ? "rgba(16, 185, 129, 0.25)" : "rgba(14, 165, 233, 0.16)",
              color: "#7DD3FC",
              fontSize: "11.5px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {copiedRules ? "✓ Copied V3 Rules" : "📋 Copy V3 Rules"}
          </button>
          <button
            type="button"
            onClick={() => copyText(combinedBootPrompt, setCopiedFull)}
            style={{
              padding: "5px 12px",
              borderRadius: "6px",
              border: "1px solid rgba(94, 234, 212, 0.5)",
              background: copiedFull ? "rgba(16, 185, 129, 0.28)" : "rgba(20, 184, 166, 0.20)",
              color: "#5EEAD4",
              fontSize: "11.5px",
              fontWeight: 800,
              cursor: "pointer",
            }}
          >
            {copiedFull ? "✓ Copied Complete Boot-Up!" : "🚀 Copy Complete Boot-Up Prompt"}
          </button>
        </div>
      </div>

      {/* Always present in DOM (#ecmd-bootup-reminder-json) so Chrome Gemini sees the full boot prompt on /errors even when collapsed visually! */}
      <pre
        id="ecmd-bootup-reminder-json"
        style={{
          margin: 0,
          maxHeight: expandedPrompt ? "420px" : "118px",
          overflow: "auto",
          padding: "10px 12px",
          borderRadius: "8px",
          background: "#020617",
          border: "1px solid #1E293B",
          color: "#CBD5E1",
          fontSize: "11px",
          lineHeight: 1.5,
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          whiteSpace: "pre-wrap",
        }}
      >
        {combinedBootPrompt}
      </pre>
    </section>
  );
}

export default EcmdWorkflowTwoWindowCard;
`;
fs.writeFileSync(cardCompPath, updatedCardCode, "utf8");
console.log("Step 2: Upgraded EcmdWorkflowTwoWindowCard.tsx with persistent #ecmd-bootup-reminder-json");

// ---------------------------------------------------------------------------
// 3. Locate the EXACT file rendering #ecmd-unified-errors-json on /errors
//    and mount BOTH <EcmdWorkflowTwoWindowCard /> (top) & <EcmdArchitectureIndexPanel /> (bottom)!
// ---------------------------------------------------------------------------
function walkTsx(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkTsx(full, acc);
    else if (/\.(tsx|ts)$/.test(entry.name)) acc.push(full);
  }
  return acc;
}

const allTsx = walkTsx(srcDir);
const realErrorsPage = allTsx.find((f) => {
  const txt = fs.readFileSync(f, "utf8");
  return txt.includes("ecmd-unified-errors-json") && txt.includes("UNIFIED FULL-STACK ERROR");
});

if (!realErrorsPage) {
  throw new Error("Could not find the /errors page component containing #ecmd-unified-errors-json!");
}

console.log("Found exact /errors page component:", path.relative(hubRoot, realErrorsPage));

let errSrc = fs.readFileSync(realErrorsPage, "utf8").replace(/\r\n/g, "\n");

let relCardImp = path
  .relative(path.dirname(realErrorsPage), path.join(srcDir, "components", "EcmdWorkflowTwoWindowCard"))
  .replace(/\\/g, "/");
if (!relCardImp.startsWith(".")) relCardImp = "./" + relCardImp;

let relArchImp = path
  .relative(path.dirname(realErrorsPage), path.join(srcDir, "components", "EcmdArchitectureIndexPanel"))
  .replace(/\\/g, "/");
if (!relArchImp.startsWith(".")) relArchImp = "./" + relArchImp;

if (!errSrc.includes("EcmdWorkflowTwoWindowCard")) {
  errSrc = `import { EcmdWorkflowTwoWindowCard } from "${relCardImp}";\n` + errSrc;
}
if (!errSrc.includes("EcmdArchitectureIndexPanel")) {
  errSrc = `import { EcmdArchitectureIndexPanel } from "${relArchImp}";\n` + errSrc;
}

// Mount EcmdWorkflowTwoWindowCard & EcmdArchitectureIndexPanel right after #ecmd-supabase-live-json (or before closing tag of the page)
if (!errSrc.includes("<EcmdWorkflowTwoWindowCard />")) {
  // Put Boot-Up card right near the top header of /errors, and Architecture Index at the bottom!
  const h2Anchor = "UNIFIED FULL-STACK ERROR & DIAGNOSTICS CENTER";
  const anchorIdx = errSrc.indexOf(h2Anchor);
  let mountedTop = false;
  if (anchorIdx !== -1) {
    // Walk backward to the opening <div or <section or <header right before UNIFIED FULL-STACK ERROR
    const beforeSlice = errSrc.slice(0, anchorIdx);
    const mainMatch = beforeSlice.match(/<main\b[^>]*>/);
    if (mainMatch && mainMatch.index !== undefined) {
      const pos = mainMatch.index + mainMatch[0].length;
      errSrc = errSrc.slice(0, pos) + "\n        <EcmdWorkflowTwoWindowCard />" + errSrc.slice(pos);
      mountedTop = true;
    }
  }

  const lastCloseMain = errSrc.lastIndexOf("</main>");
  if (lastCloseMain !== -1) {
    const injectBottom =
      (mountedTop ? "" : "        <EcmdWorkflowTwoWindowCard />\n") +
      "        <EcmdArchitectureIndexPanel />\n      ";
    errSrc = errSrc.slice(0, lastCloseMain) + injectBottom + errSrc.slice(lastCloseMain);
  } else {
    // Fallback: before the final </div> of the component return
    const lastDiv = errSrc.lastIndexOf("</div>");
    if (lastDiv !== -1) {
      const injectBottom =
        (mountedTop ? "" : "      <EcmdWorkflowTwoWindowCard />\n") +
        "      <EcmdArchitectureIndexPanel />\n    ";
      errSrc = errSrc.slice(0, lastDiv) + injectBottom + errSrc.slice(lastDiv);
    }
  }

  fs.writeFileSync(realErrorsPage, errSrc, "utf8");
  console.log("Step 3: Mounted Boot-Up Reminder Card + 0ms Master Brain Index directly onto", path.relative(hubRoot, realErrorsPage));
}

// Clean up accidental duplicate mount inside EcmdWorkflowTwoWindowCard or PsErrorsOnlyBox if PsErrorsOnlyBox shouldn't have it
const psBoxPath = path.join(srcDir, "components", "PsErrorsOnlyBox.tsx");
if (fs.existsSync(psBoxPath) && path.resolve(psBoxPath) !== path.resolve(realErrorsPage)) {
  let psSrc = fs.readFileSync(psBoxPath, "utf8");
  if (psSrc.includes("EcmdArchitectureIndexPanel")) {
    psSrc = psSrc
      .replace(/import\s+\{\s*EcmdArchitectureIndexPanel\s*\}\s+from\s+["'][^"']+["'];\r?\n?/g, "")
      .replace(/\s*<EcmdArchitectureIndexPanel\s*\/>\r?\n?/g, "\n");
    fs.writeFileSync(psBoxPath, psSrc, "utf8");
    console.log("Cleaned extra mount from PsErrorsOnlyBox.tsx");
  }
}

// Ensure run-ps-logged.ps1 or sync script keeps .github/workflows/pages.yml & .nojekyll in C:\ECMD\.ai-mirror before git commit!
const ensureMirrorFilesPath = path.join(hubRoot, "scripts", "ensure-gh-pages-workflow.mjs");
fs.writeFileSync(
  ensureMirrorFilesPath,
  `import fs from "node:fs";
import path from "node:path";
const mirrorRoot = "C:\\\\ECMD\\\\.ai-mirror";
const ghDir = path.join(mirrorRoot, ".github", "workflows");
fs.mkdirSync(ghDir, { recursive: true });
fs.writeFileSync(path.join(mirrorRoot, ".nojekyll"), "", "utf8");
fs.writeFileSync(path.join(ghDir, "pages.yml"), ${JSON.stringify(pagesYml)}, "utf8");
`,
  "utf8"
);
console.log("Step 4: Created scripts/ensure-gh-pages-workflow.mjs");
