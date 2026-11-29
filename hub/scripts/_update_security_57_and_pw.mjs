import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const secPath = path.join(hubRoot, "src", "pages", "SecurityPage.tsx");

const updatedCode = `import React, { useMemo, useState } from "react";

interface LiveTableItem {
  table_name: string;
  live_rows?: number;
  rls_enabled?: boolean;
}

const DEFAULT_PASSCODE = "ECMD_AI!";
const PASSCODE_STORAGE_KEY = "ecmd_security_passcode_v1";
const RLS_OVERRIDES_STORAGE_KEY = "ecmd_security_rls_overrides_v1";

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

function describeRisk(tableName: string, rlsOn: boolean): { tier: "high" | "ops" | "public"; note: string } {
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

export default function SecurityPage() {
  const initialTables = useMemo(() => readSupabaseSnapshot(), []);
  const [filter, setFilter] = useState<"all" | "off" | "on" | "high" | "ops">("all");
  const [search, setSearch] = useState("");
  const [passcodeInput, setPasscodeInput] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [authError, setAuthError] = useState("");
  const [rlsOverrides, setRlsOverrides] = useState<Record<string, boolean>>(() =>
    getStoredRlsOverrides()
  );

  // Change password fields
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
    (t) => (rlsOverrides[t.table_name] ?? Boolean(t.rls_enabled))
  ).length;
  const offCount = initialTables.length - onCount;

  function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    const activePasscode = getStoredPasscode();
    if (passcodeInput === activePasscode) {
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

  const sqlPreview = useMemo(() => {
    return initialTables
      .map((t) => {
        const desired = rlsOverrides[t.table_name] ?? Boolean(t.rls_enabled);
        return \`ALTER TABLE public.\${t.table_name} \${desired ? "ENABLE" : "DISABLE"} ROW LEVEL SECURITY;\`;
      })
      .join("\\n");
  }, [initialTables, rlsOverrides]);

  return (
    <main style={{ maxWidth: 1120, margin: "0 auto", padding: 24, fontFamily: "system-ui, sans-serif" }}>
      <header style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: 12, marginBottom: 20 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24 }}>ECMD Security &amp; RLS Matrix</h1>
          <p style={{ margin: "4px 0 0", opacity: 0.8 }}>
            Build Mode Active — open read/mirror access preserved while developing; review toggles before launch.
          </p>
        </div>
        <nav style={{ display: "flex", gap: 12, alignItems: "center" }}>
          <a href="/">Live Site (/)</a>
          <a href="/workflow">Workflow &amp; Boot-Up</a>
          <a href="/errors">Errors &amp; Issues 2</a>
        </nav>
      </header>

      <section style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 12, marginBottom: 20 }}>
        <div style={{ padding: 12, border: "1px solid #334155", borderRadius: 8 }}>
          <div style={{ fontSize: 12, opacity: 0.75 }}>Tables Indexed</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{initialTables.length}</div>
        </div>
        <div style={{ padding: 12, border: "1px solid #334155", borderRadius: 8 }}>
          <div style={{ fontSize: 12, opacity: 0.75 }}>RLS ON</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{onCount}</div>
        </div>
        <div style={{ padding: 12, border: "1px solid #334155", borderRadius: 8 }}>
          <div style={{ fontSize: 12, opacity: 0.75 }}>RLS OFF</div>
          <div style={{ fontSize: 22, fontWeight: 700 }}>{offCount}</div>
        </div>
      </section>

      <section style={{ padding: 16, border: "1px solid #334155", borderRadius: 8, marginBottom: 20 }}>
        <h2 style={{ margin: "0 0 8px", fontSize: 16 }}>Keys &amp; Endpoints (Passcode Protected)</h2>
        {!unlocked ? (
          <form onSubmit={handleUnlock} style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            <input
              type="password"
              value={passcodeInput}
              onChange={(e) => setPasscodeInput(e.target.value)}
              placeholder="Enter dev passcode"
              style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #475569" }}
            />
            <button type="submit" style={{ padding: "6px 12px", borderRadius: 6, cursor: "pointer" }}>
              Reveal Keys
            </button>
            {authError && <span style={{ color: "#f87171", fontSize: 13 }}>{authError}</span>}
          </form>
        ) : (
          <div style={{ fontSize: 13, lineHeight: 1.6 }}>
            <div><strong>Project Ref:</strong> lvynkeuceiqxafgpgdvs</div>
            <div><strong>Supabase URL:</strong> https://lvynkeuceiqxafgpgdvs.supabase.co</div>
            <div><strong>Edge Endpoints:</strong> ecmd-carbon-bridge, ecmd-dev-gateway, geminiAssistant</div>

            <form
              onSubmit={handleChangePassword}
              style={{
                marginTop: 14,
                paddingTop: 14,
                borderTop: "1px solid #334155",
                display: "flex",
                flexWrap: "wrap",
                gap: 8,
                alignItems: "center",
              }}
            >
              <strong style={{ width: "100%", fontSize: 14 }}>Change Dev Passcode</strong>
              <input
                type="password"
                value={prevPassword}
                onChange={(e) => setPrevPassword(e.target.value)}
                placeholder="Previous password"
                style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #475569" }}
              />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password"
                style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #475569" }}
              />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #475569" }}
              />
              <button type="submit" style={{ padding: "6px 12px", borderRadius: 6, cursor: "pointer" }}>
                Update Passcode
              </button>
              {pwStatus && (
                <span style={{ color: pwStatus.ok ? "#4ade80" : "#f87171", fontSize: 13 }}>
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
              style={{ marginTop: 12, padding: "4px 10px", borderRadius: 6, cursor: "pointer" }}
            >
              Lock Keys
            </button>
          </div>
        )}
      </section>

      <section style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 14 }}>
        {(["all", "off", "on", "high", "ops"] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            style={{
              padding: "6px 12px",
              borderRadius: 6,
              cursor: "pointer",
              fontWeight: filter === tab ? 700 : 400,
            }}
          >
            {tab === "all" && "All Tables"}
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
          style={{ padding: "6px 10px", borderRadius: 6, border: "1px solid #475569", minWidth: 200 }}
        />
      </section>

      <section style={{ display: "grid", gap: 8, marginBottom: 24 }}>
        {rows.map((r) => (
          <div
            key={r.name}
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "space-between",
              alignItems: "center",
              gap: 12,
              padding: "10px 14px",
              border: "1px solid #334155",
              borderRadius: 8,
            }}
          >
            <div style={{ flex: "1 1 360px" }}>
              <strong>{r.name}</strong> <span style={{ opacity: 0.7 }}>({r.liveRows} rows)</span>
              <div style={{ fontSize: 13, opacity: 0.85, marginTop: 2 }}>{r.note}</div>
            </div>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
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

      <section style={{ padding: 14, border: "1px solid #334155", borderRadius: 8 }}>
        <h2 style={{ margin: "0 0 8px", fontSize: 15 }}>Staged SQL Preview (Copy When Ready to Apply)</h2>
        <pre style={{ margin: 0, maxHeight: 220, overflow: "auto", fontSize: 12 }}>{sqlPreview}</pre>
      </section>
    </main>
  );
}
`;

fs.writeFileSync(secPath, updatedCode, "utf8");
console.log("Updated src/pages/SecurityPage.tsx with all 57 tables + Change Dev Passcode");
