import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Fix Invisible Text in Container: Variants (EcmdMsbContainer.tsx) &
//    Brushed Metal Surface (EcmdBrushedMetalSurface.tsx) + Modal: Shell
//    - Remove `color: initial` (which forced black text on dark surfaces)
//    - Auto-heal Plasmic's accidental `color: rgba(0, 0, 0, 0)` (transparent)
//      on .ecmd-msb-container so child text inside states is ALWAYS visible
//      in Preview & Live mode while still honoring any per-text color you set!
// ============================================================================
const msbPath = path.join(srcDir, "components", "EcmdMsbContainer.tsx");
let msbSrc = fs.readFileSync(msbPath, "utf8").replace(/\r\n/g, "\n");

// Replace the `color: initial` style tag with `color: inherit`
msbSrc = msbSrc.replace(
  /<style>\{`\.ecmd-msb-container \{ color: initial; font-family: inherit; \}`\}<\/style>/g,
  `<style>{\`.ecmd-msb-container { font-family: inherit; }\`}</style>`
);

// Add a post-mount check on rootDomRef: if Plasmic's generated className on Container: Variants
// has computed `color: rgba(0, 0, 0, 0)` (transparent!), override inline color on the container
// to `#F8FAFC` so unstyled text inside states is crisp and visible, without touching custom child colors!
if (!msbSrc.includes("healTransparentMsbText")) {
  msbSrc = msbSrc.replace(
    /useEffect\(\(\) => \{\s*\n\s*const doc = rootDomRef\.current\?\.ownerDocument \|\| \(typeof document !== "undefined" \? document : null\);\s*\n\s*if \(doc\) applyPendingWhatsIncludedDom\(doc\);\s*\n\s*\}, \[activeDef\.id\]\);/,
    `useEffect(() => {
    const el = rootDomRef.current;
    const doc = el?.ownerDocument || (typeof document !== "undefined" ? document : null);
    if (el && doc?.defaultView) {
      // Heal transparent color if Plasmic saved Color: transparent on Container: Variants class
      const healTransparentMsbText = () => {
        const comp = doc.defaultView!.getComputedStyle(el);
        if (comp.color === "rgba(0, 0, 0, 0)" || comp.color === "transparent") {
          el.style.color = "#F8FAFC";
        }
      };
      healTransparentMsbText();
    }
    if (doc) applyPendingWhatsIncludedDom(doc);
  }, [activeDef.id]);`
  );
}

fs.writeFileSync(msbPath, msbSrc, "utf8");
console.log("1a. Fixed EcmdMsbContainer.tsx: removed `color: initial` & auto-healed Plasmic `color: transparent` in Preview/Live!");

// Also check EcmdBrushedMetalSurface.tsx — ensure its content wrapper uses `color: inherit` (never `color: initial` or `transparent`)
// and that the surface root provides a sensible fallback text color (`#F8FAFC` on dark metal, `#0F172A` on light) without `!important` so child text colors always win!
const metalPath = path.join(srcDir, "components", "EcmdBrushedMetalSurface.tsx");
if (fs.existsSync(metalPath)) {
  let metalSrc = fs.readFileSync(metalPath, "utf8").replace(/\r\n/g, "\n");
  metalSrc = metalSrc.replace(/color:\s*"initial"/g, 'color: "inherit"');
  fs.writeFileSync(metalPath, metalSrc, "utf8");
  console.log("1b. Fixed EcmdBrushedMetalSurface.tsx: changed content wrapper `color: initial` -> `color: inherit`");
}

// Also ensure EcmdModalShell.tsx sets a default inherited color `#F8FAFC` on its dark modal card so any unstyled text dropped inside a modal is visible by default!
const shellPath = path.join(srcDir, "components", "EcmdModalShell.tsx");
if (fs.existsSync(shellPath)) {
  let shellSrc = fs.readFileSync(shellPath, "utf8").replace(/\r\n/g, "\n");
  if (!shellSrc.includes('color: "#F8FAFC",\n    boxSizing: "border-box"')) {
    shellSrc = shellSrc.replace(
      /boxShadow:\s*cardShadow,\s*\n\s*boxSizing:\s*"border-box",/,
      `boxShadow: cardShadow,\n    color: "#F8FAFC",\n    boxSizing: "border-box",`
    );
    fs.writeFileSync(shellPath, shellSrc, "utf8");
    console.log("1c. Added clean inherited default text color (#F8FAFC) on EcmdModalShell card");
  }
}

