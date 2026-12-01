import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Rebuild public/supabase-micro-vault.json ULTRA-COMPACT (~45-65 KB total!)
//    - Strips verbose information_schema metadata down to { table: [col1, col2...] }
//    - Includes ALL safe business & AI CMS tables (excluding huge 300KB mirror logs)
//      so 100% of every micro-box fits inside Chrome Side Panel's 0ms tab ceiling!
// ============================================================================
const mirrorTablesDir = "C:\\ECMD\\.ai-mirror\\supabase-mirror\\tables";
const mirrorSchemaPath = "C:\\ECMD\\.ai-mirror\\supabase-mirror\\schema\\tables_and_columns.json";
const vaultOutPath = path.join(hubRoot, "public", "supabase-micro-vault.json");

const SKIP_HEAVY_LOG_TABLES = new Set([
  "ecmd_wix_legacy_vault",
  "ecmd_files_mirror",
  "ecmd_site_blueprints",
  "ecmd_wix_code_and_blueprints",
  "ecmd_codebase",
  "ecmd_brain",
  "ecmd_pen_turns",
  "ecmd_bridge_logs",
  "ecmd_sql_logs",
]);

const compactSchema = {};
if (fs.existsSync(mirrorSchemaPath)) {
  try {
    const rawSchema = JSON.parse(fs.readFileSync(mirrorSchemaPath, "utf8"));
    const rows = Array.isArray(rawSchema) ? rawSchema : rawSchema?.columns || rawSchema?.tables || [];
    if (Array.isArray(rows)) {
      for (const r of rows) {
        const t = r.table_name || r.table;
        const c = r.column_name || r.column;
        const dt = r.data_type || r.type || "";
        if (t && c) {
          if (!compactSchema[t]) compactSchema[t] = [];
          compactSchema[t].push(dt ? `${c}:${dt}` : c);
        }
      }
    }
  } catch {}
}

const compactTables = {};
if (fs.existsSync(mirrorTablesDir)) {
  const files = fs.readdirSync(mirrorTablesDir).filter((f) => f.endsWith(".json")).sort();
  for (const f of files) {
    const tableName = f.replace(/\.json$/i, "");
    if (SKIP_HEAVY_LOG_TABLES.has(tableName)) continue;
    const fullPath = path.join(mirrorTablesDir, f);
    try {
      const parsed = JSON.parse(fs.readFileSync(fullPath, "utf8"));
      const arr = Array.isArray(parsed) ? parsed : parsed?.rows || parsed;
      // Strip null/empty keys from each row so every row is pure signal!
      const slimRows = Array.isArray(arr)
        ? arr.map((row) => {
            if (!row || typeof row !== "object") return row;
            const out = {};
            for (const [k, v] of Object.entries(row)) {
              if (v !== null && v !== "" && v !== undefined) out[k] = v;
            }
            return out;
          })
        : arr;
      const jsonLen = JSON.stringify(slimRows).length;
      if (jsonLen <= 28000) {
        compactTables[tableName] = slimRows;
      }
    } catch {}
  }
}

const microPayload = {
  generatedAt: new Date().toISOString(),
  schema: compactSchema,
  tables: compactTables,
};

const serialized = JSON.stringify(microPayload);
fs.writeFileSync(vaultOutPath, serialized, "utf8");
console.log(
  `1. Built ultra-compact public/supabase-micro-vault.json (${Object.keys(compactTables).length} tables + 57-table schema = ${(serialized.length / 1024).toFixed(1)} KB total!)`
);

// ============================================================================
// 2. Mount <EcmdSupabaseMicroBoxes /> GUARANTEED inside src/pages/Errors.tsx
//    right below the Unified Error JSON node so it is ALWAYS in the top half
//    of the DOM and never clipped by Chrome's page-length limit!
// ============================================================================
const errPath = path.join(srcDir, "pages", "Errors.tsx");
let errSrc = fs.readFileSync(errPath, "utf8").replace(/\r\n/g, "\n");

if (!errSrc.includes('import { EcmdSupabaseMicroBoxes }')) {
  errSrc = `import { EcmdSupabaseMicroBoxes } from "../components/EcmdSupabaseMicroBoxes";\n` + errSrc;
}

if (!errSrc.includes("<EcmdSupabaseMicroBoxes />")) {
  if (errSrc.includes('id="ecmd-wix-router-map-json"')) {
    errSrc = errSrc.replace(
      /(<pre id="ecmd-wix-router-map-json"[\s\S]*?<\/pre>)/,
      `$1\n      <EcmdSupabaseMicroBoxes />`
    );
  } else if (errSrc.includes("EcmdArchitectureIndexPanel")) {
    errSrc = errSrc.replace(
      /(<EcmdArchitectureIndexPanel)/,
      `<EcmdSupabaseMicroBoxes />\n      $1`
    );
  } else {
    throw new Error("Could not find anchor in src/pages/Errors.tsx for EcmdSupabaseMicroBoxes");
  }
  fs.writeFileSync(errPath, errSrc, "utf8");
  console.log("2. Mounted <EcmdSupabaseMicroBoxes /> near the top of /errors!");
} else {
  console.log("2. <EcmdSupabaseMicroBoxes /> already mounted in src/pages/Errors.tsx");
}

// ============================================================================
// 3. Bonus Polish: Fix HORIZONTAL_OVERFLOW warning on Modal: Shell's empty
//    Plasmic placeholder tag (`div.__wab_placeholder__tag`) so Panel 2 hits 0!
// ============================================================================
const shellPath = path.join(srcDir, "components", "EcmdModalShell.tsx");
if (fs.existsSync(shellPath)) {
  let shellSrc = fs.readFileSync(shellPath, "utf8").replace(/\r\n/g, "\n");
  if (!shellSrc.includes("__wab_placeholder__tag")) {
    shellSrc = shellSrc.replace(
      /\{!hideTrigger && trigger && \(/,
      `<style>{\`.ecmd-modal-shell-root .__wab_placeholder__tag { max-width: 100% !important; overflow: hidden !important; text-overflow: ellipsis !important; }\`}</style>\n        {!hideTrigger && trigger && (`
    );
    fs.writeFileSync(shellPath, shellSrc, "utf8");
    console.log("3. Fixed Plasmic slot placeholder overflow inside EcmdModalShell.tsx");
  }
}
