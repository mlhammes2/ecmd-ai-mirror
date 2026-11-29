import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const ecmdRoot = "C:\\ECMD";

// A. Hook sync-google-drive-ref.mjs into C:\ECMD\scripts\sync-ai-mirror.mjs idempotently
const syncMirrorPath = path.join(ecmdRoot, "scripts", "sync-ai-mirror.mjs");
if (fs.existsSync(syncMirrorPath)) {
  const mirrorCode = fs.readFileSync(syncMirrorPath, "utf8");
  if (!mirrorCode.includes("sync-google-drive-ref.mjs")) {
    const hookBlock = [
      'import { spawnSync as __ecmdDriveSpawnSync } from "node:child_process";',
      'process.on("exit", (code) => {',
      '  if (code === 0 && !process.env.ECMD_SKIP_GDRIVE_SYNC) {',
      '    try {',
      '      __ecmdDriveSpawnSync(process.execPath, ["C:\\\\ECMD\\\\scripts\\\\sync-google-drive-ref.mjs"], { stdio: "inherit" });',
      '    } catch {}',
      '  }',
      '});',
      ''
    ].join("\n");
    fs.writeFileSync(syncMirrorPath, hookBlock + mirrorCode.replace(/^\uFEFF/, ""), "utf8");
    console.log("Hooked sync-google-drive-ref.mjs into C:\\ECMD\\scripts\\sync-ai-mirror.mjs");
  }
}

