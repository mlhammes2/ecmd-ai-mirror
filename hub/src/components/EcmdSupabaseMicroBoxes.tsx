import React, { useEffect, useMemo, useState } from "react";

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
          (o) => o.refKey === ref || o.label.toLowerCase().includes(ref.replace("wix/", "").replace("hub:src/", "").toLowerCase())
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
      `Pinned ${loaded.length} source file(s) to top${shiftedTablesCount > 0 ? ` + shifted ${shiftedTablesCount} table box(es) to #1` : ""}!`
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
                void triggerPin(pinInput.trim() ? pinInput.trim().split(/[\s,]+/) : []);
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
            {pinned.map((p) => `=== PINNED SOURCE: ${p.ref} (${p.chars} chars) ===\n${p.content}`).join("\n\n")}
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
                  id={`ecmd-micro-table-${tName}`}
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
