import fs from "node:fs";
import path from "node:path";

const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubDir, "src");

function walkTsx(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkTsx(full, acc);
    else if (/\.(tsx|ts)$/.test(entry.name)) acc.push(full);
  }
  return acc;
}

const allFiles = walkTsx(srcDir);

// Find the /workflow page component (checks App.tsx routes first, then Workflow* filenames / headings)
const appPath = path.join(srcDir, "App.tsx");
let workflowFile = null;

if (fs.existsSync(appPath)) {
  const appSrc = fs.readFileSync(appPath, "utf8");
  const routeMatch =
    appSrc.match(/path=["']\/workflow["'][^>]*element=\{<([A-Za-z0-9_]+)/) ||
    appSrc.match(/path:\s*["']\/workflow["'][\s\S]{0,160}?([A-Za-z0-9_]+Page|[A-Za-z0-9_]*Workflow[A-Za-z0-9_]*)/);
  if (routeMatch && routeMatch[1]) {
    const compName = routeMatch[1];
    const impMatch = appSrc.match(new RegExp(`import\\s+[^;]*${compName}[^;]*from\\s+["']([^"']+)["']`));
    if (impMatch && impMatch[1]) {
      const rel = impMatch[1].replace(/^\.\//, "");
      for (const ext of [".tsx", ".ts", "/index.tsx"]) {
        const cand = path.join(srcDir, rel.endsWith(".tsx") || rel.endsWith(".ts") ? rel : rel + ext);
        if (fs.existsSync(cand)) {
          workflowFile = cand;
          break;
        }
      }
    }
  }
}

if (!workflowFile) {
  workflowFile =
    allFiles.find((f) => /workflow/i.test(path.basename(f))) ||
    allFiles.find((f) => {
      const txt = fs.readFileSync(f, "utf8");
      return txt.includes("Workflow & Boot-Up") && (txt.includes("<main") || txt.includes("export default") || txt.includes("export function"));
    });
}

if (!workflowFile) {
  throw new Error("Could not locate /workflow source component in src/");
}

console.log("Found /workflow component:", path.relative(hubDir, workflowFile));

// Create a clean, self-contained WorkflowScoutCard component imported into /workflow
// so we never break existing JSX layout or copy buttons on /workflow!
const cardCompPath = path.join(srcDir, "components", "EcmdWorkflowTwoWindowCard.tsx");
const cardCompCode = `import React, { useState } from "react";

export const TWO_WINDOW_BOOTUP_PROTOCOL = \`=== ECMD 2-WINDOW LOW-TURN AI PROTOCOL ===
1. WINDOW 1 — READ-ONLY SCOUT (agy / Low-Cost Fast Model):
   - Use ONLY for keyword search, file discovery, and dumping file/Supabase mirror contents into /powershell-results.json via scripts/ps-scout.ps1 (takes <0.3s, does NOT trigger 4-Way Sync or bump TURN-XXX).
   - Keyword search:
     pwsh -File .\\\\scripts\\\\ps-scout.ps1 -Search "keyword"
   - Dump specific Hub files for Chrome Gemini to read on http://localhost:8080/errors:
     pwsh -File .\\\\scripts\\\\ps-scout.ps1 -Files "src/components/MyFile.tsx","src/plasmic-init.ts"
   - Dump Supabase table schema + snapshot from C:\\\\ECMD\\\\.ai-mirror\\\\supabase-mirror:
     pwsh -File .\\\\scripts\\\\ps-scout.ps1 -SupabaseTable "ecmd_whats_included"

2. CHROME GEMINI SIDEBAR (High-Reasoning Builder):
   - Reads http://localhost:8080/errors in 0ms:
     * PowerShell Errors & Terminal Output (/powershell-results.json) -> Scout file dumps & last run logs
     * #ecmd-unified-errors-json -> TSC, Desktop/Tablet/Mobile Canvas, and Runtime JS errors
     * #ecmd-supabase-live-json -> Live 57-table inventory, row counts, RLS flags & latest TURN status (use ps-scout.ps1 -SupabaseTable for full SQL/row snapshots)
   - Writes complete TypeScript/Node patches wrapped in scripts/run-ps-logged.ps1.

3. WINDOW 2 — HUB EXECUTION & 4-WAY SYNC (C:\\\\ECMD\\\\emerald-coast-detailing-hub>):
   - Paste Gemini's run-ps-logged.ps1 block here.
   - Automatically runs npx tsc --noEmit verification first; when tscClean is true, executes full 4-Way Sync across Local C:\\\\ Drive + Supabase + GitHub (ecmd-ai-mirror) + Google Drive!\`;

export function EcmdWorkflowTwoWindowCard() {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard?.writeText(TWO_WINDOW_BOOTUP_PROTOCOL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <section
      id="ecmd-two-window-scout-protocol"
      data-ecmd-bootup-protocol="two-window-scout-v1"
      style={{
        margin: "18px auto",
        maxWidth: "1180px",
        padding: "16px 20px",
        borderRadius: "12px",
        border: "1px solid rgba(20, 184, 166, 0.38)",
        background: "rgba(15, 23, 42, 0.88)",
        color: "#F8FAFC",
        fontFamily: "Inter, system-ui, sans-serif",
        boxShadow: "0 14px 34px rgba(2, 6, 23, 0.45)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px", flexWrap: "wrap", marginBottom: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <span style={{ fontSize: "10.5px", fontWeight: 800, padding: "2px 8px", borderRadius: "999px", background: "rgba(20, 184, 166, 0.18)", color: "#5EEAD4", letterSpacing: "0.04em" }}>
            SAVED BOOT-UP WORKFLOW
          </span>
          <h3 style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: "#F8FAFC" }}>
            2-Window Low-Turn Architecture (agy Read-Only Scout + Gemini Builder + 4-Way Sync)
          </h3>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          style={{
            padding: "6px 12px",
            borderRadius: "7px",
            border: "1px solid rgba(94, 234, 212, 0.45)",
            background: copied ? "rgba(16, 185, 129, 0.25)" : "rgba(20, 184, 166, 0.16)",
            color: "#5EEAD4",
            fontSize: "12px",
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          {copied ? "✓ Copied Boot-Up Protocol" : "📋 Copy 2-Window Boot-Up Rules"}
        </button>
      </div>

      <pre
        id="ecmd-two-window-bootup-json"
        style={{
          margin: 0,
          padding: "12px 14px",
          borderRadius: "8px",
          background: "#020617",
          border: "1px solid #1E293B",
          color: "#CBD5E1",
          fontSize: "11.5px",
          lineHeight: 1.55,
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          whiteSpace: "pre-wrap",
          overflowX: "auto",
        }}
      >
        {TWO_WINDOW_BOOTUP_PROTOCOL}
      </pre>
    </section>
  );
}

export default EcmdWorkflowTwoWindowCard;
`;
fs.writeFileSync(cardCompPath, cardCompCode, "utf8");

let wfSrc = fs.readFileSync(workflowFile, "utf8").replace(/\r\n/g, "\n");

if (!wfSrc.includes("EcmdWorkflowTwoWindowCard")) {
  // Compute relative import path from workflowFile to src/components/EcmdWorkflowTwoWindowCard
  let relImport = path
    .relative(path.dirname(workflowFile), path.join(srcDir, "components", "EcmdWorkflowTwoWindowCard"))
    .replace(/\\/g, "/");
  if (!relImport.startsWith(".")) relImport = "./" + relImport;

  wfSrc = `import { EcmdWorkflowTwoWindowCard, TWO_WINDOW_BOOTUP_PROTOCOL } from "${relImport}";\n` + wfSrc;

  // Also append TWO_WINDOW_BOOTUP_PROTOCOL into any existing bootup copy string if one exists, and mount <EcmdWorkflowTwoWindowCard /> near the top of the page!
  const mainOpenMatch = wfSrc.match(/<(main|div)\b[^>]*>/);
  if (!mainOpenMatch || mainOpenMatch.index === undefined) {
    throw new Error(`Could not find root JSX container in ${workflowFile}`);
  }
  const insertPos = mainOpenMatch.index + mainOpenMatch[0].length;
  wfSrc =
    wfSrc.slice(0, insertPos) +
    "\n      <EcmdWorkflowTwoWindowCard />" +
    wfSrc.slice(insertPos);

  // Void reference so noUnusedLocals never complains even if not concatenated
  wfSrc += "\nvoid TWO_WINDOW_BOOTUP_PROTOCOL;\n";

  fs.writeFileSync(workflowFile, wfSrc, "utf8");
  console.log("Injected EcmdWorkflowTwoWindowCard into", path.relative(hubDir, workflowFile));
} else {
  console.log("EcmdWorkflowTwoWindowCard already mounted in", path.relative(hubDir, workflowFile));
}
