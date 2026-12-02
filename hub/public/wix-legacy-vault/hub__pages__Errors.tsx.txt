import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ECMD_SIDEBAR_BOOT_PROMPT, ECMD_STRICT_4WAY_SKILL } from "../lib/ecmdBootPrompt";
import { ECMD_WIX_ROUTE_MAP, ECMD_WIX_MSB_CONTAINERS, ECMD_WIX_GLOBAL_BUTTON_CONVENTIONS } from "../lib/ecmdWixRouterMap";
import { PsOnlyOutputPanel } from "../components/PsOnlyOutputPanel";
import { EcmdSupabaseMicroBoxes } from "../components/EcmdSupabaseMicroBoxes";

interface UnifiedTelemetryState {
  totalErrors: number;
  tscClean: boolean;
  tscOutput?: string;
  refCode?: string;
  errorsSummary?: string;
  criticalCanvasIssues?: unknown[];
  desktopIssues?: unknown[];
  tabletIssues?: unknown[];
  mobileIssues?: unknown[];
  runtimeErrors?: unknown[];
  counts: {
    compilerErrors: number;
    criticalCanvas: number;
    runtimeJs: number;
    deferredLayout: number;
    desktop?: number;
    tablet?: number;
    mobile?: number;
  };
  updatedAt?: string;
}

