import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const mirrorTablesDir = "C:\\ECMD\\.ai-mirror\\supabase-mirror\\tables";
const mirrorSchemaPath = "C:\\ECMD\\.ai-mirror\\supabase-mirror\\schema\\tables_and_columns.json";
const mirrorRunnerDir = "C:\\ECMD\\.ai-mirror\\runner";
const vaultOutPath = path.join(hubRoot, "public", "supabase-micro-vault.json");
const legacyOutDir = path.join(hubRoot, "public", "wix-legacy-vault");

const SKIP_HEAVY_MIRROR_TABLES = new Set([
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
    const raw = JSON.parse(fs.readFileSync(mirrorSchemaPath, "utf8"));
    if (Array.isArray(raw)) {
      for (const r of raw) {
        const t = r.table_name || r.table;
        const c = r.column_name || r.column;
        if (t && c) {
          if (!compactSchema[t]) compactSchema[t] = [];
          compactSchema[t].push(c);
        }
      }
    } else if (raw && typeof raw === "object") {
      // Handle { tables: { tableName: { columns: [...] } } } or { tableName: [...] }
      const rootObj = raw.tables && typeof raw.tables === "object" && !Array.isArray(raw.tables) ? raw.tables : raw;
      for (const [k, v] of Object.entries(rootObj)) {
        if (Array.isArray(v)) {
          compactSchema[k] = v.map((col) =>
            typeof col === "string" ? col : col.column_name || col.name || JSON.stringify(col)
          );
        } else if (v && typeof v === "object" && Array.isArray(v.columns)) {
          compactSchema[k] = v.columns.map((col) =>
            typeof col === "string" ? col : col.column_name || col.name || JSON.stringify(col)
          );
        }
      }
    }
  } catch {}
}

function slimRow(row) {
  if (!row || typeof row !== "object" || Array.isArray(row)) return row;
  const out = {};
  for (const [k, v] of Object.entries(row)) {
    if (v === null || v === "" || v === undefined) continue;
    // Drop redundant raw_wix_data echo when structured columns already exist on the row
    if (k === "raw_wix_data" && Object.keys(row).length > 5) continue;
    // Trim huge timestamps/hashes if needed
    if (k === "imported_at" || k === "wix_owner") continue;
    out[k] = v;
  }
  return out;
}

const compactTables = {};
const allMirrorTableNames = [];

if (fs.existsSync(mirrorTablesDir)) {
  const files = fs.readdirSync(mirrorTablesDir).filter((f) => f.endsWith(".json")).sort();
  for (const f of files) {
    const tableName = f.replace(/\.json$/i, "");
    allMirrorTableNames.push(tableName);
    if (SKIP_HEAVY_MIRROR_TABLES.has(tableName)) continue;
    const fullPath = path.join(mirrorTablesDir, f);
    try {
      const parsed = JSON.parse(fs.readFileSync(fullPath, "utf8"));
      const arr = Array.isArray(parsed) ? parsed : parsed?.rows || parsed;
      const slim = Array.isArray(arr) ? arr.map(slimRow) : slimRow(arr);
      const sLen = JSON.stringify(slim).length;
      if (sLen <= 48000) {
        compactTables[tableName] = slim;
      } else if (Array.isArray(slim)) {
        // Keep compact summary if a table exceeds 48KB
        compactTables[tableName] = {
          _note: `Large table (${slim.length} rows) — load full table on demand via dropdown above`,
          sampleRows: slim.slice(0, 15),
        };
      }
    } catch {}
  }
}

// Export individual on-demand JSONs for heavy tables + legacy Wix .js files so 1 click loads ANY file into /errors!
fs.mkdirSync(legacyOutDir, { recursive: true });
const onDemandFiles = [];

// Copy heavy mirror tables into public/wix-legacy-vault/table__<name>.json for 1-click AI loading
if (fs.existsSync(mirrorTablesDir)) {
  for (const tName of SKIP_HEAVY_MIRROR_TABLES) {
    const srcP = path.join(mirrorTablesDir, tName + ".json");
    if (fs.existsSync(srcP) && tName !== "ecmd_wix_legacy_vault") {
      const destName = `table__${tName}.json`;
      fs.copyFileSync(srcP, path.join(legacyOutDir, destName));
      onDemandFiles.push({ label: `[DB Table] ${tName}`, url: `/wix-legacy-vault/${destName}` });
    }
  }
}

// Walk C:\ECMD\.ai-mirror\runner for all legacy Wix .js / .jsw files
function walkRunner(dir, relBase = "") {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === "node_modules" || ent.name === ".git") continue;
    const full = path.join(dir, ent.name);
    const rel = relBase ? `${relBase}/${ent.name}` : ent.name;
    if (ent.isDirectory()) {
      walkRunner(full, rel);
    } else if (/\.(js|jsw|mjs|json)$/i.test(ent.name) && ent.name !== "package-lock.json") {
      const safeFile = "wix__" + rel.replace(/[^a-zA-Z0-9._-]/g, "__") + ".txt";
      fs.copyFileSync(full, path.join(legacyOutDir, safeFile));
      onDemandFiles.push({ label: `[Wix] ${rel}`, url: `/wix-legacy-vault/${safeFile}` });
    }
  }
}
walkRunner(mirrorRunnerDir);

const payload = {
  generatedAt: new Date().toISOString(),
  schemaTableCount: Object.keys(compactSchema).length,
  schema: compactSchema,
  tables: compactTables,
  onDemandFiles,
};

const outStr = JSON.stringify(payload);
fs.writeFileSync(vaultOutPath, outStr, "utf8");
console.log(
  `[micro-vault] Wrote ${Object.keys(compactTables).length} live Supabase micro-boxes + ${Object.keys(compactSchema).length}-table schema (${(outStr.length / 1024).toFixed(1)} KB) + ${onDemandFiles.length} on-demand Wix/Heavy files!`
);
