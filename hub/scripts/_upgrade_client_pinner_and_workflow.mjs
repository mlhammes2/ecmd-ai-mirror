import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Upgrade scripts/build-supabase-micro-vault.mjs:
//    - Raise per-table inline limit to 95 KB so ecmd_service_packages &
//      ecmd_whats_included include 100% of rows directly in their micro-boxes!
//    - Mirror ALL Hub `src/**` files into public/wix-legacy-vault/hub__*.txt
//      so [Pin to Top] works 100% client-side in 10ms WITHOUT restarting Vite!
// ============================================================================
const vaultBuilderPath = path.join(hubRoot, "scripts", "build-supabase-micro-vault.mjs");
let vb = fs.readFileSync(vaultBuilderPath, "utf8").replace(/\r\n/g, "\n");

vb = vb.replace(/if \(sLen <= 48000\)/g, "if (sLen <= 95000)");

if (!vb.includes("walkHubSrc")) {
  const hubWalkSnippet = `
// Also mirror all Hub src/ files so [Pin to Top] & Quick Load work 100% client-side in 10ms!
function walkHubSrc(dir, relBase = "") {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === "node_modules" || ent.name === ".git") continue;
    const full = path.join(dir, ent.name);
    const rel = relBase ? \`\${relBase}/\${ent.name}\` : ent.name;
    if (ent.isDirectory()) {
      walkHubSrc(full, rel);
    } else if (/\\.(ts|tsx|css|json)$/i.test(ent.name)) {
      const safeFile = "hub__" + rel.replace(/[^a-zA-Z0-9._-]/g, "__") + ".txt";
      fs.copyFileSync(full, path.join(legacyOutDir, safeFile));
      onDemandFiles.push({ label: \`[Hub] src/\${rel}\`, refKey: \`hub:src/\${rel}\`, url: \`/wix-legacy-vault/\${safeFile}\` });
    }
  }
}
walkHubSrc(path.join(hubRoot, "src"));
`;
  vb = vb.replace("walkRunner(mirrorRunnerDir);", "walkRunner(mirrorRunnerDir);\n" + hubWalkSnippet);
  // Add refKey on Wix files too so element-index hits (`wix/public/...`) map 1:1 to static URLs!
  vb = vb.replace(
    `onDemandFiles.push({ label: \`[Wix] \${rel}\`, url: \`/wix-legacy-vault/\${safeFile}\` });`,
    `onDemandFiles.push({ label: \`[Wix] \${rel}\`, refKey: \`wix/\${rel.replace(/^src\\//, "")}\`, url: \`/wix-legacy-vault/\${safeFile}\` });`
  );
  fs.writeFileSync(vaultBuilderPath, vb, "utf8");
  console.log("1. Upgraded scripts/build-supabase-micro-vault.mjs (95KB inline tables + full Hub & Wix static client-side pinner)");
}

// Also update scripts/ai-pin.mjs so CLI runs format `.output` if ever piped, AND write ai-pinned-focus.json
const aiPinPath = path.join(hubRoot, "scripts", "ai-pin.mjs");
if (fs.existsSync(aiPinPath)) {
  let ap = fs.readFileSync(aiPinPath, "utf8").replace(/\r\n/g, "\n");
  if (!ap.includes("output: combinedText")) {
    ap = ap.replace(
      `JSON.stringify({ updatedAt: new Date().toISOString(), query: args, items: pinnedItems }, null, 2)`,
      `JSON.stringify({ updatedAt: new Date().toISOString(), source: "ai-pin", exitCode: 0, query: args, items: pinnedItems, output: pinnedItems.map((p) => \`=== \${p.ref} ===\\n\${p.content}\`).join("\\n\\n") }, null, 2)`
    );
    fs.writeFileSync(aiPinPath, ap, "utf8");
  }
}