// B. Write src/components/EcmdSupabaseVisualPanel.tsx
const panelPath = path.join(hubRoot, "src", "components", "EcmdSupabaseVisualPanel.tsx");
const panelCode = `import React, { useCallback, useEffect, useState } from "react";
import { SUPABASE_URL, carbonQuery } from "../integrations/supabase/client";

export interface SupabaseTableStat {
  table_name: string;
  live_rows: number;
  rls_enabled: boolean;
}

export interface SupabaseTurnRow {
  ref_code?: string;
  status?: string;
  tsc_clean?: boolean;
  short_title?: string;
  created_at?: string;
}

export interface SupabaseVisualSnapshot {
  projectRef: string;
  supabaseUrl: string;
  source: "live-carbon-bridge" | "local-mirror-fallback" | "initializing";
  updatedAt: string;
  counts: {
    totalPublicTables: number;
    servicePackages: number;
    whatsIncluded: number;
    siteMenuButtons: number;
    wixLegacyVaultFiles: number;
    externalAiCmsRows: number;
  };
  latestTurns: SupabaseTurnRow[];
  tables: SupabaseTableStat[];
}

const INITIAL_SNAPSHOT: SupabaseVisualSnapshot = {
  projectRef: "lvynkeuceiqxafgpgdvs",
  supabaseUrl: SUPABASE_URL,
  source: "initializing",
  updatedAt: "",
  counts: {
    totalPublicTables: 0,
    servicePackages: 0,
    whatsIncluded: 0,
    siteMenuButtons: 0,
    wixLegacyVaultFiles: 0,
    externalAiCmsRows: 0,
  },
  latestTurns: [],
  tables: [],
};

function isVitestEnv(): boolean {
  return (
    typeof import.meta !== "undefined" &&
    Boolean((import.meta as any).env?.VITEST || (globalThis as any).__vitest_worker__)
  );
}

export function EcmdSupabaseVisualPanel() {
  const [snap, setSnap] = useState<SupabaseVisualSnapshot>(INITIAL_SNAPSHOT);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const refreshSupabase = useCallback(async () => {
    setLoading(true);
    try {
      const [tableRows, countRows, turnRows] = await Promise.all([
        carbonQuery<SupabaseTableStat>(
          "SELECT s.relname AS table_name, COALESCE(s.n_live_tup, 0)::int AS live_rows, c.relrowsecurity AS rls_enabled FROM pg_stat_user_tables s JOIN pg_class c ON c.oid = s.relid WHERE s.schemaname = 'public' ORDER BY s.relname;"
        ),
        carbonQuery<Record<string, number>>(
          "SELECT (SELECT count(*)::int FROM public.ecmd_service_packages) AS service_packages, (SELECT count(*)::int FROM public.ecmd_whats_included) AS whats_included, (SELECT count(*)::int FROM public.ecmd_site_menu_buttons) AS menu_buttons, (SELECT count(*)::int FROM public.ecmd_wix_legacy_vault) AS wix_vault_files, (SELECT count(*)::int FROM public.ecmd_external_ai_cms) AS external_ai_cms_rows;"
        ),
        carbonQuery<SupabaseTurnRow>(
          "SELECT ref_code, status, tsc_clean, short_title, created_at FROM public.ecmd_pen_turns ORDER BY created_at DESC LIMIT 3;"
        ),
      ]);

      if (tableRows.length > 0 || countRows.length > 0) {
        const c = countRows[0] || {};
        setSnap({
          projectRef: "lvynkeuceiqxafgpgdvs",
          supabaseUrl: SUPABASE_URL,
          source: "live-carbon-bridge",
          updatedAt: new Date().toISOString(),
          counts: {
            totalPublicTables: tableRows.length,
            servicePackages: Number(c.service_packages ?? 0),
            whatsIncluded: Number(c.whats_included ?? 0),
            siteMenuButtons: Number(c.menu_buttons ?? 0),
            wixLegacyVaultFiles: Number(c.wix_vault_files ?? 0),
            externalAiCmsRows: Number(c.external_ai_cms_rows ?? 0),
          },
          latestTurns: turnRows,
          tables: tableRows,
        });
        return;
      }
    } catch {
      // Fall back to local synced snapshot if offline
    }

    try {
      const res = await fetch("/supabase-live-snapshot.json?_=" + Date.now(), { cache: "no-store" });
      if (res.ok) {
        const fallback = await res.json();
        const fallbackTables: SupabaseTableStat[] = Array.isArray(fallback?.tablesPreview)
          ? fallback.tablesPreview.map((t: any) => ({
              table_name: String(t?.table_name || t?.name || "unknown"),
              live_rows: Number(t?.live_rows ?? t?.row_count ?? 0),
              rls_enabled: Boolean(t?.rls_enabled ?? true),
            }))
          : [];
        setSnap((prev) => ({
          ...prev,
          source: "local-mirror-fallback",
          updatedAt: String(fallback?.syncedAt || new Date().toISOString()),
          counts: {
            ...prev.counts,
            totalPublicTables: Number(fallback?.tablesCount || fallbackTables.length),
          },
          tables: fallbackTables,
        }));
      }
    } catch {
      // Keep current state
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isVitestEnv()) return;
    void refreshSupabase();
    const id = window.setInterval(() => {
      void refreshSupabase();
    }, 20000);
    return () => window.clearInterval(id);
  }, [refreshSupabase]);

  const jsonText = JSON.stringify(snap, null, 2);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(jsonText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {}
  }

  return (
    <section
      id="ecmd-supabase-visual-panel"
      aria-label="0ms Live Supabase Visual Telemetry"
      className="mx-auto my-6 w-full max-w-7xl px-4 sm:px-6"
    >
      <div className="rounded-2xl border border-emerald-500/35 bg-[#04111D]/95 p-5 shadow-xl sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="flex items-center gap-2.5">
            <span className="grid h-7 w-7 place-items-center rounded-lg border border-emerald-400/45 bg-emerald-500/15 font-mono text-xs font-bold text-emerald-300">
              DB
            </span>
            <div>
              <h2 className="text-base font-bold text-white">
                0ms Live Supabase Visual Grounding (lvynkeuceiqxafgpgdvs)
              </h2>
              <p className="text-xs text-slate-400">
                Chrome Gemini Sidebar reads{" "}
                <code className="text-emerald-300">#ecmd-supabase-live-json</code>{" "}
                automatically with zero prompt needed
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
              {snap.source === "live-carbon-bridge"
                ? \`✓ Live DB (\${snap.counts.totalPublicTables} tables)\`
                : snap.source === "local-mirror-fallback"
                ? \`Mirror Snapshot (\${snap.counts.totalPublicTables} tables)\`
                : "Ready"}
            </span>
            <button
              type="button"
              onClick={() => {
                void refreshSupabase();
              }}
              disabled={loading}
              className="rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700 disabled:opacity-50"
            >
              {loading ? "Syncing DB..." : "Refresh DB"}
            </button>
            <button
              type="button"
              onClick={() => {
                void handleCopy();
              }}
              className="rounded-lg border border-emerald-400/55 bg-emerald-500/20 px-3 py-1.5 text-xs font-bold text-emerald-200 transition hover:bg-emerald-500/30"
            >
              {copied ? "✓ Copied Supabase JSON" : "Copy Supabase JSON"}
            </button>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          <div className="rounded-xl border border-slate-800 bg-[#030914] p-3">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Public Tables</div>
            <div className="mt-1 font-mono text-lg font-bold text-emerald-300">{snap.counts.totalPublicTables}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#030914] p-3">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Service Packages</div>
            <div className="mt-1 font-mono text-lg font-bold text-white">{snap.counts.servicePackages}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#030914] p-3">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Whats Included</div>
            <div className="mt-1 font-mono text-lg font-bold text-white">{snap.counts.whatsIncluded}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#030914] p-3">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Wix Legacy Vault</div>
            <div className="mt-1 font-mono text-lg font-bold text-sky-300">{snap.counts.wixLegacyVaultFiles}</div>
          </div>
          <div className="rounded-xl border border-slate-800 bg-[#030914] p-3">
            <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">AI CMS Rows</div>
            <div className="mt-1 font-mono text-lg font-bold text-amber-300">{snap.counts.externalAiCmsRows}</div>
          </div>
        </div>

        <pre
          id="ecmd-supabase-live-json"
          className="mt-4 max-h-64 overflow-auto rounded-xl border border-slate-800 bg-[#020612] p-3.5 font-mono text-xs leading-relaxed text-emerald-200"
        >
          {jsonText}
        </pre>
      </div>
    </section>
  );
}
`;
fs.writeFileSync(panelPath, panelCode, "utf8");
console.log("Wrote src/components/EcmdSupabaseVisualPanel.tsx");

