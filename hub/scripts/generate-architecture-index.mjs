import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");
const mirrorRoot = "C:\\ECMD\\.ai-mirror";
const wixRunnerDir = path.join(mirrorRoot, "runner");
const supaTablesDir = path.join(mirrorRoot, "supabase-mirror", "tables");
const outPath = path.join(hubRoot, "public", "architecture-index.json");

const DOMAIN_META = {
  "packages-catalog": {
    title: "Packages, Pricing, Vehicle Selector & What's Included",
    tablePatterns: [/package/i, /whats_included/i, /vehicle_categor/i],
  },
  "calendar-booking": {
    title: "Booking HQ, Calendar, Time Slots & Availability Brain",
    tablePatterns: [/availability/i, /calendar/i, /booking/i, /scheduled_jobs/i, /crm_jobs/i],
  },
  "checkout-payments": {
    title: "Cart, Checkout, Promo Codes, Discounts & Apple/Google Pay",
    tablePatterns: [/cart/i, /payment/i, /discount/i, /promo/i, /subscription/i],
  },
  "payroll-contractors": {
    title: "Contractors, Dispatch, Payouts/Payroll & Service Locations",
    tablePatterns: [/contractor/i, /payroll/i, /payout/i, /crm_locations/i],
  },
  "auth-crm": {
    title: "Member Auth, Security, Customer Profiles, Contacts & Vehicles",
    tablePatterns: [/member/i, /customer/i, /crm_contacts/i, /crm_vehicles/i, /login_security/i, /profile_buttons/i],
  },
  "theme-materials": {
    title: "Site Themes, Groups Inspector, Tokens & Brushed Metal Engine",
    tablePatterns: [/site_blueprints/i, /site_buttons/i],
  },
  "navigation-layout": {
    title: "Header, Side Menu, Dock, Modals & Stick-To Layout",
    tablePatterns: [/menu_buttons/i, /global_settings/i],
  },
  "ai-diagnostics": {
    title: "Workflow, 0ms Errors, Carbon Bridge, Scout & PEN Telemetry",
    tablePatterns: [/^ecmd_(ai|brain|bridge|cli|codebase|conversations|dev_jobs|diagnostic|external_ai|files_mirror|messages|pen_turns|plasmic_hydration|sql_logs|telemetry|advanced_suggestions)/i, /wix_ai_/i, /wix_code/i, /wix_legacy_vault/i, /wix_sync_errors/i],
  },
  "core-lib": {
    title: "App Router, Plasmic Init, Supabase Client & Shared Utilities",
    tablePatterns: [/temporary_data/i],
  },
};

function classifyFileDomain(relPath, content) {
  const p = relPath.toLowerCase();
  const c = content.slice(0, 4000).toLowerCase();

  if (/payroll|payout|contractor|dispatch/.test(p) || /ecmd_crm_contractors|ecmd_wix_contractors/.test(c)) {
    return "payroll-contractors";
  }
  if (/booking|calendar|timeslot|availability|schedule/.test(p) || /ecmd_crm_availability|ecmd_wix_calendar_time_slots/.test(c)) {
    return "calendar-booking";
  }
  if (/checkout|cart|payment|stripe|square|promo|discount|deviceglobal/.test(p) || /ecmd_crm_temp_cart|ecmd_wix_payment_methods/.test(c)) {
    return "checkout-payments";
  }
  if (/package|vehicle|whatsincluded|catalog|csv/.test(p) || /ecmd_service_packages|ecmd_whats_included/.test(c)) {
    return "packages-catalog";
  }
  if (/auth|login|signup|member|security|customer|profile/.test(p) && !/attributeprofile/.test(p)) {
    return "auth-crm";
  }
  if (/theme|dynamicgroup|attributeprofile|token|plasmiccolor|textshadow|spacingbox|brushed|metal/.test(p)) {
    return "theme-materials";
  }
  if (/sidemenu|dock|stickto|modalshell|hovertooltip|layout|header|footer/.test(p)) {
    return "navigation-layout";
  }
  if (/workflow|error|psonly|pserrors|powershell|supabasevisual|bootprompt|blueprintcapture|architectureindex/.test(p)) {
    return "ai-diagnostics";
  }
  return "core-lib";
}