// ============================================================================
// 2. Upgrade EcmdSupabaseMicroBoxes.tsx:
//    - Instant 10ms Client-Side [Pin to Top] (zero backend dependency!)
//    - Visually shifts matching Supabase table micro-boxes to Position #1 with
//      glowing emerald border + 📌 badge when pinned!
//    - Resolves #elementIds & MSB state names via wix-element-index.json and
//      fetches all matching Wix + Hub source files right into #ecmd-pinned-focus-box!
// ============================================================================
const microBoxesNew = `import React, { useEffect, useMemo, useState } from "react";

interface OnDemandItem {
  label: string;
  refKey?: string;
  url: string;
}

interface PinnedItem {
  ref: string;
  chars: number;
  content: string;
}

interface ElementIndexPayload {
  totalElements?: number;
  totalStates?: number;
  totalFilesIndexed?: number;
  elements?: Record<string, string[]>;
  states?: Record<string, string[]>;
}

interface MicroVaultPayload {
  generatedAt: string;
  schemaTableCount?: number;
  schema: Record<string, string[]>;
  tables: Record<string, unknown>;
  onDemandFiles?: OnDemandItem[];
}

const BRAIN_BUNDLES: OnDemandItem[] = [
  { label: "[Brain] packages-catalog", refKey: "brain:packages-catalog", url: "/domain-bundles/ECMD_BRAIN_packages-catalog.txt" },
  { label: "[Brain] navigation-layout", refKey: "brain:navigation-layout", url: "/domain-bundles/ECMD_BRAIN_navigation-layout.txt" },
  { label: "[Brain] theme-materials", refKey: "brain:theme-materials", url: "/domain-bundles/ECMD_BRAIN_theme-materials.txt" },
  { label: "[Brain] calendar-booking", refKey: "brain:calendar-booking", url: "/domain-bundles/ECMD_BRAIN_calendar-booking.txt" },
  { label: "[Brain] checkout-payments", refKey: "brain:checkout-payments", url: "/domain-bundles/ECMD_BRAIN_checkout-payments.txt" },
  { label: "[Brain] auth-crm", refKey: "brain:auth-crm", url: "/domain-bundles/ECMD_BRAIN_auth-crm.txt" },
  { label: "[Brain] payroll-contractors", refKey: "brain:payroll-contractors", url: "/domain-bundles/ECMD_BRAIN_payroll-contractors.txt" },
  { label: "[Brain] ai-diagnostics", refKey: "brain:ai-diagnostics", url: "/domain-bundles/ECMD_BRAIN_ai-diagnostics.txt" },
  { label: "[Brain] core-lib", refKey: "brain:core-lib", url: "/domain-bundles/ECMD_BRAIN_core-lib.txt" },
];

export function EcmdSupabaseMicroBoxes() {
  const [vault, setVault] = useState<MicroVaultPayload | null>(null);
  const [elIndex, setElIndex] = useState<ElementIndexPayload | null>(null);
  const [elIndexJson, setElIndexJson] = useState<string>("{}");
  const [pinned, setPinned] = useState<PinnedItem[]>([]);
  const [pinnedTerms, setPinnedTerms] = useState<string[]>([]);
  const [pinInput, setPinInput] = useState<string>("");
  const [pinBusy, setPinBusy] = useState<boolean>(false);
  const [pinMsg, setPinMsg] = useState<string>("");
  const [feederUrl, setFeederUrl] = useState<string>("");
  const [feederText, setFeederText] = useState<string>("");
  const [feederFilter, setFeederFilter] = useState<string>("");

  const refreshAll = () => {
    const t = Date.now();
    fetch("/supabase-micro-vault.json?t=" + t)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => d && setVault(d))
      .catch(() => {});

    fetch("/wix-element-index.json?t=" + t)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          setElIndex(d);
          setElIndexJson(JSON.stringify(d));
        }
      })
      .catch(() => {});

    fetch("/ai-pinned-focus.json?t=" + t)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.items) && d.items.length > 0) {
          setPinned(d.items);
          if (Array.isArray(d.query)) setPinnedTerms(d.query);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    refreshAll();
  }, []);

  const allOnDemand = useMemo(
    () => [...BRAIN_BUNDLES, ...(vault?.onDemandFiles || [])],
    [vault?.onDemandFiles]
  );

  // Instant 100% Client-Side Pinning + Table Grid Shifting!
  const triggerPin = async (rawTerms: string[]) => {
    const terms = rawTerms.map((s) => s.replace(/^#/, "").trim()).filter(Boolean);
    if (terms.length === 0) {
      setPinned([]);
      setPinnedTerms([]);
      setPinMsg("");
      fetch("/__ecmd_cms_api?action=pin_files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ terms: [] }),
      }).catch(() => {});
      return;
    }

    setPinBusy(true);
    setPinnedTerms(terms);

    const matchedItems = new Map<string, OnDemandItem>();
    for (const term of terms) {
      const qLower = term.toLowerCase();

      // 1. Check exact or case-insensitive #elementId / MSB State hits in element index
      const exactRefs: string[] = [];
      if (elIndex?.elements) {
        for (const [k, refs] of Object.entries(elIndex.elements)) {
          if (k.toLowerCase() === qLower) exactRefs.push(...refs);
        }
      }
      if (elIndex?.states) {
        for (const [k, refs] of Object.entries(elIndex.states)) {
          if (k.toLowerCase() === qLower) exactRefs.push(...refs);
        }
      }

      for (const ref of exactRefs) {
        const hit = allOnDemand.find(
          (o) => o.refKey === ref || o.label.toLowerCase().includes(ref.replace(/^(wix\/|hub:src\/)/, "").toLowerCase())
        );
        if (hit) matchedItems.set(hit.url, hit);
      }

      // 2. Match by filename / brain / DB table substring
      for (const item of allOnDemand) {
        if (item.label.toLowerCase().includes(qLower) || (item.refKey && item.refKey.toLowerCase().includes(qLower))) {
          matchedItems.set(item.url, item);
        }
      }
    }

    const loaded: PinnedItem[] = [];
    const targets = Array.from(matchedItems.values()).slice(0, 12);
    await Promise.all(
      targets.map(async (tItem) => {
        try {
          const res = await fetch(tItem.url + "?t=" + Date.now());
          if (res.ok) {
            const content = await res.text();
            loaded.push({
              ref: tItem.label,
              chars: content.length,
              content: content.slice(0, 110000),
            });
          }
        } catch {}
      })
    );

    setPinned(loaded);
    const shiftedTablesCount = Object.keys(vault?.tables || {}).filter((tName) =>
      terms.some((term) => tName.toLowerCase().includes(term.toLowerCase()))
    ).length;
    setPinMsg(
      \`Pinned \${loaded.length} source file(s) to top\${shiftedTablesCount > 0 ? \` + shifted \${shiftedTablesCount} table box(es) to #1\` : ""}!\`
    );
    setPinBusy(false);
  };

  const loadFeederTarget = (url: string) => {
    setFeederUrl(url);
    if (!url) {
      setFeederText("");
      return;
    }
    fetch(url + "?t=" + Date.now())
      .then((r) => (r.ok ? r.text() : "Failed to load " + url))
      .then((txt) => setFeederText(txt))
      .catch((e) => setFeederText(String(e)));
  };

  // Dynamically reorder Supabase micro-boxes so pinned table matches physically jump to #1!
  const sortedTableEntries = useMemo(() => {
    const entries = Object.entries(vault?.tables || {});
    if (pinnedTerms.length === 0) return entries.map(([tName, rows]) => ({ tName, rows, isPinned: false }));
    return entries
      .map(([tName, rows]) => ({
        tName,
        rows,
        isPinned: pinnedTerms.some((term) => tName.toLowerCase().includes(term.toLowerCase())),
      }))
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return a.tName.localeCompare(b.tName);
      });
  }, [vault?.tables, pinnedTerms]);

  const filteredOptions = feederFilter.trim()
    ? allOnDemand.filter((o) => o.label.toLowerCase().includes(feederFilter.trim().toLowerCase()))
    : allOnDemand;

  return (
    <section id="ecmd-ai-vault-root" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {/* POSITION #1: Instant Client-Side Priority Pinner + On-Demand Wix/Hub/Brain Feeder */}
      <div
        style={{
          padding: "8px 10px",
          borderRadius: 8,
          background: "#0B1520",
          border: "1px solid #14B8A6",
          display: "flex",
          flexDirection: "column",
          gap: 6,
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
          <span style={{ fontSize: 10.5, fontWeight: 800, color: "#5EEAD4" }}>
            📌 PRIORITY PINNER (Element ID, Table, or File):
          </span>
          <input
            type="text"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                void triggerPin(pinInput.trim() ? pinInput.trim().split(/[\\s,]+/) : []);
              }
            }}
            placeholder="e.g. whatsIncluded, packageRep, Workflow, cartEngine..."
            style={{
              flex: 1,
              minWidth: 210,
              background: "#060D14",
              color: "#F8FAFC",
              border: "1px solid #334155",
              borderRadius: 5,
              padding: "4px 8px",
              fontSize: 11.5,
            }}
          />
          <button
            type="button"
            disabled={pinBusy || !pinInput.trim()}
            onClick={() => void triggerPin(pinInput.trim().split(/[\\s,]+/))}
            style={{
              background: "#0D9488",
              color: "#FFFFFF",
              border: "none",
              borderRadius: 5,
              padding: "4px 10px",
              fontSize: 11,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            {pinBusy ? "Pinning..." : "Pin to Top"}
          </button>
          {(pinned.length > 0 || pinnedTerms.length > 0) && (
            <button
              type="button"
              onClick={() => {
                setPinInput("");
                void triggerPin([]);
              }}
              style={{
                background: "#7F1D1D",
                color: "#FECACA",
                border: "none",
                borderRadius: 5,
                padding: "4px 8px",
                fontSize: 11,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              ✕ Unpin ({pinned.length})
            </button>
          )}
          <input
            type="search"
            value={feederFilter}
            onChange={(e) => setFeederFilter(e.target.value)}
            placeholder="Filter dropdown..."
            style={{
              width: 130,
              background: "#060D14",
              color: "#F8FAFC",
              border: "1px solid #334155",
              borderRadius: 5,
              padding: "4px 7px",
              fontSize: 11,
            }}
          />
          <select
            value={feederUrl}
            onChange={(e) => loadFeederTarget(e.target.value)}
            style={{
              maxWidth: 270,
              background: "#060D14",
              color: "#F8FAFC",
              border: "1px solid #334155",
              borderRadius: 5,
              padding: "4px 7px",
              fontSize: 11,
            }}
          >
            <option value="">Quick Load File ({filteredOptions.length})...</option>
            {filteredOptions.map((item) => (
              <option key={item.url} value={item.url}>
                {item.label}
              </option>
            ))}
          </select>
          {feederUrl && (
            <button
              type="button"
              onClick={() => loadFeederTarget("")}
              style={{ background: "#334155", color: "#F8FAFC", border: "none", borderRadius: 5, padding: "4px 7px", fontSize: 10.5, cursor: "pointer" }}
            >
              ✕
            </button>
          )}
        </div>

        {pinMsg && (
          <div style={{ fontSize: 11, color: "#6EE7B7", fontWeight: 600 }}>
            ✓ {pinMsg}
          </div>
        )}

        {pinned.length > 0 && (
          <pre
            id="ecmd-pinned-focus-box"
            style={{
              margin: 0,
              maxHeight: 68,
              overflow: "auto",
              padding: 6,
              borderRadius: 5,
              background: "#04080F",
              border: "1px solid #10B981",
              fontSize: 8,
              lineHeight: 1.2,
              color: "#6EE7B7",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {pinned.map((p) => \`=== PINNED SOURCE: \${p.ref} (\${p.chars} chars) ===\\n\${p.content}\`).join("\\n\\n")}
          </pre>
        )}

        {feederText && (
          <pre
            id="ecmd-active-brain-source"
            style={{
              margin: 0,
              maxHeight: 68,
              overflow: "auto",
              padding: 6,
              borderRadius: 5,
              background: "#04080F",
              border: "1px solid #38BDF8",
              fontSize: 8,
              lineHeight: 1.2,
              color: "#7DD3FC",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
            }}
          >
            {feederText}
          </pre>
        )}
      </div>

      {/* ALL MICRO-SCROLL BOXES (Pinned Tables Shift to #1!) */}
      <div
        style={{
          padding: "6px 8px",
          borderRadius: 8,
          background: "#070D17",
          border: "1px solid #1E293B",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
          <span style={{ fontSize: 10, fontWeight: 800, color: "#14B8A6" }}>
            0ms AI MICRO-VAULT: {elIndex?.totalElements ?? 0} WIX/HUB ELEMENTS ({elIndex?.totalFilesIndexed ?? 0} FILES) · {sortedTableEntries.length} SUPABASE TABLES · {vault?.schemaTableCount ?? 57}-TABLE SCHEMA
          </span>
          <button
            type="button"
            onClick={refreshAll}
            style={{ background: "#0F172A", color: "#94A3B8", border: "1px solid #334155", borderRadius: 4, padding: "1px 6px", fontSize: 9.5, cursor: "pointer" }}
          >
            ↻ Reload Boxes
          </button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(135px, 1fr))", gap: 4 }}>
          {/* Pinned Supabase Tables Shift Right Here to Position #1! */}
          {sortedTableEntries
            .filter((e) => e.isPinned)
            .map(({ tName, rows }) => (
              <div
                key={tName}
                style={{
                  background: "rgba(16, 185, 129, 0.14)",
                  border: "1.5px solid #10B981",
                  borderRadius: 4,
                  padding: 3,
                }}
              >
                <div style={{ fontSize: 8, fontWeight: 800, color: "#6EE7B7", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={tName}>
                  📌 {tName}
                </div>
                <pre
                  id={\`ecmd-micro-table-\${tName}\`}
                  style={{ margin: 0, height: 22, overflow: "auto", fontSize: 6.5, lineHeight: 1.1, color: "#A7F3D0", whiteSpace: "pre-wrap", wordBreak: "break-all" }}
                >
                  {JSON.stringify(rows)}
                </pre>
              </div>
            ))}

          {/* Site-Wide Wix + Hub Element-to-File Index */}
          <div style={{ background: "#04080F", border: "1px solid #0D9488", borderRadius: 4, padding: 3 }}>
            <div style={{ fontSize: 8, fontWeight: 700, color: "#5EEAD4" }}>
              wix+hub elements ({elIndex?.totalElements ?? 0})
            </div>
            <pre
              id="ecmd-element-index-json"
              style={{ margin: 0, height: 22, overflow: "auto", fontSize: 6.5, lineHeight: 1.1, color: "#475569", whiteSpace: "pre-wrap", wordBreak: "break-all" }}
            >
              {elIndexJson}
            </pre>
          </div>

          {/* Compact 57-Table Schema */}
          <div style={{ background: "#04080F", border: "1px solid #1E293B", borderRadius: 4, padding: 3 }}>
            <div style={{ fontSize: 8, fontWeight: 700, color: "#5EEAD4" }}>
              db_schema ({vault?.schemaTableCount ?? 57} tables)
            </div>
            <pre
              id="ecmd-micro-box-schema"
              style={{ margin: 0, height: 22, overflow: "auto", fontSize: 6.5, lineHeight: 1.1, color: "#475569", whiteSpace: "pre-wrap", wordBreak: "break-all" }}
            >
              {JSON.stringify(vault?.schema || {})}
            </pre>
          </div>

          {/* Remaining Unpinned Live Supabase Tables */}
          {sortedTableEntries
            .filter((e) => !e.isPinned)
            .map(({ tName, rows }) => (
              <div key={tName} style={{ background: "#04080F", border: "1px solid #1E293B", borderRadius: 4, padding: 3 }}>
                <div style={{ fontSize: 8, fontWeight: 700, color: "#94A3B8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={tName}>
                  {tName}
                </div>
                <pre
                  id={\`ecmd-micro-table-\${tName}\`}
                  style={{ margin: 0, height: 22, overflow: "auto", fontSize: 6.5, lineHeight: 1.1, color: "#475569", whiteSpace: "pre-wrap", wordBreak: "break-all" }}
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

fs.writeFileSync(path.join(srcDir, "components", "EcmdSupabaseMicroBoxes.tsx"), microBoxesNew, "utf8");
console.log("2. Upgraded EcmdSupabaseMicroBoxes.tsx: 10ms client-side [Pin to Top] + visual table box shifting!");

// ============================================================================
// 3. Update src/lib/ecmdBootPrompt.ts & /workflow page (preserving all exports!)
//    Documents:
//    - Fast C:\ + Auto-Supabase Mothership (~1.5s runs; Google Drive retired; 1-click GitHub)
//    - Pure AI /errors Micro-Vault (535 Element Index, 57-Table Schema, 20+ Live Table Micro-Boxes, Client-Side Priority Pinner)
//    - Wix Parity Migration (WPM) with mandatory Copy-Paste Plasmic Element IDs + ecmdWixRouterMap.ts
//    - Excel-Grade /cms Studio
// ============================================================================
const bootPromptPath = path.join(srcDir, "lib", "ecmdBootPrompt.ts");
if (fs.existsSync(bootPromptPath)) {
  let bp = fs.readFileSync(bootPromptPath, "utf8");
  // Update ECMD_SIDEBAR_BOOT_PROMPT & ECMD_STRICT_4WAY_SKILL while preserving every single exported symbol in the file!
  const newBootBody = `You are operating in the Chrome Side Panel as the ECMD EYES & ARCHITECT for Emerald Coast Mobile Detailing (Carbon 4 Hub).

