import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Build scripts/build-supabase-micro-vault.mjs AND run it automatically
//    - Reads schema properly from tables_and_columns.json (handles object or array)
//    - Strips duplicate `raw_wix_data` echo so ALL 24+ safe tables (including
//      ecmd_service_packages, ecmd_whats_included, ecmd_external_ai_cms, etc.)
//      fit cleanly under ~85 KB total!
//    - Also writes public/wix-legacy-files/<safeName>.txt + index so any of the
//      106 legacy Wix .js files can be loaded on /errors in 1 click!
// ============================================================================
const builderScript = `import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\\\ECMD\\\\emerald-coast-detailing-hub";
const mirrorTablesDir = "C:\\\\ECMD\\\\.ai-mirror\\\\supabase-mirror\\\\tables";
const mirrorSchemaPath = "C:\\\\ECMD\\\\.ai-mirror\\\\supabase-mirror\\\\schema\\\\tables_and_columns.json";
const mirrorRunnerDir = "C:\\\\ECMD\\\\.ai-mirror\\\\runner";
const vaultOutPath = path.join(hubRoot, "public", "supabase-micro-vault.json");
const legacyOutDir = path.join(hubRoot, "public", "wix-legacy-vault");

const SKIP_HEAVY_MIRROR_TABLES = new Set([
  "ecmd_wix_legacy_vault",
  "ecmd_files_mirror",
  "ecmd_site_blueprints",
  "ecmd_wix_code_and_blueprints",
  "ecmd_codebase",
  "ecmd_brain",
  "ecmd_pen_turns",
  "ecmd_bridge_logs",
  "ecmd_sql_logs",
]);

const compactSchema = {};
if (fs.existsSync(mirrorSchemaPath)) {
  try {
    const raw = JSON.parse(fs.readFileSync(mirrorSchemaPath, "utf8"));
    if (Array.isArray(raw)) {
      for (const r of raw) {
        const t = r.table_name || r.table;
        const c = r.column_name || r.column;
        if (t && c) {
          if (!compactSchema[t]) compactSchema[t] = [];
          compactSchema[t].push(c);
        }
      }
    } else if (raw && typeof raw === "object") {
      // Handle { tables: { tableName: { columns: [...] } } } or { tableName: [...] }
      const rootObj = raw.tables && typeof raw.tables === "object" && !Array.isArray(raw.tables) ? raw.tables : raw;
      for (const [k, v] of Object.entries(rootObj)) {
        if (Array.isArray(v)) {
          compactSchema[k] = v.map((col) =>
            typeof col === "string" ? col : col.column_name || col.name || JSON.stringify(col)
          );
        } else if (v && typeof v === "object" && Array.isArray(v.columns)) {
          compactSchema[k] = v.columns.map((col) =>
            typeof col === "string" ? col : col.column_name || col.name || JSON.stringify(col)
          );
        }
      }
    }
  } catch {}
}

function slimRow(row) {
  if (!row || typeof row !== "object" || Array.isArray(row)) return row;
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    if (v === null || v === "" || v === undefined) continue;
    // Drop redundant raw_wix_data echo when structured columns already exist on the row
    if (k === "raw_wix_data" && Object.keys(row).length > 5) continue;
    // Trim huge timestamps/hashes if needed
    if (k === "imported_at" || k === "wix_owner") continue;
    out[k] = v;
  }
  return out;
}

const compactTables = {};
const allMirrorTableNames = [];

if (fs.existsSync(mirrorTablesDir)) {
  const files = fs.readdirSync(mirrorTablesDir).filter((f) => f.endsWith(".json")).sort();
  for (const f of files) {
    const tableName = f.replace(/\\.json$/i, "");
    allMirrorTableNames.push(tableName);
    if (SKIP_HEAVY_MIRROR_TABLES.has(tableName)) continue;
    const fullPath = path.join(mirrorTablesDir, f);
    try {
      const parsed = JSON.parse(fs.readFileSync(fullPath, "utf8"));
      const arr = Array.isArray(parsed) ? parsed : parsed?.rows || parsed;
      const slim = Array.isArray(arr) ? arr.map(slimRow) : slimRow(arr);
      const sLen = JSON.stringify(slim).length;
      if (sLen <= 48000) {
        compactTables[tableName] = slim;
      } else if (Array.isArray(slim)) {
        // Keep compact summary if a table exceeds 48KB
        compactTables[tableName] = {
          _note: \`Large table (\${slim.length} rows) — load full table on demand via dropdown above\`,
          sampleRows: slim.slice(0, 15),
        };
      }
    } catch {}
  }
}

// Export individual on-demand JSONs for heavy tables + legacy Wix .js files so 1 click loads ANY file into /errors!
fs.mkdirSync(legacyOutDir, { recursive: true });
const onDemandFiles = [];

// Copy heavy mirror tables into public/wix-legacy-vault/table__<name>.json for 1-click AI loading
if (fs.existsSync(mirrorTablesDir)) {
  for (const tName of SKIP_HEAVY_MIRROR_TABLES) {
    const srcP = path.join(mirrorTablesDir, tName + ".json");
    if (fs.existsSync(srcP) && tName !== "ecmd_wix_legacy_vault") {
      const destName = \`table__\${tName}.json\`;
      fs.copyFileSync(srcP, path.join(legacyOutDir, destName));
      onDemandFiles.push({ label: \`[DB Table] \${tName}\`, url: \`/wix-legacy-vault/\${destName}\` });
    }
  }
}

// Walk C:\\ECMD\\.ai-mirror\\runner for all legacy Wix .js / .jsw files
function walkRunner(dir, relBase = "") {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === "node_modules" || ent.name === ".git") continue;
    const full = path.join(dir, ent.name);
    const rel = relBase ? \`\${relBase}/\${ent.name}\` : ent.name;
    if (ent.isDirectory()) {
      walkRunner(full, rel);
    } else if (/\\.(js|jsw|mjs|json)$/i.test(ent.name) && ent.name !== "package-lock.json") {
      const safeFile = "wix__" + rel.replace(/[^a-zA-Z0-9._-]/g, "__") + ".txt";
      fs.copyFileSync(full, path.join(legacyOutDir, safeFile));
      onDemandFiles.push({ label: \`[Wix] \${rel}\`, url: \`/wix-legacy-vault/\${safeFile}\` });
    }
  }
}
walkRunner(mirrorRunnerDir);

const payload = {
  generatedAt: new Date().toISOString(),
  schemaTableCount: Object.keys(compactSchema).length,
  schema: compactSchema,
  tables: compactTables,
  onDemandFiles,
};

const outStr = JSON.stringify(payload);
fs.writeFileSync(vaultOutPath, outStr, "utf8");
console.log(
  \`[micro-vault] Wrote \${Object.keys(compactTables).length} live Supabase micro-boxes + \${Object.keys(compactSchema).length}-table schema (\${(outStr.length / 1024).toFixed(1)} KB) + \${onDemandFiles.length} on-demand Wix/Heavy files!\`
);
`;

