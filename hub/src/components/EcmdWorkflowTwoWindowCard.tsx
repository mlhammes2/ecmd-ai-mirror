import { EcmdArchitectureIndexPanel } from "./EcmdArchitectureIndexPanel";
import React, { useState } from "react";

export const TWO_WINDOW_BOOTUP_PROTOCOL = `=== ECMD 2-WINDOW LOW-TURN AI PROTOCOL ===
1. WINDOW 1 — READ-ONLY SCOUT (agy / Low-Cost Fast Model):
   - Use ONLY for keyword search, file discovery, and dumping file/Supabase mirror contents into /powershell-results.json via scripts/ps-scout.ps1 (takes <0.3s, does NOT trigger 4-Way Sync or bump TURN-XXX).
   - Keyword search:
     pwsh -File .\\scripts\\ps-scout.ps1 -Search "keyword"
   - Dump specific Hub files for Chrome Gemini to read on http://localhost:8080/errors:
     pwsh -File .\\scripts\\ps-scout.ps1 -Files "src/components/MyFile.tsx","src/plasmic-init.ts"
   - Dump Supabase table schema + snapshot from C:\\ECMD\\.ai-mirror\\supabase-mirror:
     pwsh -File .\\scripts\\ps-scout.ps1 -SupabaseTable "ecmd_whats_included"

2. CHROME GEMINI SIDEBAR (High-Reasoning Builder):
   - Reads http://localhost:8080/errors in 0ms:
     * PowerShell Errors & Terminal Output (/powershell-results.json) -> Scout file dumps & last run logs
     * #ecmd-unified-errors-json -> TSC, Desktop/Tablet/Mobile Canvas, and Runtime JS errors
     * #ecmd-supabase-live-json -> Live 57-table inventory, row counts, RLS flags & latest TURN status (use ps-scout.ps1 -SupabaseTable for full SQL/row snapshots)
   - Writes complete TypeScript/Node patches wrapped in scripts/run-ps-logged.ps1.

3. WINDOW 2 — HUB EXECUTION & 4-WAY SYNC (C:\\ECMD\\emerald-coast-detailing-hub>):
   - Paste Gemini's run-ps-logged.ps1 block here.
   - Automatically runs npx tsc --noEmit verification first; when tscClean is true, executes full 4-Way Sync across Local C:\\ Drive + Supabase + GitHub (ecmd-ai-mirror) + Google Drive!`;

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
      <EcmdArchitectureIndexPanel />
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
