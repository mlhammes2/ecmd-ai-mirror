import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// 1. Update EcmdWorkflowTwoWindowCard.tsx with complete 4-Hub + 3-Layer Visibility Boot-Up Rules
const cardCompPath = path.join(srcDir, "components", "EcmdWorkflowTwoWindowCard.tsx");
const updatedCardCode = `import React, { useState } from "react";

export const TWO_WINDOW_BOOTUP_PROTOCOL = \`=== ECMD 4-HUB SYNC & ZERO-WAIT AI VISIBILITY PROTOCOL ===
1. 4-POINT AUTOMATIC SYNC (scripts/run-ps-logged.ps1):
   - Every verified code write runs npx tsc --noEmit first. When tscClean === true, it syncs all 4 hubs:
     (A) Local C:\\\\ Drive (emerald-coast-detailing-hub + public/architecture-index.json + public/domain-bundles/*.txt)
     (B) Supabase (lvynkeuceiqxafgpgdvs: 57 tables, catalog CSVs, Plasmic hydration, TURN-XXX telemetry)
     (C) GitHub Public Scrubbed Mirror (mlhammes2/ecmd-ai-mirror with secret redaction)
     (D) Google Drive Desktop (G:\\\\My Drive\\\\ECMD AI Reference\\\\Domain_Code_Bundles\\\\*.txt)

2. 3-LAYER ZERO-WAIT AI CODE & DB VISIBILITY (No PERMISSION_DENIED or Indexing Lag):
   - LAYER 1 (0ms Chrome Tab Grounding on /workflow & /errors):
     * #ecmd-architecture-index-json -> Maps all Hub .tsx/.ts files, Plasmic components, #elementIds & DB tables across 9 functional brains.
     * #ecmd-unified-errors-json -> Compiler/TSC, Desktop/Tablet/Mobile Canvas, and Runtime JS errors.
     * #ecmd-supabase-live-json -> Live 57-table directory, row counts, RLS status & latest TURN history.
     * #ecmd-active-brain-source -> Click "Load Source for AI" on any Brain in the Master Brain Index panel to expose 100% of that domain's .tsx source directly in the page DOM in 0ms!
   - LAYER 2 (<0.3s Window 1 Read-Only Scout — agy / Fast Model):
     * Use scripts/ps-scout.ps1 to search keywords or stream exact .tsx files / Supabase table snapshots into /powershell-results.json WITHOUT triggering 4-Way Sync:
       pwsh -File .\\\\scripts\\\\ps-scout.ps1 -Search "keyword"
       pwsh -File .\\\\scripts\\\\ps-scout.ps1 -Files "src/components/MyFile.tsx"
       pwsh -File .\\\\scripts\\\\ps-scout.ps1 -SupabaseTable "ecmd_whats_included"
   - LAYER 3 (Window 2 Builder Execution — C:\\\\ECMD\\\\emerald-coast-detailing-hub>):
     * Paste Chrome Gemini's complete run-ps-logged.ps1 patch into Window 2 to write pure .tsx/.ts/.md files, verify TypeScript, and push to all 4 hubs.\`;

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
`;
fs.writeFileSync(cardCompPath, updatedCardCode, "utf8");