function classifyTableDomain(tableName) {
  for (const [domKey, meta] of Object.entries(DOMAIN_META)) {
    if (meta.tablePatterns.some((rx) => rx.test(tableName))) return domKey;
  }
  return "core-lib";
}

function walkFiles(dir, exts, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === "node_modules" || ent.name === "dist" || ent.name.startsWith(".")) continue;
    const full = path.join(dir, ent.name);
    if (ent.isDirectory()) walkFiles(full, exts, out);
    else if (exts.some((ext) => ent.name.endsWith(ext))) out.push(full);
  }
  return out;
}

function extractExports(src) {
  const names = new Set();
  const rx = /export\s+(?:async\s+)?(?:function|const|class)\s+([A-Za-z0-9_]+)/g;
  let m;
  while ((m = rx.exec(src)) !== null) {
    if (m[1]) names.add(m[1]);
  }
  const defRx = /export\s+default\s+(?:function\s+)?([A-Za-z0-9_]+)/g;
  while ((m = defRx.exec(src)) !== null) {
    if (m[1] && m[1] !== "function") names.add(m[1]);
  }
  return Array.from(names).slice(0, 8);
}

function extractTables(src) {
  const tables = new Set();
  const rx = /\b(ecmd_[a-z0-9_]+)\b/g;
  let m;
  while ((m = rx.exec(src)) !== null) {
    if (m[1] && !m[1].startsWith("ecmd_group") && !m[1].startsWith("ecmd_site_active") && !m[1].startsWith("ecmd_metal_") && !m[1].startsWith("ecmd_attribute_")) {
      tables.add(m[1]);
    }
  }
  return Array.from(tables).slice(0, 8);
}