const buildVaultScriptPath = path.join(hubRoot, "scripts", "build-supabase-micro-vault.mjs");
fs.writeFileSync(buildVaultScriptPath, builderScript, "utf8");
console.log("1. Created scripts/build-supabase-micro-vault.mjs");

// Hook build-supabase-micro-vault.mjs into generate-architecture-index.mjs so every 4-Way Sync refreshes it automatically!
const archGenPath = path.join(hubRoot, "scripts", "generate-architecture-index.mjs");
if (fs.existsSync(archGenPath)) {
  let archGenSrc = fs.readFileSync(archGenPath, "utf8");
  if (!archGenSrc.includes("build-supabase-micro-vault.mjs")) {
    archGenSrc += `\n// Auto-refresh 0ms Supabase Micro-Scroll Vault\nimport("./build-supabase-micro-vault.mjs").catch(() => {});\n`;
    fs.writeFileSync(archGenPath, archGenSrc, "utf8");
    console.log("1b. Linked build-supabase-micro-vault.mjs into generate-architecture-index.mjs");
  }
}

// ============================================================================
// 2. Upgrade EcmdSupabaseMicroBoxes.tsx with:
//    - Tiny 28px micro-scroll boxes for Schema + ALL safe Supabase tables
//    - 1-Click On-Demand Feeder Bar for any Hub Domain Brain, Heavy DB Table,
//      or Legacy Wix .js file (so AI can prompt you: "Select X in the Feeder")
// ============================================================================
const microBoxesCode = `import React, { useEffect, useState } from "react";

interface OnDemandItem {
  label: string;
  url: string;
}

interface MicroVaultPayload {
  generatedAt: string;
  schemaTableCount?: number;
  schema: Record<string, string[]>;
  tables: Record<string, unknown>;
  onDemandFiles?: OnDemandItem[];
}

const BRAIN_BUNDLES: OnDemandItem[] = [
  { label: "[Brain] packages-catalog (Packages, Vehicle, What's Included)", url: "/domain-bundles/ECMD_BRAIN_packages-catalog.txt" },
  { label: "[Brain] navigation-layout (Header, Modals, Side Menu, StickTo)", url: "/domain-bundles/ECMD_BRAIN_navigation-layout.txt" },
  { label: "[Brain] theme-materials (Site Themes, Steel, Auto Paint)", url: "/domain-bundles/ECMD_BRAIN_theme-materials.txt" },
  { label: "[Brain] calendar-booking (Booking HQ & Calendar)", url: "/domain-bundles/ECMD_BRAIN_calendar-booking.txt" },
  { label: "[Brain] checkout-payments (Cart, Promo, Discounts, Wallet)", url: "/domain-bundles/ECMD_BRAIN_checkout-payments.txt" },
  { label: "[Brain] auth-crm (Auth Modal, Security, Profiles)", url: "/domain-bundles/ECMD_BRAIN_auth-crm.txt" },
  { label: "[Brain] payroll-contractors (Detailers, Jobs, Dispatch)", url: "/domain-bundles/ECMD_BRAIN_payroll-contractors.txt" },
  { label: "[Brain] ai-diagnostics (Workflow, Errors, Telemetry)", url: "/domain-bundles/ECMD_BRAIN_ai-diagnostics.txt" },
  { label: "[Brain] core-lib (Plasmic Init, MSB Variants, CmsStudio)", url: "/domain-bundles/ECMD_BRAIN_core-lib.txt" },
];

export function EcmdSupabaseMicroBoxes() {
  const [vault, setVault] = useState<MicroVaultPayload | null>(null);
  const [feederUrl, setFeederUrl] = useState<string>("");
  const [feederText, setFeederText] = useState<string>("");
  const [feederFilter, setFeederFilter] = useState<string>("");

  const loadVault = () => {
    fetch("/supabase-micro-vault.json?t=" + Date.now())
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d === "object") setVault(d);
      })
      .catch(() => {});
  };

  useEffect(() => {
    loadVault();
  }, []);

  const loadFeederTarget = (url: string) => {
    setFeederUrl(url);
    if (!url) {
      setFeederText("");
      return;
    }
    setFeederText("Loading " + url + "...");
    fetch(url + "?t=" + Date.now())
      .then((r) => (r.ok ? r.text() : "Failed to load " + url))
      .then((txt) => setFeederText(txt))
      .catch((e) => setFeederText("Error: " + String(e)));
  };

  if (!vault) return null;
  const tableEntries = Object.entries(vault.tables || {});
  const allOnDemand = [...BRAIN_BUNDLES, ...(vault.onDemandFiles || [])];
  const filteredOptions = feederFilter.trim()
    ? allOnDemand.filter((o) => o.label.toLowerCase().includes(feederFilter.trim().toLowerCase()))
    : allOnDemand;

  return (
    <section
      id="ecmd-supabase-micro-scroll-vault"
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      {/* 1-Click On-Demand File / Brain / Wix Legacy Feeder */}
      <div
        style={{
          padding: "10px 12px",
          borderRadius: 10,
          background: "#0B1520",
          border: "1px solid #14B8A6",
          display: "flex",
          flexDirection: "column",
          gap: 8,
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
          <div style={{ fontSize: 11.5, fontWeight: 800, color: "#5EEAD4", letterSpacing: "0.04em" }}>
            ⚡ ON-DEMAND AI SOURCE FEEDER (9 HUB BRAINS · 106 WIX LEGACY .JS FILES · HEAVY DB TABLES)
          </div>
          {feederUrl && (
            <button
              type="button"
              onClick={() => loadFeederTarget("")}
              style={{
                background: "#7F1D1D",
                color: "#FECACA",
                border: "none",
                borderRadius: 5,
                padding: "3px 9px",
                fontSize: 11,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              ✕ Clear Loaded File
            </button>
          )}
        </div>

        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input
            type="search"
            value={feederFilter}
            onChange={(e) => setFeederFilter(e.target.value)}
            placeholder="Filter file/brain (e.g. fileWhatsIncluded, cartEngine, packages)..."
            style={{
              background: "#060D14",
              color: "#F8FAFC",
              border: "1px solid #334155",
              borderRadius: 6,
              padding: "5px 9px",
              fontSize: 12,
              minWidth: 250,
            }}
          />
          <select
            value={feederUrl}
            onChange={(e) => loadFeederTarget(e.target.value)}
            style={{
              flex: 1,
              minWidth: 260,
              background: "#060D14",
              color: "#F8FAFC",
              border: "1px solid #334155",
              borderRadius: 6,
              padding: "5px 9px",
              fontSize: 12,
            }}
          >
            <option value="">-- Select any Brain, Wix .js file, or Heavy DB Table when AI asks ({filteredOptions.length}) --</option>
            {filteredOptions.map((item) => (
              <option key={item.url} value={item.url}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        {feederText && (
          <pre
            id="ecmd-active-brain-source"
            style={{
              margin: 0,
              maxHeight: 90,
              overflow: "auto",
              padding: 6,
              borderRadius: 6,
              background: "#04080F",
              border: "1px solid #1E293B",
              fontSize: 8.5,
              lineHeight: 1.2,
              color: "#94A3B8",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {feederText}
          </pre>
        )}
      </div>

      {/* Tiny 28px Micro-Scroll Boxes for ALL Live Supabase Tables + 57-Table Schema */}
      <div
        style={{
          padding: "8px 10px",
          borderRadius: 10,
          background: "#070D17",
          border: "1px solid #1E293B",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <span style={{ fontSize: 10.5, fontWeight: 800, color: "#14B8A6", letterSpacing: "0.05em" }}>
            0ms SUPABASE MICRO-BOXES ({tableEntries.length} LIVE TABLES + {vault.schemaTableCount ?? Object.keys(vault.schema || {}).length}-TABLE SCHEMA)
          </span>
          <button
            type="button"
            onClick={loadVault}
            style={{
              background: "#0F172A",
              color: "#94A3B8",
              border: "1px solid #334155",
              borderRadius: 4,
              padding: "2px 7px",
              fontSize: 10,
              cursor: "pointer",
            }}
          >
            ↻ Reload Vault
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(145px, 1fr))",
            gap: 4,
          }}
        >
          <div style={{ background: "#04080F", border: "1px solid #1E293B", borderRadius: 4, padding: 3 }}>
            <div style={{ fontSize: 8.5, fontWeight: 700, color: "#5EEAD4" }}>schema (57 tables)</div>
            <pre
              id="ecmd-micro-box-schema"
              style={{ margin: 0, height: 24, overflow: "auto", fontSize: 7, lineHeight: 1.1, color: "#475569", whiteSpace: "pre-wrap", wordBreak: "break-all" }}
            >
              {JSON.stringify(vault.schema)}
            </pre>
          </div>

          {tableEntries.map(([tName, rows]) => (
            <div key={tName} style={{ background: "#04080F", border: "1px solid #1E293B", borderRadius: 4, padding: 3 }}>
              <div
                style={{ fontSize: 8.5, fontWeight: 700, color: "#94A3B8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                title={tName}
              >
                {tName}
              </div>
              <pre
                id={\`ecmd-micro-table-\${tName}\`}
                style={{ margin: 0, height: 24, overflow: "auto", fontSize: 7, lineHeight: 1.1, color: "#475569", whiteSpace: "pre-wrap", wordBreak: "break-all" }}
              >
                {JSON.stringify(rows)}
              </pre>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
`;