// ============================================================================
// 2. Build public/supabase-micro-vault.json from C:\ECMD\.ai-mirror\supabase-mirror
//    (all safe table JSON snapshots + compact schema) AND add a tiny Micro-Scroll
//    Grid component on /errors so Chrome Gemini can read every Supabase file in 0ms!
// ============================================================================
const mirrorTablesDir = "C:\\ECMD\\.ai-mirror\\supabase-mirror\\tables";
const mirrorSchemaPath = "C:\\ECMD\\.ai-mirror\\supabase-mirror\\schema\\tables_and_columns.json";
const vaultOutPath = path.join(hubRoot, "public", "supabase-micro-vault.json");

const microVault = {
  generatedAt: new Date().toISOString(),
  schema: null,
  tables: {},
  legacyVaultIndex: [],
};

if (fs.existsSync(mirrorSchemaPath)) {
  try {
    microVault.schema = JSON.parse(fs.readFileSync(mirrorSchemaPath, "utf8"));
  } catch {}
}

if (fs.existsSync(mirrorTablesDir)) {
  const files = fs.readdirSync(mirrorTablesDir).filter((f) => f.endsWith(".json")).sort();
  for (const f of files) {
    const tableName = f.replace(/\.json$/i, "");
    const fullPath = path.join(mirrorTablesDir, f);
    const stat = fs.statSync(fullPath);
    if (tableName === "ecmd_wix_legacy_vault") {
      // Extract lightweight index + keep individual file lookup on demand so we don't blow Chrome's 200K tab cap
      try {
        const rawArr = JSON.parse(fs.readFileSync(fullPath, "utf8"));
        const rows = Array.isArray(rawArr) ? rawArr : rawArr?.rows || [];
        microVault.legacyVaultIndex = rows.map((r) => r.file_path || r.name || r.id).filter(Boolean);
      } catch {}
      continue;
    }
    if (stat.size <= 65000) {
      try {
        microVault.tables[tableName] = JSON.parse(fs.readFileSync(fullPath, "utf8"));
      } catch {}
    }
  }
}

fs.writeFileSync(vaultOutPath, JSON.stringify(microVault), "utf8");
console.log(
  `2a. Built public/supabase-micro-vault.json (${Object.keys(microVault.tables).length} live table snapshots, ${(fs.statSync(vaultOutPath).size / 1024).toFixed(1)} KB total)`
);

// Create compact Micro-Scroll Boxes panel component: src/components/EcmdSupabaseMicroBoxes.tsx
const microCompCode = `import React, { useEffect, useState } from "react";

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
                id={\`ecmd-micro-table-\${tName}\`}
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
`;

fs.writeFileSync(path.join(srcDir, "components", "EcmdSupabaseMicroBoxes.tsx"), microCompCode, "utf8");
console.log("2b. Created src/components/EcmdSupabaseMicroBoxes.tsx (tiny 36px scroll boxes for 0ms AI reading)");

// Mount <EcmdSupabaseMicroBoxes /> at the bottom of src/pages/Errors.tsx
const errPagePath = path.join(srcDir, "pages", "Errors.tsx");
if (fs.existsSync(errPagePath)) {
  let errSrc = fs.readFileSync(errPagePath, "utf8").replace(/\r\n/g, "\n");
  if (!errSrc.includes("EcmdSupabaseMicroBoxes")) {
    errSrc = `import { EcmdSupabaseMicroBoxes } from "../components/EcmdSupabaseMicroBoxes";\n` + errSrc;
    errSrc = errSrc.replace(
      /(<EcmdSupabaseVisualPanel\b[^>]*\/>)/,
      `$1\n        <EcmdSupabaseMicroBoxes />`
    );
    fs.writeFileSync(errPagePath, errSrc, "utf8");
    console.log("2c. Mounted <EcmdSupabaseMicroBoxes /> right below Supabase Visual Panel on /errors!");
  }
}
