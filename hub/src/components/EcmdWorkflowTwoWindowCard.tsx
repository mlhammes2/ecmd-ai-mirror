import React, { useState } from "react";

export const TWO_WINDOW_BOOTUP_PROTOCOL = `=== ECMD 4-HUB SYNC & ZERO-WAIT AI VISIBILITY PROTOCOL ===
1. 4-POINT AUTOMATIC SYNC (scripts/run-ps-logged.ps1):
   - Every verified code write runs npx tsc --noEmit first. When tscClean === true, it syncs all 4 hubs:
     (A) Local C:\\ Drive (emerald-coast-detailing-hub + public/architecture-index.json + public/domain-bundles/*.txt)
     (B) Supabase (lvynkeuceiqxafgpgdvs: 57 tables, catalog CSVs, Plasmic hydration, TURN-XXX telemetry)
     (C) GitHub Public Scrubbed Mirror (mlhammes2/ecmd-ai-mirror with secret redaction)
     (D) Google Drive Desktop (G:\\My Drive\\ECMD AI Reference\\Domain_Code_Bundles\\*.txt)

2. 3-LAYER ZERO-WAIT AI CODE & DB VISIBILITY (No PERMISSION_DENIED or Indexing Lag):
   - LAYER 1 (0ms Chrome Tab Grounding on /workflow & /errors):
     * #ecmd-architecture-index-json -> Maps all Hub .tsx/.ts files, Plasmic components, #elementIds & DB tables across 9 functional brains.
     * #ecmd-unified-errors-json -> Compiler/TSC, Desktop/Tablet/Mobile Canvas, and Runtime JS errors.
     * #ecmd-supabase-live-json -> Live 57-table directory, row counts, RLS status & latest TURN history.
     * #ecmd-active-brain-source -> Click "Load Source for AI" on any Brain in the Master Brain Index panel to expose 100% of that domain's .tsx source directly in the page DOM in 0ms!
   - LAYER 2 (<0.3s Window 1 Read-Only Scout — agy / Fast Model):
     * Use scripts/ps-scout.ps1 to search keywords or stream exact .tsx files / Supabase table snapshots into /powershell-results.json WITHOUT triggering 4-Way Sync:
       pwsh -File .\\scripts\\ps-scout.ps1 -Search "keyword"
       pwsh -File .\\scripts\\ps-scout.ps1 -Files "src/components/MyFile.tsx"
       pwsh -File .\\scripts\\ps-scout.ps1 -SupabaseTable "ecmd_whats_included"
   - LAYER 3 (Window 2 Builder Execution — C:\\ECMD\\emerald-coast-detailing-hub>):
     * Paste Chrome Gemini's complete run-ps-logged.ps1 patch into Window 2 to write pure .tsx/.ts/.md files, verify TypeScript, and push to all 4 hubs.`;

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
      data-ecmd-bootup-protocol="four-hub-zero-wait-v2"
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
            SAVED BOOT-UP WORKFLOW (V2)
          </span>
          <h3 style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: "#F8FAFC" }}>
            4-Hub Sync &amp; 3-Layer Zero-Wait AI Visibility (0ms DOM Bundles + agy Scout + Gemini Builder)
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
          {copied ? "✓ Copied Boot-Up Protocol" : "📋 Copy Boot-Up Rules"}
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