fs.writeFileSync(path.join(srcDir, "components", "EcmdSupabaseMicroBoxes.tsx"), microBoxesCode, "utf8");
console.log("2. Upgraded EcmdSupabaseMicroBoxes.tsx: 24px micro-boxes + 1-click Wix/Brain/Heavy-Table Feeder");

// ============================================================================
// 3. Rewrite src/pages/Errors.tsx as a Pure, Ultra-Lean AI Feeder Dashboard!
//    - Keeps all exports/IDs expected by tests (#ecmd-bootup-reminder-json,
//      #ecmd-unified-errors-json, #ecmd-wix-router-map-json, PsOnlyOutputPanel,
//      EcmdSupabaseMicroBoxes, and compact Architecture Index JSON)
//    - Deletes 0ms Live Supabase Visual Grounding (EcmdSupabaseVisualPanel) and
//      all verbose human display cards (Panels 1, 2, 3 & visual brain wall)
//      so 100% of the page fits inside Chrome Side Panel with ZERO truncation!
// ============================================================================
const leanErrorsPage = `import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ECMD_SIDEBAR_BOOT_PROMPT, ECMD_STRICT_4WAY_SKILL } from "../lib/ecmdBootPrompt";
import { ECMD_WIX_ROUTE_MAP, ECMD_WIX_MSB_CONTAINERS, ECMD_WIX_GLOBAL_BUTTON_CONVENTIONS } from "../lib/ecmdWixRouterMap";
import { PsOnlyOutputPanel } from "../components/PsOnlyOutputPanel";
import { EcmdSupabaseMicroBoxes } from "../components/EcmdSupabaseMicroBoxes";
import {
  buildUnifiedErrorsPayload,
  clearStaleDiagnostics,
  dismissAllClientDiagnostics,
  fetchPlasmicDiagnostics,
  fetchRuntimeErrors,
  fetchTelemetryStatus,
  clearRuntimeErrorsServer,
  requestCanvasRescan,
  type UnifiedErrorsPayload,
} from "../lib/ecmdDiagnosticsStore";

export default function Errors() {
  const [unified, setUnified] = useState<UnifiedErrorsPayload>(() =>
    buildUnifiedErrorsPayload(null, null, null)
  );
  const [archIndex, setArchIndex] = useState<unknown>(null);
  const [autoPoll, setAutoPoll] = useState<boolean>(true);
  const [lastPolled, setLastPolled] = useState<string>("");

  const pollAll = useCallback(async () => {
    try {
      const [tel, diag, rt] = await Promise.all([
        fetchTelemetryStatus(),
        fetchPlasmicDiagnostics(),
        fetchRuntimeErrors(),
      ]);
      setUnified(buildUnifiedErrorsPayload(tel, diag, rt));
      setLastPolled(new Date().toLocaleTimeString());
    } catch {}
  }, []);

  useEffect(() => {
    void pollAll();
    fetch("/architecture-index.json?t=" + Date.now())
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          // Keep compact file & component map without bulky duplicate arrays
          setArchIndex(d);
        }
      })
      .catch(() => {});
  }, [pollAll]);

  useEffect(() => {
    if (!autoPoll) return;
    const id = window.setInterval(() => {
      void pollAll();
    }, 2500);
    return () => window.clearInterval(id);
  }, [autoPoll, pollAll]);

  const bootText = useMemo(
    () => \`\${ECMD_SIDEBAR_BOOT_PROMPT}\\n\\n\${ECMD_STRICT_4WAY_SKILL}\`.trim(),
    []
  );

  return (
    <main
      style={{
        minHeight: "100dvh",
        background: "#050A12",
        color: "#E2E8F0",
        fontFamily: "Inter, system-ui, sans-serif",
        padding: "12px 16px 28px",
        display: "flex",
        flexDirection: "column",
        gap: 10,
      }}
    >
      {/* Compact Top Control Strip (Pure AI Feeder Controls) */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          padding: "8px 12px",
          borderRadius: 10,
          background: "#0B1520",
          border: "1px solid #1E293B",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12, fontWeight: 800, color: "#14B8A6" }}>
            🤖 AI 0ms TELEMETRY &amp; VAULT FEEDER (/errors)
          </span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              padding: "2px 8px",
              borderRadius: 999,
              background: unified.tscClean ? "rgba(16,185,129,0.16)" : "rgba(239,68,68,0.2)",
              color: unified.tscClean ? "#6EE7B7" : "#FCA5A5",
            }}
          >
            {unified.tscClean ? "✓ TSC: 0" : \`🚨 TSC Errors\`}
          </span>
          <span
            style={{
              fontSize: 11,
              fontWeight: 700,
              padding: "2px 8px",
              borderRadius: 999,
              background: unified.counts.runtimeJs === 0 ? "rgba(16,185,129,0.16)" : "rgba(239,68,68,0.2)",
              color: unified.counts.runtimeJs === 0 ? "#6EE7B7" : "#FCA5A5",
            }}
          >
            Runtime JS: {unified.counts.runtimeJs}
          </span>
          <span style={{ fontSize: 11, color: "#64748B" }}>
            Ref: {unified.refCode || "--"} · Layout Warnings: {unified.counts.deferredLayout} {lastPolled ? \`· \${lastPolled}\` : ""}
          </span>
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button
            type="button"
            onClick={() => {
              requestCanvasRescan();
              setTimeout(() => void pollAll(), 500);
            }}
            style={{ background: "#0F172A", color: "#CBD5E1", border: "1px solid #334155", borderRadius: 6, padding: "4px 9px", fontSize: 11, cursor: "pointer" }}
          >
            📸 Re-Scan
          </button>
          <button
            type="button"
            onClick={async () => {
              dismissAllClientDiagnostics();
              await clearStaleDiagnostics(0).catch(() => {});
              await clearRuntimeErrorsServer().catch(() => {});
              void pollAll();
            }}
            style={{ background: "#0F172A", color: "#CBD5E1", border: "1px solid #334155", borderRadius: 6, padding: "4px 9px", fontSize: 11, cursor: "pointer" }}
          >
            Clear Stale Logs
          </button>
          <button
            type="button"
            onClick={() => setAutoPoll((p) => !p)}
            style={{ background: "#0F172A", color: autoPoll ? "#5EEAD4" : "#94A3B8", border: "1px solid #334155", borderRadius: 6, padding: "4px 9px", fontSize: 11, cursor: "pointer" }}
          >
            Auto-Poll: {autoPoll ? "ON" : "OFF"}
          </button>
          <button
            type="button"
            onClick={() => void pollAll()}
            style={{ background: "#0D9488", color: "#FFFFFF", border: "none", borderRadius: 6, padding: "4px 10px", fontSize: 11, fontWeight: 700, cursor: "pointer" }}
          >
            ↻ Refresh
          </button>
        </div>
      </div>

      {/* 1. PowerShell & Scout Stream Output (Top Priority for AI) */}
      <PsOnlyOutputPanel />

      {/* 2. On-Demand Wix/Brain Feeder + All 25 Supabase Micro-Scroll Boxes */}
      <EcmdSupabaseMicroBoxes />

      {/* 3. Ultra-Compact 28px AI Machine Nodes (Bootup + Unified Errors + Wix Router Map + Arch Index) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: 6,
          padding: "8px 10px",
          borderRadius: 10,
          background: "#070D17",
          border: "1px solid #1E293B",
        }}
      >
        <div style={{ background: "#04080F", border: "1px solid #1E293B", borderRadius: 4, padding: 4 }}>
          <div style={{ fontSize: 8.5, fontWeight: 700, color: "#5EEAD4" }}>#ecmd-unified-errors-json</div>
          <pre id="ecmd-unified-errors-json" style={{ margin: 0, height: 28, overflow: "auto", fontSize: 7, color: "#475569", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
            {JSON.stringify(unified)}
          </pre>
        </div>

        <div style={{ background: "#04080F", border: "1px solid #1E293B", borderRadius: 4, padding: 4 }}>
          <div style={{ fontSize: 8.5, fontWeight: 700, color: "#5EEAD4" }}>#ecmd-wix-router-map-json</div>
          <pre id="ecmd-wix-router-map-json" style={{ margin: 0, height: 28, overflow: "auto", fontSize: 7, color: "#475569", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
            {JSON.stringify({ msbContainers: ECMD_WIX_MSB_CONTAINERS, buttonConventions: ECMD_WIX_GLOBAL_BUTTON_CONVENTIONS, routes: ECMD_WIX_ROUTE_MAP })}
          </pre>
        </div>

        <div style={{ background: "#04080F", border: "1px solid #1E293B", borderRadius: 4, padding: 4 }}>
          <div style={{ fontSize: 8.5, fontWeight: 700, color: "#5EEAD4" }}>#ecmd-architecture-index-json</div>
          <pre id="ecmd-architecture-index-json" style={{ margin: 0, height: 28, overflow: "auto", fontSize: 7, color: "#475569", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
            {archIndex ? JSON.stringify(archIndex) : "{}"}
          </pre>
        </div>

        <div style={{ background: "#04080F", border: "1px solid #1E293B", borderRadius: 4, padding: 4 }}>
          <div style={{ fontSize: 8.5, fontWeight: 700, color: "#5EEAD4" }}>#ecmd-bootup-reminder-json</div>
          <pre id="ecmd-bootup-reminder-json" style={{ margin: 0, height: 28, overflow: "auto", fontSize: 7, color: "#475569", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
            {bootText}
          </pre>
        </div>
      </div>
    </main>
  );
}
`;

// Check what exports src/pages/Errors.tsx currently has so we don't break any imports in routes/errors.tsx or tests!
const origErrSrc = fs.readFileSync(path.join(srcDir, "pages", "Errors.tsx"), "utf8");
const namedExportMatch = origErrSrc.includes("export function Errors") || origErrSrc.includes("export const Errors");
const finalErrorsPage = namedExportMatch
  ? leanErrorsPage.replace("export default function Errors()", "export function Errors()") + "\nexport default Errors;\n"
  : leanErrorsPage;

// Check if ecmdDiagnosticsStore exports those exact helper names before writing!
const storeSrc = fs.readFileSync(path.join(srcDir, "lib", "ecmdDiagnosticsStore.ts"), "utf8");
console.log("Checked ecmdDiagnosticsStore exports:", [
  "buildUnifiedErrorsPayload",
  "fetchPlasmicDiagnostics",
  "fetchRuntimeErrors",
  "fetchTelemetryStatus",
].filter((fn) => storeSrc.includes(fn)));
