import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";

// 1. Fix TS4111 in src/pages/Errors.tsx by giving UnifiedState an explicit interface (no Record<string, any> index signature!)
const errPath = path.join(hubRoot, "src", "pages", "Errors.tsx");
let errSrc = fs.readFileSync(errPath, "utf8").replace(/\r\n/g, "\n");

const typedInterface = `interface UnifiedTelemetryState {
  totalErrors: number;
  tscClean: boolean;
  tscOutput?: string;
  refCode?: string;
  errorsSummary?: string;
  criticalCanvasIssues?: unknown[];
  desktopIssues?: unknown[];
  tabletIssues?: unknown[];
  mobileIssues?: unknown[];
  runtimeErrors?: unknown[];
  counts: {
    compilerErrors: number;
    criticalCanvas: number;
    runtimeJs: number;
    deferredLayout: number;
    desktop?: number;
    tablet?: number;
    mobile?: number;
  };
  updatedAt?: string;
}

export function Errors() {
  const [unified, setUnified] = useState<UnifiedTelemetryState>({`;

errSrc = errSrc.replace(
  /export function Errors\(\) \{\s*\n\s*const \[unified, setUnified\] = useState<Record<string, any>>\(\{/,
  typedInterface
);

fs.writeFileSync(errPath, errSrc, "utf8");
console.log("1. Fixed TS4111 strict index-signature typing in src/pages/Errors.tsx");

// 2. Fix scripts/build-supabase-micro-vault.mjs so raw.tables (Array of 57 table objects)
//    compacts cleanly into { tableName: ["col1", "col2", ...] } (~6 KB instead of 440 KB!)
const vaultScriptPath = path.join(hubRoot, "scripts", "build-supabase-micro-vault.mjs");
let vaultScript = fs.readFileSync(vaultScriptPath, "utf8").replace(/\r\n/g, "\n");

const oldSchemaBlockRe = /const compactSchema = \{\};[\s\S]*?function slimRow\(row\)/;
const newSchemaBlock = `const compactSchema = {};
if (fs.existsSync(mirrorSchemaPath)) {
  try {
    const raw = JSON.parse(fs.readFileSync(mirrorSchemaPath, "utf8"));
    const tableList = Array.isArray(raw) ? raw : Array.isArray(raw?.tables) ? raw.tables : null;
    if (tableList) {
      for (const tbl of tableList) {
        const obj = typeof tbl === "string" ? JSON.parse(tbl) : tbl;
        const tName = obj?.table_name || obj?.table;
        if (!tName) continue;
        if (Array.isArray(obj.columns)) {
          compactSchema[tName] = obj.columns.map((c) => c.column_name || c.name || String(c));
        } else if (obj.column_name) {
          if (!compactSchema[tName]) compactSchema[tName] = [];
          compactSchema[tName].push(obj.column_name);
        }
      }
    } else if (raw && typeof raw === "object") {
      for (const [k, v] of Object.entries(raw)) {
        if (Array.isArray(v)) {
          compactSchema[k] = v.map((col) => (typeof col === "string" ? col : col.column_name || col.name || ""));
        }
      }
    }
  } catch {}
}

function slimRow(row)`;

if (oldSchemaBlockRe.test(vaultScript)) {
  vaultScript = vaultScript.replace(oldSchemaBlockRe, newSchemaBlock);
  fs.writeFileSync(vaultScriptPath, vaultScript, "utf8");
  console.log("2. Fixed 57-table compact schema parser in scripts/build-supabase-micro-vault.mjs");
}
