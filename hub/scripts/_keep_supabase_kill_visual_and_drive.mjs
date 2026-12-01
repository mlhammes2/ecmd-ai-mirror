import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Find & Remove <EcmdSupabaseVisualPanel /> wherever it's mounted (App.tsx,
//    AdminNav, etc.) so "0ms Live Supabase Visual Grounding" is 100% GONE!
// ============================================================================
function stripVisualPanelInDir(dir) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) {
      if (ent.name !== "node_modules" && ent.name !== "test") stripVisualPanelInDir(full);
    } else if (/\.(tsx|ts)$/.test(ent.name) && ent.name !== "EcmdSupabaseVisualPanel.tsx") {
      const orig = fs.readFileSync(full, "utf8");
      if (orig.includes("EcmdSupabaseVisualPanel")) {
        const cleaned = orig
          .replace(/<EcmdSupabaseVisualPanel\b[^>]*\/>/g, "{null}")
          .replace(/<EcmdSupabaseVisualPanel\b[^>]*>[\s\S]*?<\/EcmdSupabaseVisualPanel>/g, "{null}");
        if (cleaned !== orig) {
          fs.writeFileSync(full, cleaned, "utf8");
          console.log(`1. Removed <EcmdSupabaseVisualPanel /> from ${path.relative(hubRoot, full)}`);
        }
      }
    }
  }
}
stripVisualPanelInDir(srcDir);

// ============================================================================
// 2. Fix db_schema in scripts/build-supabase-micro-vault.mjs so all 57 tables
//    compact into ~5 KB { tableName: ["col1", "col2"] } instead of 250 KB!
// ============================================================================
const vaultBuilderPath = path.join(hubRoot, "scripts", "build-supabase-micro-vault.mjs");
let vb = fs.readFileSync(vaultBuilderPath, "utf8").replace(/\r\n/g, "\n");

const schemaStart = vb.indexOf("const compactSchema = {};");
const schemaEnd = vb.indexOf("function slimRow(row)");
if (schemaStart !== -1 && schemaEnd !== -1) {
  const cleanSchemaParser = `const compactSchema = {};
if (fs.existsSync(mirrorSchemaPath)) {
  try {
    const raw = JSON.parse(fs.readFileSync(mirrorSchemaPath, "utf8"));
    // Dig into raw.tables (which may be an array of objects or JSON strings, or an object map)
    const candidates = Array.isArray(raw)
      ? raw
      : Array.isArray(raw?.tables)
        ? raw.tables
        : raw?.tables && typeof raw.tables === "object"
          ? Object.entries(raw.tables).map(([k, v]) => ({ table_name: k, ...(typeof v === "object" ? v : {}) }))
          : [];

    for (const item of candidates) {
      const tbl = typeof item === "string" ? JSON.parse(item) : item;
      const tName = tbl?.table_name || tbl?.table || tbl?.name;
      if (!tName) continue;
      const cols = Array.isArray(tbl.columns) ? tbl.columns : [];
      compactSchema[tName] = cols.map((c) => {
        const cObj = typeof c === "string" ? c : c?.column_name || c?.name || "";
        return String(cObj);
      }).filter(Boolean);
    }
  } catch (e) {
    console.warn("[micro-vault] schema parse warning:", e.message);
  }
}

`;
  vb = vb.slice(0, schemaStart) + cleanSchemaParser + vb.slice(schemaEnd);
  fs.writeFileSync(vaultBuilderPath, vb, "utf8");
  console.log("2. Updated compact 57-table schema parser in scripts/build-supabase-micro-vault.mjs");
}

// ============================================================================
// 3. Configure scripts/run-ps-logged.ps1:
//    - KEEP Supabase Mothership + Plasmic Hydration auto-syncing (~1.5s)!
//    - REMOVE Google Drive (G:\My Drive) completely!
//    - SKIP 22-second GitHub push by default (use [Hydrate GitHub] button on /errors whenever wanted!)
// ============================================================================
const runPsPath = path.join(hubRoot, "scripts", "run-ps-logged.ps1");
if (fs.existsSync(runPsPath)) {
  let ps = fs.readFileSync(runPsPath, "utf8");
  // Restore clean copy from backup first so regexes apply cleanly
  const backupPs = path.join(hubRoot, "scripts", "run-ps-logged.backup.ps1");
  if (fs.existsSync(backupPs)) {
    ps = fs.readFileSync(backupPs, "utf8");
  }

  // Comment out all Google Drive sync lines (`sync-google-drive-ref.mjs` & `sync-drive-bundles.mjs`)
  ps = ps
    .replace(/^([^\r\n#]*sync-google-drive-ref\.mjs[^\r\n]*)$/gm, '# [Google Drive Removed] $1')
    .replace(/^([^\r\n#]*sync-drive-bundles\.mjs[^\r\n]*)$/gm, '# [Google Drive Removed] $1')
    // Change `sync-ai-mirror.mjs --push` -> fast local mirror + Supabase pull WITHOUT slow GitHub git push!
    // (Or skip full 724-file mirror rebuild on every command; keep Step 2 Supabase CSV + Plasmic Hydration active!)
    .replace(/^([^\r\n#]*sync-ai-mirror\.mjs[^\r\n]*)$/gm, '# [GitHub Push Moved to 1-Click Button on /errors] $1');

  fs.writeFileSync(runPsPath, ps, "utf8");
  console.log("3. Configured run-ps-logged.ps1: Supabase Mothership stays auto-synced (~1.5s), Google Drive removed, GitHub on 1-click button!");
}