function extractDomIds(src) {
  const ids = new Set();
  const rx1 = /\bid=["']([A-Za-z0-9_-]{4,48})["']/g;
  const rx2 = /#([A-Za-z][A-Za-z0-9_-]{4,48})\b/g;
  let m;
  while ((m = rx1.exec(src)) !== null) {
    if (m[1] && !/^[0-9a-fA-F]{6}$/.test(m[1])) ids.add("#" + m[1]);
  }
  while ((m = rx2.exec(src)) !== null) {
    const v = m[1];
    if (v && !/^[0-9a-fA-F]{3,8}$/.test(v) && (v.includes("-") || /[A-Z]/.test(v))) {
      ids.add("#" + v);
    }
  }
  return Array.from(ids).slice(0, 6);
}

// 1. Parse App.tsx routes
const routes = [];
const appPath = path.join(srcDir, "App.tsx");
if (fs.existsSync(appPath)) {
  const appSrc = fs.readFileSync(appPath, "utf8");
  const routeRx = /path=["']([^"']+)["'][^>]*element=\{<([A-Za-z0-9_]+)/g;
  let rm;
  while ((rm = routeRx.exec(appSrc)) !== null) {
    routes.push({ route: rm[1], component: rm[2] });
  }
}

// 2. Parse registered Plasmic Code Components in src/plasmic-init.ts
const plasmicComponents = [];
const initPath = path.join(srcDir, "plasmic-init.ts");
if (fs.existsSync(initPath)) {
  const initSrc = fs.readFileSync(initPath, "utf8");
  const regRx = /register(?:Ecmd)?Component\(\s*([A-Za-z0-9_]+)\s*,\s*\{[\s\S]*?name:\s*["']([^"']+)["'][\s\S]*?(?:displayName:\s*["']([^"']+)["'])?[\s\S]*?(?:importPath:\s*["']([^"']+)["'])?/g;
  let pm;
  while ((pm = regRx.exec(initSrc)) !== null) {
    plasmicComponents.push({
      symbol: pm[1],
      name: pm[2],
      displayName: pm[3] || pm[2],
      importPath: pm[4] || "",
    });
  }
}

// 3. Scan all Hub src/ files and group by Domain Brain
const domains = {};
for (const [k, meta] of Object.entries(DOMAIN_META)) {
  domains[k] = {
    title: meta.title,
    hubFiles: [],
    wixLegacyFiles: [],
    supabaseTables: [],
  };
}

const srcFiles = walkFiles(srcDir, [".tsx", ".ts", ".css"]);
for (const full of srcFiles) {
  const rel = path.relative(hubRoot, full).replace(/\\/g, "/");
  const content = fs.readFileSync(full, "utf8");
  const lines = content.split(/\r?\n/).length;
  const dom = classifyFileDomain(rel, content);
  const entry = {
    path: rel,
    lines,
  };
  if (!rel.endsWith(".css")) {
    const exps = extractExports(content);
    const tbls = extractTables(content);
    const dids = extractDomIds(content);
    if (exps.length) entry.exports = exps;
    if (tbls.length) entry.tables = tbls;
    if (dids.length) entry.domIds = dids;
  }
  domains[dom].hubFiles.push(entry);
}

// 4. Scan mirrored Wix Legacy Velo / Runner files (so AI knows where legacy brains live too!)
if (fs.existsSync(wixRunnerDir)) {
  const runnerFiles = walkFiles(wixRunnerDir, [".js", ".jsw", ".ts", ".mjs", ".json"]).slice(0, 140);
  for (const full of runnerFiles) {
    const rel = ".ai-mirror/runner/" + path.relative(wixRunnerDir, full).replace(/\\/g, "/");
    let content = "";
    try { content = fs.readFileSync(full, "utf8").slice(0, 3000); } catch {}
    const dom = classifyFileDomain(rel, content);
    domains[dom].wixLegacyFiles.push(rel);
  }
}

// 5. Scan mirrored Supabase table snapshots/schemas and map to domains
const schemaOverviewJson = path.join(mirrorRoot, "supabase-mirror", "schema", "tables_and_columns.json");
const discoveredTables = new Set();
if (fs.existsSync(schemaOverviewJson)) {
  try {
    const parsed = JSON.parse(fs.readFileSync(schemaOverviewJson, "utf8"));
    const keys = Array.isArray(parsed)
      ? parsed.map((t) => t.table_name || t.name).filter(Boolean)
      : Object.keys(parsed || {});
    keys.forEach((t) => discoveredTables.add(t));
  } catch {}
}
if (fs.existsSync(supaTablesDir)) {
  for (const f of fs.readdirSync(supaTablesDir)) {
    if (f.endsWith(".json")) discoveredTables.add(f.replace(/\.json$/, ""));
  }
}
for (const tbl of Array.from(discoveredTables).sort()) {
  const dom = classifyTableDomain(tbl);
  domains[dom].supabaseTables.push(tbl);
}

// 6. Key scripts directory summary
const keyScripts = walkFiles(path.join(hubRoot, "scripts"), [".ps1", ".mjs", ".ts"])
  .filter((f) => !path.basename(f).startsWith("_"))
  .map((f) => path.relative(hubRoot, f).replace(/\\/g, "/"))
  .sort();

const indexPayload = {
  schemaVersion: "ecmd-arch-index-v1",
  generatedAt: new Date().toISOString(),
  scoutUsageHint:
    'Read #ecmd-architecture-index-json in 0ms on /workflow or /errors to locate exact files/tables by brain, then dump any needed file via: pwsh -File .\\scripts\\ps-scout.ps1 -Files "<path>" or -SupabaseTable "<table>"',
  summary: {
    totalHubFiles: srcFiles.length,
    registeredPlasmicComponents: plasmicComponents.length,
    mappedSupabaseTables: discoveredTables.size,
    keyScriptsCount: keyScripts.length,
  },
  routes,
  plasmicComponents,
  keyScripts,
  domains,
};

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(indexPayload, null, 2), "utf8");
console.log(
  `[arch-index] Generated public/architecture-index.json (${srcFiles.length} hub files, ${plasmicComponents.length} Plasmic components, ${discoveredTables.size} tables across ${Object.keys(domains).length} brains).`
);

// Auto-refresh 0ms Supabase Micro-Scroll Vault
import("./build-supabase-micro-vault.mjs").catch(() => {});
