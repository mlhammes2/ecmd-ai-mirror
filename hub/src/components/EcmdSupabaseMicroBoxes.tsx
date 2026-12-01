import React, { useEffect, useState } from "react";

interface MicroVaultPayload {
  generatedAt: string;
  schema: unknown;
  tables: Record<string, unknown>;
  legacyVaultIndex: string[];
}

export function EcmdSupabaseMicroBoxes() {
  const [vault, setVault] = useState<MicroVaultPayload | null>(null);
  const [enabled, setEnabled] = useState<boolean>(true);

  useEffect(() => {
    fetch("/supabase-micro-vault.json")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && typeof d === "object") setVault(d);
      })
      .catch(() => {});
  }, []);

  if (!vault) return null;
  const tableEntries = Object.entries(vault.tables || {});

  return (
    <section
      id="ecmd-supabase-micro-scroll-vault"
      style={{
        marginTop: 16,
        padding: "10px 12px",
        borderRadius: 10,
        background: "#070D17",
        border: "1px solid #1E293B",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div style={{ fontSize: 11, fontWeight: 800, color: "#14B8A6", letterSpacing: "0.05em" }}>
          0ms SUPABASE MICRO-SCROLL VAULT ({tableEntries.length} TABLES + SCHEMA)
        </div>
        <button
          type="button"
          onClick={() => setEnabled((v) => !v)}
          style={{
            background: "#0F172A",
            color: "#94A3B8",
            border: "1px solid #334155",
            borderRadius: 5,
            padding: "2px 8px",
            fontSize: 10.5,
            cursor: "pointer",
          }}
        >
          {enabled ? "Minimize AI Stream" : "Expand AI Stream"}
        </button>
      </div>

      {enabled && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(175px, 1fr))",
            gap: 6,
          }}
        >
          <div style={{ background: "#04080F", border: "1px solid #1E293B", borderRadius: 6, padding: 4 }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: "#5EEAD4", marginBottom: 2 }}>
              schema: tables_and_columns
            </div>
            <pre
              id="ecmd-micro-box-schema"
              style={{
                margin: 0,
                height: 36,
                overflow: "auto",
                fontSize: 7.5,
                lineHeight: 1.15,
                color: "#64748B",
                whiteSpace: "pre-wrap",
                wordBreak: "break-all",
              }}
            >
              {JSON.stringify(vault.schema)}
            </pre>
          </div>

          {tableEntries.map(([tName, rows]) => (
            <div
              key={tName}
              style={{ background: "#04080F", border: "1px solid #1E293B", borderRadius: 6, padding: 4 }}
            >
              <div
                style={{
                  fontSize: 9,
                  fontWeight: 700,
                  color: "#94A3B8",
                  marginBottom: 2,
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
                title={tName}
              >
                {tName}
              </div>
              <pre
                id={`ecmd-micro-table-${tName}`}
                style={{
                  margin: 0,
                  height: 36,
                  overflow: "auto",
                  fontSize: 7.5,
                  lineHeight: 1.15,
                  color: "#64748B",
                  whiteSpace: "pre-wrap",
                  wordBreak: "break-all",
                }}
              >
                {JSON.stringify(rows)}
              </pre>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
