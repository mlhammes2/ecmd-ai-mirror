import React, { useState } from "react";
import { ECMD_SIDEBAR_BOOT_PROMPT as CORE_BOOT_PROMPT } from "../lib/ecmdBootPrompt";

export const TWO_WINDOW_BOOTUP_PROTOCOL = `=== ECMD PERSISTENT /errors BOOT-UP & ZERO-ROADBLOCK PROTOCOL (V3) ===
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
         pwsh -File .\\scripts\\ps-scout.ps1 -Search "keyword"
         pwsh -File .\\scripts\\ps-scout.ps1 -Files "src/components/MyFile.tsx"
         pwsh -File .\\scripts\\ps-scout.ps1 -SupabaseTable "ecmd_whats_included"

3. WINDOW 2 BUILDER & 4-WAY SYNC (C:\\ECMD\\emerald-coast-detailing-hub>):
   - Paste Chrome Gemini's scripts/run-ps-logged.ps1 block into Window 2.
   - Runs npx tsc --noEmit first; when tscClean === true, syncs Local C:\\ Drive + Supabase + GitHub (+ GitHub Pages https://mlhammes2.github.io/ecmd-ai-mirror/) + Google Drive!`;

export function EcmdWorkflowTwoWindowCard() {
  const [copiedRules, setCopiedRules] = useState(false);
  const [copiedFull, setCopiedFull] = useState(false);
  const [expandedPrompt, setExpandedPrompt] = useState(false);

  const combinedBootPrompt = CORE_BOOT_PROMPT
    ? CORE_BOOT_PROMPT + "\n\n" + TWO_WINDOW_BOOTUP_PROTOCOL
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
