import React, { useEffect, useState } from "react";

interface OnDemandItem {
  label: string;
  url: string;
}

interface PinnedItem {
  ref: string;
  chars: number;
  content: string;
}

interface MicroVaultPayload {
  generatedAt: string;
  schemaTableCount?: number;
  schema: Record<string, string[]>;
  tables: Record<string, unknown>;
  onDemandFiles?: OnDemandItem[];
}

const BRAIN_BUNDLES: OnDemandItem[] = [
  { label: "[Brain] packages-catalog", url: "/domain-bundles/ECMD_BRAIN_packages-catalog.txt" },
  { label: "[Brain] navigation-layout", url: "/domain-bundles/ECMD_BRAIN_navigation-layout.txt" },
  { label: "[Brain] theme-materials", url: "/domain-bundles/ECMD_BRAIN_theme-materials.txt" },
  { label: "[Brain] calendar-booking", url: "/domain-bundles/ECMD_BRAIN_calendar-booking.txt" },
  { label: "[Brain] checkout-payments", url: "/domain-bundles/ECMD_BRAIN_checkout-payments.txt" },
  { label: "[Brain] auth-crm", url: "/domain-bundles/ECMD_BRAIN_auth-crm.txt" },
  { label: "[Brain] payroll-contractors", url: "/domain-bundles/ECMD_BRAIN_payroll-contractors.txt" },
  { label: "[Brain] ai-diagnostics", url: "/domain-bundles/ECMD_BRAIN_ai-diagnostics.txt" },
  { label: "[Brain] core-lib", url: "/domain-bundles/ECMD_BRAIN_core-lib.txt" },
];

export function EcmdSupabaseMicroBoxes() {
  const [vault, setVault] = useState<MicroVaultPayload | null>(null);
  const [elIndexJson, setElIndexJson] = useState<string>("{}");
  const [elStats, setElStats] = useState<{ els: number; states: number; files: number }>({ els: 0, states: 0, files: 0 });
  const [pinned, setPinned] = useState<PinnedItem[]>([]);
  const [pinInput, setPinInput] = useState<string>("");
  const [pinBusy, setPinBusy] = useState<boolean>(false);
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
          setElStats({ els: d.totalElements || 0, states: d.totalStates || 0, files: d.totalFilesIndexed || 0 });
          setElIndexJson(JSON.stringify(d));
        }
      })
      .catch(() => {});

    fetch("/ai-pinned-focus.json?t=" + t)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.items)) setPinned(d.items);
      })
      .catch(() => {});
  };

  useEffect(() => {
    refreshAll();
  }, []);

  const triggerPin = async (terms: string[]) => {
    setPinBusy(true);
    try {
      await fetch("/__ecmd_cms_api?action=pin_files", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ terms }),
      });
      refreshAll();
    } catch {}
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

  const tableEntries = Object.entries(vault?.tables || {});
  const allOnDemand = [...BRAIN_BUNDLES, ...(vault?.onDemandFiles || [])];
  const filteredOptions = feederFilter.trim()
    ? allOnDemand.filter((o) => o.label.toLowerCase().includes(feederFilter.trim().toLowerCase()))
    : allOnDemand;

  return (
    <section id="ecmd-ai-vault-root" style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {/* POSITION #1: Priority Pinned Files + On-Demand Wix/Brain/Element Feeder */}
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
            📌 PRIORITY PINNER (Element ID or Filename):
          </span>
          <input
            type="text"
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && pinInput.trim()) {
                void triggerPin(pinInput.trim().split(/[\s,]+/));
              }
            }}
            placeholder="e.g. packageEditsLightboxState, cartEngine, fileSummary..."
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
            onClick={() => void triggerPin(pinInput.trim().split(/[\s,]+/))}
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
          {pinned.length > 0 && (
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
                cursor: "pointer",
              }}
            >
              Clear ({pinned.length})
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
              maxWidth: 260,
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

        {pinned.length > 0 && (
          <pre
            id="ecmd-pinned-focus-box"
            style={{
              margin: 0,
              maxHeight: 54,
              overflow: "auto",
              padding: 4,
              borderRadius: 4,
              background: "#04080F",
              border: "1px solid #10B981",
              fontSize: 7.5,
              lineHeight: 1.15,
              color: "#6EE7B7",
              whiteSpace: "pre-wrap",
              wordBreak: "break-all",
            }}
          >
            {pinned.map((p) => `=== PINNED FILE: ${p.ref} (${p.chars} chars) ===\n${p.content}`).join("\n\n")}
          </pre>
        )}

        {feederText && (
          <pre
            id="ecmd-active-brain-source"
            style={{
              margin: 0,
              maxHeight: 54,
              overflow: "auto",
              padding: 4,
              borderRadius: 4,
              background: "#04080F",
              border: "1px solid #38BDF8",
              fontSize: 7.5,
              lineHeight: 1.15,
              color: "#7DD3FC",
              whiteSpace: "pre-wrap",
              wordBreak: "break-all",
            }}
          >
            {feederText}
          </pre>
        )}
      </div>

      {/* ALL MICRO-SCROLL BOXES (Site-Wide Element Index + 57-Table Schema + Live Supabase Tables) */}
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
            0ms AI MICRO-VAULT: {elStats.els} WIX/HUB ELEMENTS ({elStats.files} FILES) · {tableEntries.length} SUPABASE TABLES · {vault?.schemaTableCount ?? 57}-TABLE SCHEMA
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
          {/* Box 0: Site-Wide Wix + Hub Element-to-File Index */}
          <div style={{ background: "#04080F", border: "1px solid #0D9488", borderRadius: 4, padding: 3 }}>
            <div style={{ fontSize: 8, fontWeight: 700, color: "#5EEAD4" }}>
              wix+hub elements ({elStats.els})
            </div>
            <pre
              id="ecmd-element-index-json"
              style={{ margin: 0, height: 22, overflow: "auto", fontSize: 6.5, lineHeight: 1.1, color: "#475569", whiteSpace: "pre-wrap", wordBreak: "break-all" }}
            >
              {elIndexJson}
            </pre>
          </div>

          {/* Box 1: Compact 57-Table Schema */}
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

          {/* Boxes 2..N: Every Safe Supabase Table */}
          {tableEntries.map(([tName, rows]) => (
            <div key={tName} style={{ background: "#04080F", border: "1px solid #1E293B", borderRadius: 4, padding: 3 }}>
              <div style={{ fontSize: 8, fontWeight: 700, color: "#94A3B8", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={tName}>
                {tName}
              </div>
              <pre
                id={`ecmd-micro-table-${tName}`}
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