// 2. Upgrade EcmdArchitectureIndexPanel.tsx with 1-Click "Load Brain Source for AI (0ms)" (#ecmd-active-brain-source)
const panelPath = path.join(srcDir, "components", "EcmdArchitectureIndexPanel.tsx");
const updatedPanelCode = `import React, { useEffect, useMemo, useState } from "react";

interface HubFileEntry {
  path: string;
  lines: number;
  exports?: string[];
  tables?: string[];
  domIds?: string[];
}

interface DomainBrainEntry {
  title: string;
  hubFiles: HubFileEntry[];
  wixLegacyFiles: string[];
  supabaseTables: string[];
}

interface ArchitectureIndexData {
  schemaVersion: string;
  generatedAt: string;
  scoutUsageHint: string;
  summary: {
    totalHubFiles: number;
    registeredPlasmicComponents: number;
    mappedSupabaseTables: number;
    keyScriptsCount: number;
  };
  routes: Array<{ route: string; component: string }>;
  plasmicComponents: Array<{ symbol: string; name: string; displayName: string; importPath: string }>;
  keyScripts: string[];
  domains: Record<string, DomainBrainEntry>;
}

export function EcmdArchitectureIndexPanel() {
  const [data, setData] = useState<ArchitectureIndexData | null>(null);
  const [activeDomain, setActiveDomain] = useState<string>("all");
  const [query, setQuery] = useState<string>("");
  const [copiedJson, setCopiedJson] = useState<boolean>(false);
  const [showRawJson, setShowRawJson] = useState<boolean>(false);
  const [loadedBrainKey, setLoadedBrainKey] = useState<string>("");
  const [loadedBrainText, setLoadedBrainText] = useState<string>("");

  const loadIndex = async () => {
    try {
      const res = await fetch("/architecture-index.json?t=" + Date.now());
      if (res.ok) {
        const json = (await res.json()) as ArchitectureIndexData;
        setData(json);
      }
    } catch {}
  };

  const loadBrainBundle = async (bundleKey: string) => {
    if (loadedBrainKey === bundleKey) {
      setLoadedBrainKey("");
      setLoadedBrainText("");
      return;
    }
    try {
      const fileName = bundleKey === "SUPABASE_MIRROR" ? "ECMD_BRAIN_SUPABASE_MIRROR.txt" : \`ECMD_BRAIN_\${bundleKey}.txt\`;
      const res = await fetch(\`/domain-bundles/\${fileName}?t=\${Date.now()}\`);
      if (res.ok) {
        const txt = await res.text();
        setLoadedBrainKey(bundleKey);
        setLoadedBrainText(txt);
      }
    } catch {}
  };

  useEffect(() => {
    void loadIndex();
  }, []);

  const rawJsonString = useMemo(() => (data ? JSON.stringify(data, null, 2) : "{}"), [data]);

  const filteredDomains = useMemo(() => {
    if (!data?.domains) return [];
    const q = query.trim().toLowerCase();
    return Object.entries(data.domains)
      .filter(([key]) => activeDomain === "all" || key === activeDomain)
      .map(([key, dom]) => {
        if (!q) return { key, ...dom };
        const hubFiles = dom.hubFiles.filter(
          (f) =>
            f.path.toLowerCase().includes(q) ||
            (f.exports || []).some((e) => e.toLowerCase().includes(q)) ||
            (f.tables || []).some((t) => t.toLowerCase().includes(q)) ||
            (f.domIds || []).some((d) => d.toLowerCase().includes(q))
        );
        const wixLegacyFiles = dom.wixLegacyFiles.filter((w) => w.toLowerCase().includes(q));
        const supabaseTables = dom.supabaseTables.filter((t) => t.toLowerCase().includes(q));
        return { key, title: dom.title, hubFiles, wixLegacyFiles, supabaseTables };
      })
      .filter((d) => d.hubFiles.length > 0 || d.wixLegacyFiles.length > 0 || d.supabaseTables.length > 0);
  }, [data, activeDomain, query]);

  const copyJson = () => {
    navigator.clipboard?.writeText(rawJsonString);
    setCopiedJson(true);
    setTimeout(() => setCopiedJson(false), 2000);
  };

  return (
    <section
      id="ecmd-architecture-index-section"
      data-ecmd-arch-index="live-0ms"
      style={{
        margin: "20px auto",
        maxWidth: "1180px",
        padding: "16px 20px",
        borderRadius: "12px",
        border: "1px solid rgba(56, 189, 248, 0.35)",
        background: "rgba(15, 23, 42, 0.90)",
        color: "#F8FAFC",
        fontFamily: "Inter, system-ui, sans-serif",
        boxShadow: "0 14px 34px rgba(2, 6, 23, 0.45)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "10px", flexWrap: "wrap", marginBottom: "10px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          <span style={{ fontSize: "10.5px", fontWeight: 800, padding: "2px 8px", borderRadius: "999px", background: "rgba(56, 189, 248, 0.18)", color: "#7DD3FC", letterSpacing: "0.04em" }}>
            0ms MASTER BRAIN INDEX + SOURCE LOADER
          </span>
          <h3 style={{ margin: 0, fontSize: "15px", fontWeight: 700, color: "#F8FAFC" }}>
            Domain &amp; Engine Architecture Map
          </h3>
          {data && (
            <span style={{ fontSize: "11px", color: "#94A3B8" }}>
              {data.summary.totalHubFiles} Hub files · {data.summary.registeredPlasmicComponents} Plasmic components · {data.summary.mappedSupabaseTables} DB tables
            </span>
          )}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => void loadBrainBundle("SUPABASE_MIRROR")}
            style={{
              padding: "5px 10px",
              borderRadius: "6px",
              border: loadedBrainKey === "SUPABASE_MIRROR" ? "1px solid #10B981" : "1px solid #334155",
              background: loadedBrainKey === "SUPABASE_MIRROR" ? "rgba(16, 185, 129, 0.22)" : "#1E293B",
              color: "#5EEAD4",
              fontSize: "11.5px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {loadedBrainKey === "SUPABASE_MIRROR" ? "✓ DB Schemas Exposed to AI" : "🗄️ Expose DB Schemas to AI"}
          </button>
          <button
            type="button"
            onClick={() => void loadIndex()}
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
            ↻ Refresh
          </button>
          <button
            type="button"
            onClick={() => setShowRawJson((v) => !v)}
            style={{
              padding: "5px 10px",
              borderRadius: "6px",
              border: "1px solid #334155",
              background: showRawJson ? "rgba(56, 189, 248, 0.18)" : "#1E293B",
              color: "#7DD3FC",
              fontSize: "11.5px",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            {showRawJson ? "Hide Index JSON" : "View Index JSON"}
          </button>
          <button
            type="button"
            onClick={copyJson}
            style={{
              padding: "5px 11px",
              borderRadius: "6px",
              border: "1px solid rgba(56, 189, 248, 0.45)",
              background: copiedJson ? "rgba(16, 185, 129, 0.25)" : "rgba(14, 165, 233, 0.18)",
              color: "#7DD3FC",
              fontSize: "11.5px",
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {copiedJson ? "✓ Copied JSON" : "📋 Copy Index JSON"}
          </button>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "12px" }}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter files, components, functions, #elementIds, or ecmd_* tables (e.g. calendar, checkout, payroll, steel)..."
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "7px 11px",
            borderRadius: "7px",
            border: "1px solid #334155",
            background: "#020617",
            color: "#F8FAFC",
            fontSize: "12px",
            outline: "none",
          }}
        />
        {data?.domains && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: "5px" }}>
            <button
              type="button"
              onClick={() => setActiveDomain("all")}
              style={{
                padding: "3px 9px",
                borderRadius: "999px",
                border: activeDomain === "all" ? "1px solid #38BDF8" : "1px solid #334155",
                background: activeDomain === "all" ? "rgba(56, 189, 248, 0.18)" : "#0F172A",
                color: activeDomain === "all" ? "#7DD3FC" : "#94A3B8",
                fontSize: "11px",
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              All Brains ({Object.keys(data.domains).length})
            </button>
            {Object.entries(data.domains).map(([k, d]) => {
              const isAct = activeDomain === k;
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => setActiveDomain(k)}
                  style={{
                    padding: "3px 9px",
                    borderRadius: "999px",
                    border: isAct ? "1px solid #38BDF8" : "1px solid #334155",
                    background: isAct ? "rgba(56, 189, 248, 0.18)" : "#0F172A",
                    color: isAct ? "#7DD3FC" : "#CBD5E1",
                    fontSize: "11px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {k} ({d.hubFiles.length})
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "10px" }}>
        {filteredDomains.map((dom) => {
          const isLoaded = loadedBrainKey === dom.key;
          return (
            <div
              key={dom.key}
              style={{
                padding: "10px 12px",
                borderRadius: "9px",
                border: isLoaded ? "1px solid #10B981" : "1px solid #1E293B",
                background: "#020617",
                display: "flex",
                flexDirection: "column",
                gap: "6px",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "6px" }}>
                <span style={{ fontSize: "11.5px", fontWeight: 800, color: "#5EEAD4" }}>{dom.title}</span>
                <button
                  type="button"
                  onClick={() => void loadBrainBundle(dom.key)}
                  title="Expose all .tsx/.ts source files in this domain directly into the page DOM (#ecmd-active-brain-source) for 0ms Gemini reading"
                  style={{
                    padding: "2px 7px",
                    borderRadius: "5px",
                    border: isLoaded ? "1px solid #10B981" : "1px solid #334155",
                    background: isLoaded ? "rgba(16, 185, 129, 0.22)" : "#0F172A",
                    color: isLoaded ? "#6EE7B7" : "#7DD3FC",
                    fontSize: "10px",
                    fontWeight: 700,
                    cursor: "pointer",
                    flexShrink: 0,
                  }}
                >
                  {isLoaded ? "✓ Source Exposed (0ms)" : "Load Source for AI"}
                </button>
              </div>
              <div style={{ fontSize: "11px", color: "#CBD5E1", display: "flex", flexDirection: "column", gap: "3px", maxHeight: "155px", overflowY: "auto" }}>
                {dom.hubFiles.map((f) => (
                  <div key={f.path} style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", fontSize: "10.5px", lineHeight: 1.35 }}>
                    <span style={{ color: "#E2E8F0" }}>{f.path}</span>{" "}
                    <span style={{ color: "#64748B" }}>({f.lines}L)</span>
                    {f.exports && f.exports.length > 0 && (
                      <span style={{ color: "#38BDF8" }}> [{f.exports.slice(0, 3).join(", ")}]</span>
                    )}
                  </div>
                ))}
              </div>
              {dom.supabaseTables.length > 0 && (
                <div style={{ fontSize: "10px", color: "#94A3B8", borderTop: "1px dashed #1E293B", paddingTop: "4px" }}>
                  <b style={{ color: "#7DD3FC" }}>DB Tables:</b> {dom.supabaseTables.join(", ")}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {loadedBrainText && (
        <div style={{ marginTop: "12px" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
            <span style={{ fontSize: "11.5px", fontWeight: 700, color: "#6EE7B7" }}>
              ✓ Active 0ms Source Exposed to Chrome Gemini: {loadedBrainKey} ({Math.round(loadedBrainText.length / 1024)} KB)
            </span>
            <button
              type="button"
              onClick={() => { setLoadedBrainKey(""); setLoadedBrainText(""); }}
              style={{ padding: "2px 8px", borderRadius: "5px", border: "1px solid #334155", background: "#1E293B", color: "#CBD5E1", fontSize: "10.5px", cursor: "pointer" }}
            >
              Close Source View
            </button>
          </div>
          <pre
            id="ecmd-active-brain-source"
            style={{
              maxHeight: "360px",
              overflow: "auto",
              padding: "12px",
              borderRadius: "8px",
              background: "#020617",
              border: "1px solid rgba(16, 185, 129, 0.4)",
              color: "#CBD5E1",
              fontSize: "11px",
              fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
              whiteSpace: "pre-wrap",
            }}
          >
            {loadedBrainText}
          </pre>
        </div>
      )}

      <pre
        id="ecmd-architecture-index-json"
        style={{
          marginTop: showRawJson ? "12px" : "0px",
          maxHeight: showRawJson ? "420px" : "1px",
          opacity: showRawJson ? 1 : 0.01,
          overflow: showRawJson ? "auto" : "hidden",
          padding: showRawJson ? "12px" : "0px",
          borderRadius: "8px",
          background: "#020617",
          border: showRawJson ? "1px solid #1E293B" : "none",
          color: "#CBD5E1",
          fontSize: "11px",
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
          whiteSpace: "pre-wrap",
        }}
      >
        {rawJsonString}
      </pre>
    </section>
  );
}

export default EcmdArchitectureIndexPanel;
`;
fs.writeFileSync(panelPath, updatedPanelCode, "utf8");

