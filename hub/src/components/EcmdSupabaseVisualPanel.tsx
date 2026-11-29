import React, { useCallback, useEffect, useState } from "react";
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
        carbonQuery<{ service_packages?: number; whats_included?: number; menu_buttons?: number; wix_vault_files?: number; external_ai_cms_rows?: number }>(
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
        setLoading(false);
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
            totalPublicTables: Number(fallback?.counts?.totalPublicTables || fallback?.tablesCount || fallbackTables.length || 57),
            servicePackages: Number(fallback?.counts?.servicePackages ?? prev.counts.servicePackages),
            whatsIncluded: Number(fallback?.counts?.whatsIncluded ?? prev.counts.whatsIncluded),
            siteMenuButtons: Number(fallback?.counts?.siteMenuButtons ?? prev.counts.siteMenuButtons),
            wixLegacyVaultFiles: Number(fallback?.counts?.wixLegacyVaultFiles ?? prev.counts.wixLegacyVaultFiles),
            externalAiCmsRows: Number(fallback?.counts?.externalAiCmsRows ?? prev.counts.externalAiCmsRows),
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
                ? `✓ Live DB (${snap.counts.totalPublicTables} tables)`
                : snap.source === "local-mirror-fallback"
                ? `Mirror Snapshot (${snap.counts.totalPublicTables} tables)`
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