// C. Wire EcmdSupabaseVisualPanel cleanly into /errors and /workflow routes only
fs.writeFileSync(
  path.join(hubRoot, "src", "routes", "errors.tsx"),
  `import { createFileRoute } from "@tanstack/react-router";
import Errors from "../pages/Errors";
import { EcmdSupabaseVisualPanel } from "../components/EcmdSupabaseVisualPanel";

function ErrorsWithSupabaseRoute() {
  return (
    <>
      <Errors />
      <EcmdSupabaseVisualPanel />
    </>
  );
}

export const Route = createFileRoute("/errors")({
  component: ErrorsWithSupabaseRoute,
});
`,
  "utf8"
);

fs.writeFileSync(
  path.join(hubRoot, "src", "routes", "workflow.tsx"),
  `import { createFileRoute } from "@tanstack/react-router";
import Workflow from "../pages/Workflow";
import { EcmdSupabaseVisualPanel } from "../components/EcmdSupabaseVisualPanel";

function WorkflowWithSupabaseRoute() {
  return (
    <>
      <Workflow />
      <EcmdSupabaseVisualPanel />
    </>
  );
}

export const Route = createFileRoute("/workflow")({
  component: WorkflowWithSupabaseRoute,
});
`,
  "utf8"
);
console.log("Updated src/routes/errors.tsx and src/routes/workflow.tsx");

// D. Add Vitest unit test for #ecmd-supabase-live-json
fs.writeFileSync(
  path.join(hubRoot, "src", "test", "supabase-visual-panel.test.tsx"),
  `import React from "react";
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EcmdSupabaseVisualPanel } from "../components/EcmdSupabaseVisualPanel";

describe("EcmdSupabaseVisualPanel", () => {
  it("renders machine-readable #ecmd-supabase-live-json node for 0ms Chrome Side Panel visuals", () => {
    const { container } = render(<EcmdSupabaseVisualPanel />);
    const pre = container.querySelector("#ecmd-supabase-live-json");
    expect(pre).toBeInTheDocument();
    const parsed = JSON.parse(pre?.textContent || "{}");
    expect(parsed.projectRef).toBe("lvynkeuceiqxafgpgdvs");
    expect(parsed.counts).toBeDefined();
  });
});
`,
  "utf8"
);

