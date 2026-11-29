import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const secPath = path.join(hubRoot, "src", "pages", "SecurityPage.tsx");

for (const rel of [
  "src/components/layout/AppHeader.tsx",
  "src/pages/Workflow.tsx",
  "src/pages/Errors.tsx",
]) {
  const full = path.join(hubRoot, rel);
  if (fs.existsSync(full)) {
    const txt = fs.readFileSync(full, "utf8");
    const classMatches = [...txt.matchAll(/className="([^"]+)"/g)].map((m) => m[1]);
    console.log(`=== ${rel} (${txt.split(/\r?\n/).length} lines) ===`);
    console.log("Sample classes:", [...new Set(classMatches)].slice(0, 12).join(" | "));
  }
}

const darkThemeSecurityCode = `import React, { useMemo, useState } from "react";

interface LiveTableItem {
  table_name: string;
  live_rows?: number;
  rls_enabled?: boolean;
}

interface SecuritySuggestion {
  id: string;
  title: string;
  severity: "High" | "Medium" | "Pre-Launch";
  summary: string;
  prompt: string;
}

const DEFAULT_PASSCODE = "ECMD_AI!";
const PASSCODE_STORAGE_KEY = "ecmd_security_passcode_v1";
const RLS_OVERRIDES_STORAGE_KEY = "ecmd_security_rls_overrides_v1";

const SECURITY_SUGGESTIONS: SecuritySuggestion[] = [
  {
    id: "anon-write-guards",
    title: "Block Anonymous Writes on CRM, Bookings & Queue Tables",
    severity: "High",
    summary:
      "Even when a table has RLS ON or stays open during dev, ensure anon/public roles cannot insert, update, or delete customer jobs, payments, or runner queues without authentication.",
    prompt:
      "Audit my Supabase RLS policies across ecmd_crm_*, ecmd_wix_bookings, ecmd_wix_payment_methods, and ecmd_cli_queue so public/anon read access stays usable during dev while unauthenticated writes are blocked, and show me the exact SQL policies.",
  },
  {
    id: "edge-auth-origin",
    title: "Verify Origin, Rate Limits & Auth on Edge Functions",
    severity: "High",
    summary:
      "Protect ecmd-carbon-bridge, ecmd-dev-gateway, and geminiAssistant against unauthorized requests, replay bursts, or missing origin/auth checks when called from browser or runner clients.",
    prompt:
      "Review ecmd-carbon-bridge, ecmd-dev-gateway, and geminiAssistant for origin checks, request validation, and abuse/rate protection without breaking my local dev and mirror sync workflow.",
  },
  {
    id: "mirror-secret-scrubber",
    title: "Audit Mirror Redactions Before Pushing Public Snapshots",
    severity: "Medium",
    summary:
      "Confirm sync-ai-mirror.mjs never includes service keys, private webhooks, customer PII, or internal auth tokens in SITE_MANIFEST or mirrored JSON/CSV files.",
    prompt:
      "Check sync-ai-mirror.mjs and SITE_MANIFEST generation rules to make sure no secrets, tokens, or restricted tables leak into mlhammes2/ecmd-ai-mirror.",
  },
  {
    id: "client-storage-hygiene",
    title: "Review localStorage Session & Passcode Handling",
    severity: "Medium",
    summary:
      "Keep dev passcodes and temporary local overrides scoped strictly to local dev tooling, and avoid storing sensitive auth tokens or PII in unencrypted browser storage.",
    prompt:
      "Inspect how localStorage is used across src/ for auth state, cached data, and dev passcodes, and suggest safe cleanup or expiration rules for production.",
  },
  {
    id: "pre-launch-rls-lock",
    title: "One-Click Pre-Launch RLS Hardening Checklist",
    severity: "Pre-Launch",
    summary:
      "Once /packages and other pages are built and ready for real customers, flip legacy/dev-open tables to proper RLS policies and test queries under an anon Supabase client.",
    prompt:
      "Generate a pre-launch Supabase RLS hardening checklist and verification script for all 57 public tables in lvynkeuceiqxafgpgdvs, separating public catalog tables from private CRM/ops tables.",
  },
];

const FULL_57_TABLES: LiveTableItem[] = [
  { table_name: "ecmd_advanced_suggestions", live_rows: 31, rls_enabled: false },
  { table_name: "ecmd_ai_inbox", live_rows: 1, rls_enabled: true },
  { table_name: "ecmd_ai_registry", live_rows: 31, rls_enabled: true },
  { table_name: "ecmd_brain", live_rows: 78, rls_enabled: true },
  { table_name: "ecmd_bridge_logs", live_rows: 23, rls_enabled: true },
  { table_name: "ecmd_cli_queue", live_rows: 12, rls_enabled: false },
  { table_name: "ecmd_codebase", live_rows: 78, rls_enabled: true },
  { table_name: "ecmd_conversations", live_rows: 1, rls_enabled: true },
  { table_name: "ecmd_crm_availability", live_rows: 4, rls_enabled: true },
  { table_name: "ecmd_crm_contacts", live_rows: 5, rls_enabled: true },
  { table_name: "ecmd_crm_contractors", live_rows: 4, rls_enabled: true },
  { table_name: "ecmd_crm_customers", live_rows: 4, rls_enabled: true },
  { table_name: "ecmd_crm_jobs", live_rows: 7, rls_enabled: true },
  { table_name: "ecmd_crm_locations", live_rows: 5, rls_enabled: true },
  { table_name: "ecmd_crm_subscriptions", live_rows: 0, rls_enabled: true },
  { table_name: "ecmd_crm_temp_cart", live_rows: 4, rls_enabled: true },
  { table_name: "ecmd_crm_vehicles", live_rows: 6, rls_enabled: true },
  { table_name: "ecmd_dev_jobs", live_rows: 0, rls_enabled: false },
  { table_name: "ecmd_diagnostic_runs", live_rows: 1, rls_enabled: false },
  { table_name: "ecmd_external_ai_cms", live_rows: 41, rls_enabled: false },
  { table_name: "ecmd_files_mirror", live_rows: 99, rls_enabled: false },
  { table_name: "ecmd_members", live_rows: 0, rls_enabled: true },
  { table_name: "ecmd_messages", live_rows: 6, rls_enabled: true },
  { table_name: "ecmd_packages", live_rows: 4, rls_enabled: false },
  { table_name: "ecmd_pen_turns", live_rows: 55, rls_enabled: false },
  { table_name: "ecmd_plasmic_hydration", live_rows: 1, rls_enabled: false },
  { table_name: "ecmd_service_packages", live_rows: 36, rls_enabled: true },
  { table_name: "ecmd_site_blueprints", live_rows: 106, rls_enabled: true },
  { table_name: "ecmd_site_menu_buttons", live_rows: 17, rls_enabled: false },
  { table_name: "ecmd_sql_logs", live_rows: 20, rls_enabled: false },
  { table_name: "ecmd_telemetry", live_rows: 0, rls_enabled: true },
  { table_name: "ecmd_whats_included", live_rows: 30, rls_enabled: true },
  { table_name: "ecmd_wix_active_subscriptions", live_rows: 0, rls_enabled: true },
  { table_name: "ecmd_wix_ai_brain_master_index", live_rows: 7, rls_enabled: true },
  { table_name: "ecmd_wix_ai_capabilities_rules", live_rows: 15, rls_enabled: true },
  { table_name: "ecmd_wix_ai_persona_response_rules", live_rows: 4, rls_enabled: true },
  { table_name: "ecmd_wix_availability_rules", live_rows: 4, rls_enabled: true },
  { table_name: "ecmd_wix_bookings", live_rows: 0, rls_enabled: true },
  { table_name: "ecmd_wix_calendar_time_slots", live_rows: 3, rls_enabled: true },
  { table_name: "ecmd_wix_code_and_blueprints", live_rows: 80, rls_enabled: true },
  { table_name: "ecmd_wix_contractors", live_rows: 4, rls_enabled: true },
  { table_name: "ecmd_wix_customer_contacts", live_rows: 5, rls_enabled: true },
  { table_name: "ecmd_wix_customer_locations", live_rows: 5, rls_enabled: true },
  { table_name: "ecmd_wix_customer_profiles", live_rows: 3, rls_enabled: true },
  { table_name: "ecmd_wix_customer_vehicles", live_rows: 6, rls_enabled: true },
  { table_name: "ecmd_wix_discounts", live_rows: 1, rls_enabled: true },
  { table_name: "ecmd_wix_global_settings", live_rows: 1, rls_enabled: true },
  { table_name: "ecmd_wix_legacy_vault", live_rows: 106, rls_enabled: false },
  { table_name: "ecmd_wix_login_security", live_rows: 7, rls_enabled: true },
  { table_name: "ecmd_wix_payment_methods", live_rows: 15, rls_enabled: true },
  { table_name: "ecmd_wix_profile_buttons", live_rows: 0, rls_enabled: true },
  { table_name: "ecmd_wix_promo_codes", live_rows: 0, rls_enabled: true },
  { table_name: "ecmd_wix_scheduled_jobs", live_rows: 7, rls_enabled: true },
  { table_name: "ecmd_wix_site_buttons", live_rows: 81, rls_enabled: true },
  { table_name: "ecmd_wix_sync_errors", live_rows: 9, rls_enabled: true },
  { table_name: "ecmd_wix_temporary_data", live_rows: 2, rls_enabled: true },
  { table_name: "ecmd_wix_vehicle_categories", live_rows: 14, rls_enabled: true },
];

const HIGH_RISK_PREFIXES = [
  "ecmd_crm_",
  "ecmd_wix_customer_",
  "ecmd_wix_bookings",
  "ecmd_wix_payment_methods",
  "ecmd_wix_login_security",
  "ecmd_wix_contractors",
  "ecmd_wix_scheduled_jobs",
  "ecmd_members",
  "ecmd_messages",
];

const OPS_LOG_TABLES = new Set([
  "ecmd_ai_inbox",
  "ecmd_bridge_logs",
  "ecmd_cli_queue",
  "ecmd_codebase",
  "ecmd_conversations",
  "ecmd_dev_jobs",
  "ecmd_diagnostic_runs",
  "ecmd_files_mirror",
  "ecmd_pen_turns",
  "ecmd_sql_logs",
  "ecmd_telemetry",
  "ecmd_wix_sync_errors",
  "ecmd_wix_temporary_data",
]);

function getStoredPasscode(): string {
  try {
    const saved = window.localStorage.getItem(PASSCODE_STORAGE_KEY);
    return saved && saved.length > 0 ? saved : DEFAULT_PASSCODE;
  } catch {
    return DEFAULT_PASSCODE;
  }
}

function getStoredRlsOverrides(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(RLS_OVERRIDES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function describeRisk(
  tableName: string,
  rlsOn: boolean
): { tier: "high" | "ops" | "public"; note: string } {
  if (HIGH_RISK_PREFIXES.some((p) => tableName.startsWith(p))) {
    return {
      tier: "high",
      note: rlsOn
        ? "Customer/booking/auth/payment data — RLS ON; keep policies locked before launch."
        : "Customer/booking/auth/payment data — RLS OFF; enable & scope before launch.",
    };
  }
  if (OPS_LOG_TABLES.has(tableName)) {
    return {
      tier: "ops",
      note: rlsOn
        ? "Internal runner/queue/log table — RLS ON; restrict anon/public access."
        : "Internal runner/queue/log table — kept open during active build; lock before launch.",
    };
  }
  return {
    tier: "public",
    note: rlsOn
      ? "Catalog/CMS/config table — RLS ON; verify public read vs. write rules."
      : "Catalog/CMS/config table — RLS OFF; convenient for dev/mirror reads.",
  };
}

function readSupabaseSnapshot(): LiveTableItem[] {
  const hostEl = document.getElementById("ecmd-supabase-live-json");
  if (hostEl?.textContent) {
    try {
      const parsed = JSON.parse(hostEl.textContent);
      if (Array.isArray(parsed?.tables) && parsed.tables.length > 0) {
        return parsed.tables;
      }
    } catch {
      // fallback below
    }
  }
  return FULL_57_TABLES;
}

const cardStyle: React.CSSProperties = {
  backgroundColor: "#0b161a",
  border: "1px solid #19343c",
  borderRadius: 12,
  padding: 16,
};

const pillBtnStyle = (active: boolean): React.CSSProperties => ({
  padding: "6px 12px",
  borderRadius: 8,
  cursor: "pointer",
  fontSize: 13,
  fontWeight: active ? 700 : 500,
  backgroundColor: active ? "#0f2e29" : "#0b161a",
  color: active ? "#34d399" : "#cbd5e1",
  border: active ? "1px solid #10b981" : "1px solid #1e3a42",
});

const inputStyle: React.CSSProperties = {
  padding: "7px 11px",
  borderRadius: 8,
  border: "1px solid #1e3a42",
  backgroundColor: "#060d10",
  color: "#e2e8f0",
  fontSize: 13,
};

export default function SecurityPage() {
  const initialTables = useMemo(() => readSupabaseSnapshot(), []);
  const [viewMode, setViewMode] = useState<"rls" | "suggestions">("rls");
  const [filter, setFilter] = useState<"all" | "off" | "on" | "high" | "ops">("all");
  const [search, setSearch] = useState("");
  const [passcodeInput, setPasscodeInput] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [authError, setAuthError] = useState("");
  const [rlsOverrides, setRlsOverrides] = useState<Record<string, boolean>>(() =>
    getStoredRlsOverrides()
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [prevPassword, setPrevPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [pwStatus, setPwStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  const rows = useMemo(() => {
    return initialTables
      .map((t) => {
        const effectiveRls = rlsOverrides[t.table_name] ?? Boolean(t.rls_enabled);
        const info = describeRisk(t.table_name, effectiveRls);
        return {
          name: t.table_name,
          liveRows: t.live_rows ?? 0,
          rlsOn: effectiveRls,
          tier: info.tier,
          note: info.note,
        };
      })
      .filter((item) => {
        if (search.trim() && !item.name.toLowerCase().includes(search.trim().toLowerCase())) {
          return false;
        }
        if (filter === "off") return !item.rlsOn;
        if (filter === "on") return item.rlsOn;
        if (filter === "high") return item.tier === "high";
        if (filter === "ops") return item.tier === "ops";
        return true;
      });
  }, [initialTables, rlsOverrides, filter, search]);

  const onCount = initialTables.filter(
    (t) => rlsOverrides[t.table_name] ?? Boolean(t.rls_enabled)
  ).length;
  const offCount = initialTables.length - onCount;

  function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    if (passcodeInput === getStoredPasscode()) {
      setUnlocked(true);
      setAuthError("");
    } else {
      setAuthError("Passcode did not match.");
    }
  }

  function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    const activePasscode = getStoredPasscode();
    if (prevPassword !== activePasscode) {
      setPwStatus({ ok: false, msg: "Previous password is incorrect." });
      return;
    }
    if (newPassword.length < 4) {
      setPwStatus({ ok: false, msg: "New password must be at least 4 characters." });
      return;
    }
    if (newPassword !== confirmPassword) {
      setPwStatus({ ok: false, msg: "New password and confirmation do not match." });
      return;
    }
    try {
      window.localStorage.setItem(PASSCODE_STORAGE_KEY, newPassword);
    } catch {
      // ignore storage errors
    }
    setPrevPassword("");
    setNewPassword("");
    setConfirmPassword("");
    setPwStatus({ ok: true, msg: "Dev passcode updated and saved." });
  }

  function toggleTableRls(tableName: string, current: boolean) {
    const nextVal = !current;
    setRlsOverrides((prev) => {
      const updated = { ...prev, [tableName]: nextVal };
      try {
        window.localStorage.setItem(RLS_OVERRIDES_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore storage errors
      }
      return updated;
    });
  }

  async function handleCopyPrompt(item: SecuritySuggestion) {
    try {
      await navigator.clipboard.writeText(item.prompt);
      setCopiedId(item.id);
      window.setTimeout(() => setCopiedId((cur) => (cur === item.id ? null : cur)), 1800);
    } catch {
      setCopiedId(item.id);
    }
  }

  const sqlPreview = useMemo(() => {
    return initialTables
      .map((t) => {
        const desired = rlsOverrides[t.table_name] ?? Boolean(t.rls_enabled);
        return \`ALTER TABLE public.\${t.table_name} \${desired ? "ENABLE" : "DISABLE"} ROW LEVEL SECURITY;\`;
      })
      .join("\\n");
  }, [initialTables, rlsOverrides]);

  return (
    <div
      style={{
        minHeight: "100vh",
        backgroundColor: "#060d10",
        color: "#e2e8f0",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <main style={{ maxWidth: 1160, margin: "0 auto", padding: "24px 20px 48px" }}>
        <header
          style={{
            ...cardStyle,
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 12,
            marginBottom: 18,
          }}
        >
          <div>
            <div style={{ fontSize: 11, letterSpacing: "0.08em", color: "#34d399", fontWeight: 700 }}>
              ECMD CARBON 4 · BUILD MODE
            </div>
            <h1 style={{ margin: "2px 0 0", fontSize: 24, color: "#f8fafc" }}>
              Security &amp; RLS Matrix
            </h1>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "#94a3b8" }}>
              Open read/mirror access preserved while building; review toggles before launch.
            </p>
          </div>
          <nav style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            <a
              href="/workflow"
              style={{
                padding: "7px 12px",
                borderRadius: 8,
                backgroundColor: "#060d10",
                border: "1px solid #1e3a42",
                color: "#cbd5e1",
                textDecoration: "none",
                fontSize: 13,
              }}
            >
              Workflow &amp; Boot-Up
            </a>
            <a
              href="/errors"
              style={{
                padding: "7px 12px",
                borderRadius: 8,
                backgroundColor: "#060d10",
                border: "1px solid #1e3a42",
                color: "#cbd5e1",
                textDecoration: "none",
                fontSize: 13,
              }}
            >
              Errors &amp; Issues
            </a>
            <a
              href="/security"
              style={{
                padding: "7px 12px",
                borderRadius: 8,
                backgroundColor: "#0f2e29",
                border: "1px solid #10b981",
                color: "#34d399",
                textDecoration: "none",
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              Security
            </a>
            <a
              href="/"
              style={{
                padding: "7px 12px",
                borderRadius: 8,
                backgroundColor: "#10b981",
                color: "#04100c",
                textDecoration: "none",
                fontSize: 13,
                fontWeight: 700,
              }}
            >
              Live Site (/) ↗
            </a>
          </nav>
        </header>

        <section
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
            gap: 12,
            marginBottom: 18,
          }}
        >
          <div style={cardStyle}>
            <div style={{ fontSize: 11, color: "#94a3b8", textTransform: "uppercase" }}>
              Tables Indexed
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, color: "#f8fafc", marginTop: 4 }}>
              {initialTables.length}
            </div>
          </div>
          <div style={cardStyle}>
            <div style={{ fontSize: 11, color: "#94a3b8", textTransform: "uppercase" }}>
              RLS ON
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, color: "#34d399", marginTop: 4 }}>
              {onCount}
            </div>
          </div>
          <div style={cardStyle}>
            <div style={{ fontSize: 11, color: "#94a3b8", textTransform: "uppercase" }}>
              RLS OFF
            </div>
            <div style={{ fontSize: 24, fontWeight: 700, color: "#fbbf24", marginTop: 4 }}>
              {offCount}
            </div>
          </div>
        </section>

        <section style={{ ...cardStyle, marginBottom: 18 }}>
          <h2 style={{ margin: "0 0 10px", fontSize: 16, color: "#f8fafc" }}>
            Keys &amp; Endpoints (Passcode Protected)
          </h2>
          {!unlocked ? (
            <form onSubmit={handleUnlock} style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
              <input
                type="password"
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Enter dev passcode"
                style={inputStyle}
              />
              <button type="submit" style={pillBtnStyle(true)}>
                Reveal Keys
              </button>
              {authError && <span style={{ color: "#f87171", fontSize: 13 }}>{authError}</span>}
            </form>
          ) : (
            <div style={{ fontSize: 13, lineHeight: 1.7, color: "#cbd5e1" }}>
              <div>
                <strong style={{ color: "#f8fafc" }}>Project Ref:</strong> lvynkeuceiqxafgpgdvs
              </div>
              <div>
                <strong style={{ color: "#f8fafc" }}>Supabase URL:</strong>{" "}
                https://lvynkeuceiqxafgpgdvs.supabase.co
              </div>
              <div>
                <strong style={{ color: "#f8fafc" }}>Edge Endpoints:</strong> ecmd-carbon-bridge,
                ecmd-dev-gateway, geminiAssistant
              </div>

              <form
                onSubmit={handleChangePassword}
                style={{
                  marginTop: 14,
                  paddingTop: 14,
                  borderTop: "1px solid #19343c",
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 8,
                  alignItems: "center",
                }}
              >
                <strong style={{ width: "100%", fontSize: 14, color: "#f8fafc" }}>
                  Change Dev Passcode
                </strong>
                <input
                  type="password"
                  value={prevPassword}
                  onChange={(e) => setPrevPassword(e.target.value)}
                  placeholder="Previous password"
                  style={inputStyle}
                />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New password"
                  style={inputStyle}
                />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  style={inputStyle}
                />
                <button type="submit" style={pillBtnStyle(true)}>
                  Update Passcode
                </button>
                {pwStatus && (
                  <span style={{ color: pwStatus.ok ? "#34d399" : "#f87171", fontSize: 13 }}>
                    {pwStatus.msg}
                  </span>
                )}
              </form>

              <button
                type="button"
                onClick={() => {
                  setUnlocked(false);
                  setPasscodeInput("");
                  setPwStatus(null);
                }}
                style={{ ...pillBtnStyle(false), marginTop: 12 }}
              >
                Lock Keys
              </button>
            </div>
          )}
        </section>

        <section style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
          <button
            type="button"
            onClick={() => {
              setViewMode("rls");
              setFilter("all");
            }}
            style={pillBtnStyle(viewMode === "rls" && filter === "all")}
          >
            All Tables
          </button>
          <button
            type="button"
            onClick={() => setViewMode("suggestions")}
            style={pillBtnStyle(viewMode === "suggestions")}
          >
            Security Suggestions ({SECURITY_SUGGESTIONS.length})
          </button>

          {viewMode === "rls" && (
            <>
              {(["off", "on", "high", "ops"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  style={pillBtnStyle(filter === tab)}
                >
                  {tab === "off" && "RLS OFF"}
                  {tab === "on" && "RLS ON"}
                  {tab === "high" && "High Risk / PII"}
                  {tab === "ops" && "Ops & Logs"}
                </button>
              ))}
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter table name..."
                style={{ ...inputStyle, minWidth: 200 }}
              />
            </>
          )}
        </section>

        {viewMode === "rls" ? (
          <>
            <section style={{ display: "grid", gap: 8, marginBottom: 20 }}>
              {rows.map((r) => (
                <div
                  key={r.name}
                  style={{
                    ...cardStyle,
                    padding: "12px 16px",
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 12,
                  }}
                >
                  <div style={{ flex: "1 1 360px" }}>
                    <strong style={{ color: "#f8fafc" }}>{r.name}</strong>{" "}
                    <span style={{ color: "#94a3b8", fontSize: 12 }}>({r.liveRows} rows)</span>
                    <div style={{ fontSize: 13, color: "#cbd5e1", marginTop: 3 }}>{r.note}</div>
                  </div>
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                      cursor: "pointer",
                      color: r.rlsOn ? "#34d399" : "#fbbf24",
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(r.rlsOn)}
                      onChange={() => toggleTableRls(r.name, Boolean(r.rlsOn))}
                    />
                    <span>RLS {r.rlsOn ? "ON" : "OFF"}</span>
                  </label>
                </div>
              ))}
            </section>

            <section style={cardStyle}>
              <h2 style={{ margin: "0 0 8px", fontSize: 15, color: "#f8fafc" }}>
                Staged SQL Preview (Copy When Ready to Apply)
              </h2>
              <pre
                style={{
                  margin: 0,
                  maxHeight: 240,
                  overflow: "auto",
                  fontSize: 12,
                  backgroundColor: "#060d10",
                  padding: 12,
                  borderRadius: 8,
                  border: "1px solid #19343c",
                  color: "#a7f3d0",
                }}
              >
                {sqlPreview}
              </pre>
            </section>
          </>
        ) : (
          <section style={{ display: "grid", gap: 12 }}>
            {SECURITY_SUGGESTIONS.map((item) => {
              const isCopied = copiedId === item.id;
              return (
                <article key={item.id} style={{ ...cardStyle, display: "grid", gap: 8 }}>
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <div>
                      <strong style={{ color: "#f8fafc" }}>{item.title}</strong>{" "}
                      <span style={{ fontSize: 12, color: "#34d399" }}>[{item.severity}]</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopyPrompt(item)}
                      style={pillBtnStyle(isCopied)}
                    >
                      {isCopied ? "Copied Prompt!" : "Copy Prompt"}
                    </button>
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: "#cbd5e1" }}>{item.summary}</p>
                  <pre
                    style={{
                      margin: 0,
                      padding: 10,
                      borderRadius: 8,
                      fontSize: 12,
                      whiteSpace: "pre-wrap",
                      backgroundColor: "#060d10",
                      border: "1px solid #19343c",
                      color: "#e2e8f0",
                    }}
                  >
                    {item.prompt}
                  </pre>
                </article>
              );
            })}
          </section>
        )}
      </main>
    </div>
  );
}
`;

fs.writeFileSync(secPath, darkThemeSecurityCode, "utf8");
console.log("Matched /security styling to dark ECMD Carbon theme");
