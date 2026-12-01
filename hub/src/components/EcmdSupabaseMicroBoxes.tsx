import React, { useEffect, useState } from "react";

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
                id={`ecmd-micro-table-${tName}`}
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