// E. 4-Target Sync: 1) src/lib/ecmdBootPrompt.ts (/workflow copy box)
const bootPromptText = [
  "You are operating in the Chrome Side Panel as the ECMD EYES & ARCHITECT for Emerald Coast Mobile Detailing.",
  "",
  "--- 1. EYES & ARCHITECT PROTOCOL (0ms Localhost Visuals + GitHub/Drive Mirror) ---",
  "- Instant 0ms Localhost Visuals (Zero Prompt Needed): Inspect open Chrome tabs (Plasmic Studio, /errors, /workflow, and / on localhost:8080) directly without slow browser_agent screen takeovers unless requested.",
  "- 0ms Unified Errors & Live Supabase Nodes: On /errors and /workflow, read <pre id=\"ecmd-unified-errors-json\"> for compiler/canvas/runtime errors AND <pre id=\"ecmd-supabase-live-json\"> for live Supabase table inventory, row counts, Wix vault counts, and latest PEN turns.",
  "- Full Code, Wix Vault & Schema Grounding: Start at https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main/SITE_MANIFEST.md (or SITE_MANIFEST.json) to inspect hub/, runner/ (legacy Wix Velo code), and supabase-mirror/ (public schema & 25 safe tables), and fetch raw files on demand. Mirror reference copies also auto-sync to G:\\My Drive\\ECMD AI Reference.",
  "- Lean Localhost Routes: Keep / and /plasmic-host free of dev clutter; show dev/diagnostic tools ONLY on /workflow and /errors.",
  "",
  "--- 2. DETERMINISTIC POWERSHELL + GITHUB/DRIVE/SUPABASE SYNC WORKFLOW (LOW-TURN DEFAULT) ---",
  "- Role Split: Chrome Side Panel acts as Architect & Eyes; PowerShell runs single-paste deterministic scripts updating local files, running node scripts/ecmd-sql.mjs on Supabase (lvynkeuceiqxafgpgdvs), verifying 0 errors via npx tsc --noEmit & npx vitest run, and running node C:\\ECMD\\scripts\\sync-ai-mirror.mjs --push (which updates BOTH GitHub AI Mirror mlhammes2/ecmd-ai-mirror AND G:\\My Drive\\ECMD AI Reference) without 50-90 turn loops.",
  "- Optional agy Path: Use epen (agy.exe with -p as the LAST argument) only when interactive CLI execution is desired; keep prompts under 10 turns.",
  "- 4-Target Sync Rule: Any workflow/runner/script update syncs src/lib/ecmdBootPrompt.ts (/workflow), AGENTS.md, GEMINI.md (< 6 KB), and public.ecmd_external_ai_cms in the same turn.",
  "- Plain-English Explanations (Smart High-School Level): Owner is a hands-on small business owner (not a coder) building on a tight budget with big goals. Explain architecture, bugs, SQL, and fixes in clear, everyday plain English with no unnecessary jargon.",
  "",
  "--- 3. STRICT DUAL-AI BOUNDARY & POWERSHELL PASTE RULE ---",
  "- Admin/dev tools stay strictly on owner/admin side; customer-facing site AI uses the dedicated GEMINI_API_KEY inside Supabase Edge Functions (ecmd-carbon-bridge / geminiAssistant).",
  "- PowerShell Paste Rule: Every PowerShell script ends with Write-Host \"DONE\" (and a trailing blank line) so it runs all the way through without asking for an extra Enter."
].join("\n");

fs.writeFileSync(
  path.join(hubRoot, "src", "lib", "ecmdBootPrompt.ts"),
  `export const ECMD_SIDEBAR_BOOT_PROMPT = ${JSON.stringify(bootPromptText)};\n\nexport default ECMD_SIDEBAR_BOOT_PROMPT;\n`,
  "utf8"
);
console.log("Updated src/lib/ecmdBootPrompt.ts (/workflow copy box)");