export function Errors() {
  const [unified, setUnified] = useState<UnifiedTelemetryState>({
    totalErrors: 0,
    tscClean: true,
    counts: { compilerErrors: 0, criticalCanvas: 0, runtimeJs: 0, deferredLayout: 0 },
  });
  const [archSummary, setArchSummary] = useState<unknown>({});
  const [syncStatus, setSyncStatus] = useState<string>("");
  const [syncingTarget, setSyncingTarget] = useState<string | null>(null);

  const pollAll = useCallback(async () => {
    const t = Date.now();
    try {
      const [telRes, diagRes, rtRes] = await Promise.all([
        fetch("/ai-telemetry.json?t=" + t).catch(() => null),
        fetch("/plasmic-diagnostics.json?t=" + t).catch(() => null),
        fetch("/runtime-errors.json?t=" + t).catch(() => null),
      ]);
      const tel = telRes && telRes.ok ? await telRes.json().catch(() => ({})) : {};
      const diag = diagRes && diagRes.ok ? await diagRes.json().catch(() => ({})) : {};
      const rt = rtRes && rtRes.ok ? await rtRes.json().catch(() => ([])) : [];

      const issues = Array.isArray(diag?.issues) ? diag.issues : [];
      const runtimeErrors = Array.isArray(rt) ? rt : Array.isArray(rt?.errors) ? rt.errors : [];
      const criticalCanvasIssues = issues.filter((i: any) => i?.severity === "error" || i?.severityTier === "critical");
      const desktopIssues = issues.filter((i: any) => i?.breakpoint === "desktop" && i?.severity !== "error");
      const tabletIssues = issues.filter((i: any) => i?.breakpoint === "tablet" && i?.severity !== "error");
      const mobileIssues = issues.filter((i: any) => i?.breakpoint === "mobile" && i?.severity !== "error");

      const tscClean = tel?.tscClean !== false;
      const compilerErrors = tscClean ? 0 : 1;

      setUnified({
        totalErrors: compilerErrors + criticalCanvasIssues.length + runtimeErrors.length + issues.length,
        tscClean,
        tscOutput: tel?.tscOutput || "",
        refCode: tel?.refCode || "",
        errorsSummary: tel?.errorsSummary || "",
        criticalCanvasIssues,
        desktopIssues,
        tabletIssues,
        mobileIssues,
        runtimeErrors,
        counts: {
          compilerErrors,
          criticalCanvas: criticalCanvasIssues.length,
          runtimeJs: runtimeErrors.length,
          deferredLayout: issues.length - criticalCanvasIssues.length,
          desktop: desktopIssues.length,
          tablet: tabletIssues.length,
          mobile: mobileIssues.length,
        },
        updatedAt: new Date().toISOString(),
      });
    } catch {}
  }, []);

  useEffect(() => {
    void pollAll();
    fetch("/architecture-index.json?t=" + Date.now())
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          // Slim summary + component & file list without 45KB duplicate text
          setArchSummary({
            summary: d.summary,
            plasmicComponents: d.plasmicComponents,
            brains: Array.isArray(d.brains)
              ? d.brains.map((b: any) => ({ id: b.id, files: b.hubFiles?.map((f: any) => f.path || f), tables: b.tables }))
              : d.brains,
          });
        }
      })
      .catch(() => {});

    const id = window.setInterval(() => void pollAll(), 3000);
    return () => window.clearInterval(id);
  }, [pollAll]);

  const handleManualCloudSync = async (target: "supabase" | "github") => {
    setSyncingTarget(target);
    setSyncStatus(target === "supabase" ? "Replicating C:\\ CSVs & Schema -> Supabase..." : "Hydrating GitHub Mirror...");
    try {
      const res = await fetch("/__ecmd_cms_api?action=sync_cloud", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target }),
      });
      const data = await res.json();
      setSyncStatus(data?.ok ? `✓ ${target.toUpperCase()} synced cleanly!` : `Sync error: ${data?.output || "failed"}`);
      void pollAll();
    } catch (e) {
      setSyncStatus("Sync error: " + String(e));
    } finally {
      setSyncingTarget(null);
    }
  };

  const bootText = useMemo(
    () => `${ECMD_SIDEBAR_BOOT_PROMPT}\n\n${ECMD_STRICT_4WAY_SKILL}`.trim(),
    []
  );

  return (
    <main
      style={{
        minHeight: "100dvh",
        background: "#050A12",
        color: "#E2E8F0",
        fontFamily: "Inter, system-ui, sans-serif",
        padding: "10px 14px 24px",
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      {/* Pure AI Control Bar + 1-Click On-Demand Supabase / GitHub Sync */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          padding: "7px 10px",
          borderRadius: 8,
          background: "#0B1520",
          border: "1px solid #1E293B",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 11.5, fontWeight: 800, color: "#14B8A6" }}>
            🤖 PURE AI TELEMETRY &amp; VAULT (/errors)
          </span>
          <span
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              padding: "2px 7px",
              borderRadius: 999,
              background: unified.tscClean ? "rgba(16,185,129,0.16)" : "rgba(239,68,68,0.22)",
              color: unified.tscClean ? "#6EE7B7" : "#FCA5A5",
            }}
          >
            {unified.tscClean ? "✓ TSC: 0" : "🚨 TSC ERROR"}
          </span>
          <span
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              padding: "2px 7px",
              borderRadius: 999,
              background: unified.counts?.runtimeJs === 0 ? "rgba(16,185,129,0.16)" : "rgba(239,68,68,0.22)",
              color: unified.counts?.runtimeJs === 0 ? "#6EE7B7" : "#FCA5A5",
            }}
          >
            Runtime: {unified.counts?.runtimeJs ?? 0}
          </span>
          <span style={{ fontSize: 10.5, color: "#64748B" }}>
            Layout: {unified.counts?.deferredLayout ?? 0}
          </span>
          {syncStatus && <span style={{ fontSize: 11, color: "#5EEAD4", fontWeight: 600 }}>{syncStatus}</span>}
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button
            type="button"
            disabled={syncingTarget !== null}
            onClick={() => void handleManualCloudSync("supabase")}
            title="One-click push of local CSVs, Hydration & Vault to Supabase (for built-in site AI agent)"
            style={{
              background: "#10B981",
              color: "#042F2E",
              border: "none",
              borderRadius: 6,
              padding: "4px 10px",
              fontSize: 11,
              fontWeight: 800,
              cursor: syncingTarget ? "wait" : "pointer",
            }}
          >
            {syncingTarget === "supabase" ? "Syncing Supabase..." : "⚡ Replicate to Supabase"}
          </button>
          <button
            type="button"
            disabled={syncingTarget !== null}
            onClick={() => void handleManualCloudSync("github")}
            title="Optional one-click GitHub mirror push (Google Drive disabled)"
            style={{
              background: "#1E293B",
              color: "#CBD5E1",
              border: "1px solid #334155",
              borderRadius: 6,
              padding: "4px 9px",
              fontSize: 11,
              fontWeight: 600,
              cursor: syncingTarget ? "wait" : "pointer",
            }}
          >
            {syncingTarget === "github" ? "Pushing GitHub..." : "🚀 Hydrate GitHub"}
          </button>
          <button
            type="button"
            onClick={() => void pollAll()}
            style={{
              background: "#0F172A",
              color: "#5EEAD4",
              border: "1px solid #14B8A6",
              borderRadius: 6,
              padding: "4px 9px",
              fontSize: 11,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            ↻ Refresh
          </button>
        </div>
      </div>

      {/* 1. PowerShell Terminal Stream */}
      <PsOnlyOutputPanel />

      {/* 2. Priority File Pinner + Site-Wide Wix/Hub Element Index + 24+ Supabase Micro-Boxes */}
      <EcmdSupabaseMicroBoxes />

      {/* 3. Core 22px Machine-Readable Telemetry Micro-Boxes */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 4,
          padding: "6px 8px",
          borderRadius: 8,
          background: "#070D17",
          border: "1px solid #1E293B",
        }}
      >
        <div style={{ background: "#04080F", border: "1px solid #1E293B", borderRadius: 4, padding: 3 }}>
          <div style={{ fontSize: 8, fontWeight: 700, color: "#5EEAD4" }}>#ecmd-unified-errors-json</div>
          <pre id="ecmd-unified-errors-json" style={{ margin: 0, height: 22, overflow: "auto", fontSize: 6.5, color: "#475569", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
            {JSON.stringify(unified)}
          </pre>
        </div>

        <div style={{ background: "#04080F", border: "1px solid #1E293B", borderRadius: 4, padding: 3 }}>
          <div style={{ fontSize: 8, fontWeight: 700, color: "#5EEAD4" }}>#ecmd-wix-router-map-json</div>
          <pre id="ecmd-wix-router-map-json" style={{ margin: 0, height: 22, overflow: "auto", fontSize: 6.5, color: "#475569", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
            {JSON.stringify({ msbContainers: ECMD_WIX_MSB_CONTAINERS, buttonConventions: ECMD_WIX_GLOBAL_BUTTON_CONVENTIONS, routes: ECMD_WIX_ROUTE_MAP })}
          </pre>
        </div>

        <div style={{ background: "#04080F", border: "1px solid #1E293B", borderRadius: 4, padding: 3 }}>
          <div style={{ fontSize: 8, fontWeight: 700, color: "#5EEAD4" }}>#ecmd-architecture-index-json</div>
          <pre id="ecmd-architecture-index-json" style={{ margin: 0, height: 22, overflow: "auto", fontSize: 6.5, color: "#475569", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
            {JSON.stringify(archSummary)}
          </pre>
        </div>

        <div style={{ background: "#04080F", border: "1px solid #1E293B", borderRadius: 4, padding: 3 }}>
          <div style={{ fontSize: 8, fontWeight: 700, color: "#5EEAD4" }}>#ecmd-bootup-reminder-json</div>
          <pre id="ecmd-bootup-reminder-json" style={{ margin: 0, height: 22, overflow: "auto", fontSize: 6.5, color: "#475569", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
            {bootText}
          </pre>
        </div>
      </div>
    </main>
  );
}

export default Errors;