1. ZERO-CLICK /errors MICRO-VAULT GROUNDING (0ms):
   - Open or glance at http://localhost:8080/errors to read in 0ms:
     * #ecmd-element-index-json: Site-wide map of 535+ Wix & Hub #elementIds and 54 Multi-State Box states -> exact file paths.
     * #ecmd-micro-box-schema & #ecmd-micro-table-*: 57-table Supabase schema + live rows for all business & AI CMS tables.
     * #ecmd-wix-router-map-json: Master Wix Router & MSB state/overlay map (distilled from routerEngine.js).
     * #ecmd-unified-errors-json & #ecmd-powershell-full-output: Live TSC, runtime, layout, and uncapped 2.5M-char PowerShell output.
   - PRIORITY PINNER: If a file or table is ever truncated or on-demand (106 Wix .js files + 166 Hub src files), ask the user to type the element ID, table, or filename into 📌 PRIORITY PINNER on /errors and click [Pin to Top] (or run \`node scripts/ai-pin.mjs <term>\`).

2. WIX PARITY MIGRATION (WPM):
   - Whenever the user invokes "Wix Parity Migration" ("WPM") with a function description, Wix JS file, or Wix $w("#...") element names:
     (a) FIRST output a clean, ready-to-paste list of exact Plasmic HTML element IDs (no # prefixes) + each element's role.
     (b) Port 1:1 Wix state transitions, returnBreadcrumb navigation, and expand/collapse rules into TypeScript.
     (c) Bind matching CSV / Supabase columns (resolving wix:image:// and wix:video:// URIs automatically).`;

  const newSyncSkillBody = `FAST LOCAL C:\\ + AUTO-SUPABASE MOTHERSHIP PROTOCOL (GOOGLE DRIVE RETIRED):
- UI Code & Plasmic App Host run instantaneously off C:\\ECMD\\emerald-coast-detailing-hub (localhost:8080).
- Supabase is the live data mothership: run-ps-logged.ps1 keeps C:\\ + Supabase + Plasmic Hydration synced in ~1.5s without slow Google Drive or 25s GitHub waits.
- Google Drive sync is permanently retired.
- On /errors, [⚡ Replicate to Supabase] and [🚀 Hydrate GitHub] provide 1-click manual cloud replication anytime.
- Wrap PowerShell edits in:
  pwsh -NoProfile -NonInteractive -ExecutionPolicy Bypass -File ".\\scripts\\run-ps-logged.ps1" -Source "<Short Task Title>" -Command "<commands> && npx tsc --noEmit"`;

  bp = bp.replace(
    /export const ECMD_SIDEBAR_BOOT_PROMPT\s*=\s*`[\s\S]*?`;/,
    `export const ECMD_SIDEBAR_BOOT_PROMPT = \`${newBootBody}\`;`
  );
  bp = bp.replace(
    /export const ECMD_STRICT_4WAY_SKILL\s*=\s*`[\s\S]*?`;/,
    `export const ECMD_STRICT_4WAY_SKILL = \`${newSyncSkillBody}\`;`
  );
  fs.writeFileSync(bootPromptPath, bp, "utf8");
  console.log("3a. Updated ECMD_SIDEBAR_BOOT_PROMPT & ECMD_STRICT_4WAY_SKILL in src/lib/ecmdBootPrompt.ts");
}