// 2 & 3) Sync AGENTS.md and GEMINI.md (< 6 KB strict check)
const compactWorkflowMd = [
  "## Deterministic PowerShell + GitHub/Drive/Supabase Eyes Workflow (Low-Turn Default)",
  "- **0ms Eyes & Mirror:** Chrome Side Panel reads `#ecmd-unified-errors-json` & `#ecmd-supabase-live-json` on `/errors` & `/workflow` automatically (0ms), plus `mlhammes2/ecmd-ai-mirror` (`SITE_MANIFEST.md`).",
  "- **Role Split:** PowerShell runs single-paste scripts updating files, running `node scripts/ecmd-sql.mjs` on `lvynkeuceiqxafgpgdvs`, verifying `npx tsc --noEmit` & `npx vitest run`, and running `node C:\\ECMD\\scripts\\sync-ai-mirror.mjs --push` (syncs GitHub mirror + `G:\\My Drive\\ECMD AI Reference`).",
  "- **Optional `agy` Path:** Use `epen` (`agy.exe` with `-p` LAST) only when interactive CLI execution is desired (< 10 turns).",
  "- **4-Target Sync Rule:** Workflow/script updates sync `src/lib/ecmdBootPrompt.ts`, `AGENTS.md`, `GEMINI.md` (< 6 KB), and `public.ecmd_external_ai_cms` in-turn.",
  "- **Plain-English Rule:** Owner is a hands-on small business owner (not a coder); explain architecture, bugs, SQL, and fixes in clear, everyday plain English.",
  "- **PowerShell Paste Rule:** End every PowerShell script with `Write-Host \"DONE\"` + trailing blank line."
].join("\n");

function replaceWorkflowSection(mdFile, enforceUnder6Kb = false) {
  if (!fs.existsSync(mdFile)) return;
  const raw = fs.readFileSync(mdFile, "utf8");
  const markerA = "## Deterministic PowerShell + GitHub/Supabase Eyes Workflow";
  const markerB = "## Deterministic PowerShell + GitHub/Drive/Supabase Eyes Workflow";
  let idx = raw.indexOf(markerA);
  if (idx === -1) idx = raw.indexOf(markerB);
  const base = idx >= 0 ? raw.slice(0, idx).trimEnd() : raw.trimEnd();
  let next = base + "\n\n" + compactWorkflowMd + "\n";
  if (enforceUnder6Kb && Buffer.byteLength(next, "utf8") >= 5950) {
    throw new Error(`${mdFile} exceeded 5950 bytes (${Buffer.byteLength(next, "utf8")} B)`);
  }
  fs.writeFileSync(mdFile, next, "utf8");
  console.log(`Synced ${mdFile} (${Buffer.byteLength(next, "utf8")} bytes)`);
}

replaceWorkflowSection(path.join(hubRoot, "AGENTS.md"), false);
replaceWorkflowSection(path.join(hubRoot, "GEMINI.md"), true);
replaceWorkflowSection(path.join(ecmdRoot, "GEMINI.md"), true);

// 4) Sync public.ecmd_external_ai_cms via scripts/ecmd-sql.mjs dynamically
try {
  const sqlRunner = path.join(hubRoot, "scripts", "ecmd-sql.mjs");
  const colsOut = execFileSync(
    process.execPath,
    [sqlRunner, "SELECT column_name FROM information_schema.columns WHERE table_schema='public' AND table_name='ecmd_external_ai_cms' ORDER BY ordinal_position;"],
    { encoding: "utf8" }
  );
  const parsedCols = JSON.parse(colsOut);
  const colRows = Array.isArray(parsedCols) ? parsedCols : (parsedCols?.rows || parsedCols?.data || []);
  const colNames = colRows.map((r) => String(r.column_name));
  const textCol = ["content", "prompt", "body", "value", "markdown", "instructions"].find((c) => colNames.includes(c));
  const keyCol = ["slug", "key", "section", "title", "name", "doc_key"].find((c) => colNames.includes(c));

  if (textCol && keyCol) {
    const escPrompt = bootPromptText.replace(/'/g, "''");
    const updateSql = `UPDATE public.ecmd_external_ai_cms SET "${textCol}" = '${escPrompt}' WHERE lower("${keyCol}"::text) LIKE '%boot%' OR lower("${keyCol}"::text) LIKE '%sidebar%';`;
    execFileSync(process.execPath, [sqlRunner, updateSql], { encoding: "utf8" });
    console.log(`Synced boot prompt to public.ecmd_external_ai_cms (${keyCol} -> ${textCol})`);
  } else {
    console.log("Inspected public.ecmd_external_ai_cms columns:", colNames.join(", "));
  }
} catch (e) {
  console.warn("Supabase ecmd_external_ai_cms sync notice:", e?.message || e);
}