// 3. Update ecmdBootPrompt.ts safely using JSON.stringify
const bootPromptPath = path.join(srcDir, "lib", "ecmdBootPrompt.ts");
if (fs.existsSync(bootPromptPath)) {
  let bp = fs.readFileSync(bootPromptPath, "utf8");
  const updatedNote =
    "0ms 4-Hub Architecture & Source Loader: Read #ecmd-architecture-index-json on /workflow and /errors in 0ms. For full .tsx source or DB schemas with zero wait, click 'Load Source for AI' (#ecmd-active-brain-source) on any domain brain or run Window 1 Scout (pwsh -File .\\scripts\\ps-scout.ps1 -Files '<path>' or -SupabaseTable '<table>'). Pure .tsx/.ts/.md files stay untouched and sync across Localhost + Supabase + GitHub + Google Drive.";
  if (bp.includes("export const ECMD_ARCH_INDEX_BOOT_NOTE =")) {
    bp = bp.replace(
      /export const ECMD_ARCH_INDEX_BOOT_NOTE = [^\n]+;/,
      "export const ECMD_ARCH_INDEX_BOOT_NOTE = " + JSON.stringify(updatedNote) + ";"
    );
  } else {
    bp = bp.trimEnd() + "\nexport const ECMD_ARCH_INDEX_BOOT_NOTE = " + JSON.stringify(updatedNote) + ";\n";
  }
  fs.writeFileSync(bootPromptPath, bp, "utf8");
}

console.log("Updated Boot-Up V2 + 1-Click 0ms Brain Source Loader!");