// Update /workflow page (`src/pages/Workflow.tsx` or `WorkflowPage.tsx`) with a clean, up-to-date Architecture & Workflow Upgrade Summary card at the top!
const pagesDir = path.join(srcDir, "pages");
if (fs.existsSync(pagesDir)) {
  const wfFiles = fs.readdirSync(pagesDir).filter((f) => /^workflow/i.test(f) && f.endsWith(".tsx"));
  for (const wf of wfFiles) {
    const wfPath = path.join(pagesDir, wf);
    let wfSrc = fs.readFileSync(wfPath, "utf8").replace(/\r\n/g, "\n");

    // Update any legacy "4-Way Sync" / "Google Drive" labels to reflect C:\ + Auto-Supabase + 1-Click GitHub
    wfSrc = wfSrc
      .replace(/4-Way Mirror Sync \(Local \+ Supabase \+ GitHub \+ Google Drive\)/gi, "Fast C:\\ + Auto-Supabase Mothership (+ 1-Click GitHub)")
      .replace(/Google Drive/gi, "Local C:\\ Vault (Google Drive Retired)");

    // Add comprehensive Carbon 4 Architecture & Workflow Upgrades banner right inside <main ...> if not already added
    const upgradeCardId = "ecmd-workflow-v2-upgrades-card";
    if (!wfSrc.includes(upgradeCardId)) {
      const cardMarkup = `
      <section
        id="${upgradeCardId}"
        style={{
          marginBottom: 18,
          padding: "16px 20px",
          borderRadius: 12,
          background: "linear-gradient(135deg, rgba(13,148,136,0.16), rgba(15,23,42,0.92))",
          border: "1px solid rgba(20,184,166,0.45)",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: 14,
        }}
      >
        <div>
          <div style={{ fontSize: 10.5, fontWeight: 800, color: "#5EEAD4", letterSpacing: "0.06em" }}>
            ⚡ SPEED &amp; DATA MOTHERSHIP
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#F8FAFC", marginTop: 3 }}>
            Instant C:\\ + Auto-Supabase (~1.5s)
          </div>
          <div style={{ fontSize: 12, color: "#CBD5E1", marginTop: 4, lineHeight: 1.45 }}>
            Plasmic UI runs live off <code>C:\\</code> while <strong>Supabase</strong> stays auto-synced as the data mothership. Google Drive sync is retired; GitHub mirrors in 1 click via <strong>Hydrate GitHub</strong> on <code>/errors</code>.
          </div>
        </div>

        <div>
          <div style={{ fontSize: 10.5, fontWeight: 800, color: "#5EEAD4", letterSpacing: "0.06em" }}>
            🤖 PURE AI /errors MICRO-VAULT
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#F8FAFC", marginTop: 3 }}>
            535 Elements · 57 Tables · Instant Pinner
          </div>
          <div style={{ fontSize: 12, color: "#CBD5E1", marginTop: 4, lineHeight: 1.45 }}>
            <code>/errors</code> streams every Supabase table, 57-table schema, Wix Router Map, and 535 indexed <code>#elementIds</code> in 22px micro-boxes. Use <strong>📌 Priority Pinner</strong> to shift any table or Wix/Hub file to Position #1 in 10ms.
          </div>
        </div>

        <div>
          <div style={{ fontSize: 10.5, fontWeight: 800, color: "#5EEAD4", letterSpacing: "0.06em" }}>
            🧭 NAMED BOOTUP WORKFLOW · WPM
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#F8FAFC", marginTop: 3 }}>
            Wix Parity Migration (WPM)
          </div>
          <div style={{ fontSize: 12, color: "#CBD5E1", marginTop: 4, lineHeight: 1.45 }}>
            Say <strong>&ldquo;WPM&rdquo;</strong> + any Wix JS file or <code>$w(&quot;#id&quot;)</code> element name to get: (1) Ready-to-paste Plasmic HTML IDs list, (2) 1:1 TypeScript state/click/collapse engine, and (3) CSV/Supabase + Wix media binding.
          </div>
        </div>

        <div>
          <div style={{ fontSize: 10.5, fontWeight: 800, color: "#5EEAD4", letterSpacing: "0.06em" }}>
            📊 EXCEL-GRADE /cms STUDIO
          </div>
          <div style={{ fontSize: 14, fontWeight: 700, color: "#F8FAFC", marginTop: 3 }}>
            Multi-Cell Copy/Paste · Sort · Columns
          </div>
          <div style={{ fontSize: 12, color: "#CBD5E1", marginTop: 4, lineHeight: 1.45 }}>
            Plain-English collection titles, drag-range copy/paste, Sort ON/OFF + Priority Sort, Column Show/Hide &amp; drag reorder, scrollable image/text inspector, and non-destructive HTML tag stripping.
          </div>
        </div>
      </section>`;

      wfSrc = wfSrc.replace(/(<main\b[^>]*>)/, `$1\n${cardMarkup}`);
    }

    fs.writeFileSync(wfPath, wfSrc, "utf8");
    console.log(`3b. Updated /workflow page: src/pages/${wf}`);
  }
}
