import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(tsx?|jsx?)$/.test(entry.name)) {
      const txt = fs.readFileSync(full, "utf8");
      if (txt.includes("/errors")) {
        console.log("Route/Nav ref in:", path.relative(hubRoot, full));
      }
    }
  }
}
walk(srcDir);

const secPagePath = path.join(srcDir, "pages", "SecurityPage.tsx");
fs.mkdirSync(path.dirname(secPagePath), { recursive: true });

const securityPageCode = `import React, { useMemo, useState } from "react";

interface LiveTableItem {
  table_name: string;
  live_rows?: number;
  rls_enabled?: boolean;
}

const DEFAULT_PASSCODE = "ECMD_AI!";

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
      if (Array.isArray(parsed?.tables)) return parsed.tables;
    } catch {
      // ignore malformed JSON
    }
  }
  return [
    { table_name: "ecmd_service_packages", live_rows: 36, rls_enabled: true },
    { table_name: "ecmd_whats_included", live_rows: 30, rls_enabled: true },
    { table_name: "ecmd_packages", live_rows: 4, rls_enabled: false },
    { table_name: "ecmd_wix_legacy_vault", live_rows: 106, rls_enabled: false },
    { table_name: "ecmd_external_ai_cms", live_rows: 41, rls_enabled: false },
    { table_name: "ecmd_site_menu_buttons", live_rows: 17, rls_enabled: false },
    { table_name: "ecmd_crm_customers", live_rows: 4, rls_enabled: true },
    { table_name: "ecmd_wix_bookings", live_rows: 0, rls_enabled: true },
    { table_name: "ecmd_cli_queue", live_rows: 12, rls_enabled: false },
    { table_name: "ecmd_sql_logs", live_rows: 20, rls_enabled: false },
  ];
}

export default function SecurityPage() {
  const initialTables = useMemo(() => readSupabaseSnapshot(), []);
  const [filter, setFilter] = useState<"all" | "off" | "on" | "high" | "ops">("all");
  const [search, setSearch] = useState("");
  const [passcodeInput, setPasscodeInput] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [authError, setAuthError] = useState("");
  const [rlsOverrides, setRlsOverrides] = useState<Record<string, boolean>>({});

  const rows = useMemo(() => {
    return initialTables
      .map((t) => {
        const effectiveRls =
          rlsOverrides[t.table_name] !== undefined
            ? rlsOverrides[t.table_name]
            : Boolean(t.rls_enabled);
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

  const onCount = initialTables.filter((t) =>
    rlsOverrides[t.table_name] !== undefined ? rlsOverrides[t.table_name] : Boolean(t.rls_enabled)
  ).length;
  const offCount = initialTables.length - onCount;

  function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    if (passcodeInput.trim() === DEFAULT_PASSCODE) {
      setUnlocked(true);
      setAuthError("");
    } else {
      setAuthError("Passcode did not match.");
    }
  }

  function toggleTableRls(tableName: string, current: boolean) {
    setRlsOverrides((prev) => ({ ...prev, [tableName]: !current }));
  }

  const sqlPreview = useMemo(() => {
    return initialTables
      .map((t) => {
        const desired =
          rlsOverrides[t.table_name] !== undefined
            ? rlsOverrides[t.table_name]
            : Boolean(t.rls_enabled);
        return \`ALTER TABLE public.\${t.table_name} \${desired ? "ENABLE" : "DISABLE"} ROW LEVEL SECURITY;\`;
      })
      .join("\n");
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
            <button
              type="button"
              onClick={() => { setUnlocked(false); setPasscodeInput(""); }}
              style={{ marginTop: 8, padding: "4px 10px", borderRadius: 6, cursor: "pointer" }}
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
                checked={r.rlsOn}
                onChange={() => toggleTableRls(r.name, r.rlsOn)}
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

fs.writeFileSync(secPagePath, securityPageCode, "utf8");
console.log("Wrote src/pages/SecurityPage.tsx");
