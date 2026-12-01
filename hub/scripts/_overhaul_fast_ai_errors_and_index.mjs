import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Create Site-Wide Wix + Hub Element-to-File Scanner:
//    scripts/scan-wix-elements.mjs -> public/wix-element-index.json
//    Indexes EVERY #elementId and MSB state across all Wix .js/.jsw & Hub .tsx/.ts files!
// ============================================================================
const scannerCode = `import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\\\ECMD\\\\emerald-coast-detailing-hub";
const hubSrcDir = path.join(hubRoot, "src");
const wixRunnerDir = "C:\\\\ECMD\\\\.ai-mirror\\\\runner\\\\src";
const outPath = path.join(hubRoot, "public", "wix-element-index.json");

// Short file table -> integer index so 1,000+ element mappings compress into ~18 KB!
const files = [];
const fileToIdx = new Map();
function regFile(tag) {
  if (!fileToIdx.has(tag)) {
    fileToIdx.set(tag, files.length);
    files.push(tag);
  }
  return fileToIdx.get(tag);
}

const elementMap = new Map(); // elementId -> Set<fileIdx>
const stateMap = new Map();   // stateName -> Set<fileIdx>

function addHit(map, key, fIdx) {
  if (!key || key.length < 2 || key.length > 64) return;
  if (/^[0-9a-fA-F]{3,8}$/.test(key)) return; // skip hex colors like #0F172A!
  if (!/^[a-zA-Z_][a-zA-Z0-9_-]*$/.test(key)) return;
  let set = map.get(key);
  if (!set) {
    set = new Set();
    map.set(key, set);
  }
  set.add(fIdx);
}

function scanSourceText(txt, tag) {
  const fIdx = regFile(tag);
  const patterns = [
    /\\$w\\(\\s*["'\`]#([a-zA-Z0-9_-]+)["'\`]\\s*\\)/g,
    /getElementById\\(\\s*["'\`]([a-zA-Z0-9_-]+)["'\`]\\s*\\)/g,
    /\\[id=["']([a-zA-Z0-9_-]+)["']\\]/g,
    /querySelector(?:All)?(?:<[^>]+>)?\\([^)]*?#([a-zA-Z][a-zA-Z0-9_-]{2,})/g,
    /closest(?:<[^>]+>)?\\([^)]*?#([a-zA-Z][a-zA-Z0-9_-]{2,})/g,
    /(?:boxId|triggerId|overlayId|modalId|msbId)\\s*:\\s*["']([a-zA-Z0-9_-]+)["']/g,
  ];
  for (const re of patterns) {
    let m;
    while ((m = re.exec(txt)) !== null) {
      addHit(elementMap, m[1], fIdx);
    }
  }

  const statePatterns = [
    /changeState\\(\\s*["'\`]([a-zA-Z0-9_-]+)["'\`]\\s*\\)/g,
    /dispatchMsbState\\([^,]+,\\s*["'\`]([a-zA-Z0-9_-]+)["'\`]/g,
    /\\b([a-zA-Z0-9]+(?:ProfileState|LightboxState|PopupState|PromptsState|MessageState|IncludeState|JobState))\\b/g,
  ];
  for (const sre of statePatterns) {
    let sm;
    while ((sm = sre.exec(txt)) !== null) {
      addHit(stateMap, sm[1], fIdx);
    }
  }
}

function walkDir(dir, prefix, exts) {
  if (!fs.existsSync(dir)) return;
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === "node_modules" || ent.name === ".git" || ent.name === "test") continue;
    const full = path.join(dir, ent.name);
    const rel = prefix ? \`\${prefix}/\${ent.name}\` : ent.name;
    if (ent.isDirectory()) {
      walkDir(full, rel, exts);
    } else if (exts.some((ext) => ent.name.toLowerCase().endsWith(ext))) {
      try {
        scanSourceText(fs.readFileSync(full, "utf8"), rel);
      } catch {}
    }
  }
}

walkDir(wixRunnerDir, "wix", [".js", ".jsw"]);
walkDir(hubSrcDir, "hub:src", [".ts", ".tsx"]);

const elementsObj = {};
for (const [el, set] of Array.from(elementMap.entries()).sort((a, b) => a[0].localeCompare(b[0]))) {
  elementsObj[el] = Array.from(set).map((i) => files[i]);
}

const statesObj = {};
for (const [st, set] of Array.from(stateMap.entries()).sort((a, b) => a[0].localeCompare(b[0]))) {
  statesObj[st] = Array.from(set).map((i) => files[i]);
}

const outPayload = {
  generatedAt: new Date().toISOString(),
  totalElements: Object.keys(elementsObj).length,
  totalStates: Object.keys(statesObj).length,
  totalFilesIndexed: files.length,
  pinCommandHint: "node scripts/ai-pin.mjs <elementId_or_fileName_1> <elementId_or_fileName_2>",
  states: statesObj,
  elements: elementsObj,
};

fs.writeFileSync(outPath, JSON.stringify(outPayload), "utf8");
console.log(
  \`[element-index] Indexed \${outPayload.totalElements} #elementIds & \${outPayload.totalStates} MSB states across \${files.length} Wix+Hub files (\${(fs.statSync(outPath).size / 1024).toFixed(1)} KB)\`
);
`;

fs.writeFileSync(path.join(hubRoot, "scripts", "scan-wix-elements.mjs"), scannerCode, "utf8");
console.log("1a. Created scripts/scan-wix-elements.mjs");

// ============================================================================
// 2. Create 0.1-second File/Element Priority Arranger: scripts/ai-pin.mjs
//    Lets PowerShell rearrange & pin ANY Wix .js, Hub .tsx, Supabase table,
//    or all files matching an #elementId straight to Position #1 on /errors!
// ============================================================================
const aiPinCode = `import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\\\ECMD\\\\emerald-coast-detailing-hub";
const wixRoot = "C:\\\\ECMD\\\\.ai-mirror\\\\runner\\\\src";
const tablesDir = "C:\\\\ECMD\\\\.ai-mirror\\\\supabase-mirror\\\\tables";
const indexFile = path.join(hubRoot, "public", "wix-element-index.json");
const outPinFile = path.join(hubRoot, "public", "ai-pinned-focus.json");

const args = process.argv.slice(2).filter((a) => a && a !== "--");
if (args.length === 0 || args[0] === "--clear") {
  fs.writeFileSync(outPinFile, JSON.stringify({ updatedAt: new Date().toISOString(), items: [] }), "utf8");
  console.log("[ai-pin] Cleared pinned focus box on /errors.");
  process.exit(0);
}

const elIndex = fs.existsSync(indexFile) ? JSON.parse(fs.readFileSync(indexFile, "utf8")) : { elements: {}, states: {} };
const resolvedPaths = new Set();

function findMatchingFilesInDir(baseDir, tagPrefix, query) {
  if (!fs.existsSync(baseDir)) return;
  const q = query.toLowerCase();
  const walk = (d, rel = "") => {
    for (const ent of fs.readdirSync(d, { withFileTypes: true })) {
      if (ent.name === "node_modules" || ent.name === ".git") continue;
      const full = path.join(d, ent.name);
      const r = rel ? \`\${rel}/\${ent.name}\` : ent.name;
      if (ent.isDirectory()) walk(full, r);
      else if (r.toLowerCase().includes(q)) resolvedPaths.add(\`\${tagPrefix}:\${r}\`);
    }
  };
  walk(baseDir);
}

for (const rawArg of args) {
  const clean = rawArg.replace(/^#/, "").trim();
  // 1. Check exact element ID or state name in index!
  const elHits = elIndex.elements?.[clean] || elIndex.states?.[clean];
  if (Array.isArray(elHits)) {
    elHits.forEach((h) => resolvedPaths.add(h));
  }
  // 2. Also match by filename / table name substring
  findMatchingFilesInDir(path.join(hubRoot, "src"), "hub:src", clean);
  findMatchingFilesInDir(wixRoot, "wix", clean);
  if (fs.existsSync(tablesDir)) {
    for (const f of fs.readdirSync(tablesDir)) {
      if (f.toLowerCase().includes(clean.toLowerCase())) {
        resolvedPaths.add(\`db:\${f}\`);
      }
    }
  }
}

const pinnedItems = [];
for (const ref of resolvedPaths) {
  let fullPath = "";
  if (ref.startsWith("hub:src/")) fullPath = path.join(hubRoot, "src", ref.slice("hub:src/".length));
  else if (ref.startsWith("wix/")) fullPath = path.join(wixRoot, ref.slice("wix/".length));
  else if (ref.startsWith("wix:")) fullPath = path.join(wixRoot, ref.slice("wix:".length));
  else if (ref.startsWith("hub:src:")) fullPath = path.join(hubRoot, "src", ref.slice("hub:src:".length));
  else if (ref.startsWith("db:")) fullPath = path.join(tablesDir, ref.slice("db:".length));

  if (fullPath && fs.existsSync(fullPath)) {
    const content = fs.readFileSync(fullPath, "utf8");
    pinnedItems.push({
      ref,
      chars: content.length,
      content: content.slice(0, 120000),
    });
  }
}

fs.writeFileSync(
  outPinFile,
  JSON.stringify({ updatedAt: new Date().toISOString(), query: args, items: pinnedItems }, null, 2),
  "utf8"
);
console.log(\`[ai-pin] Pinned \${pinnedItems.length} file(s) to Position #1 on /errors for query: \${args.join(", ")}\`);
`;

fs.writeFileSync(path.join(hubRoot, "scripts", "ai-pin.mjs"), aiPinCode, "utf8");
if (!fs.existsSync(path.join(hubRoot, "public", "ai-pinned-focus.json"))) {
  fs.writeFileSync(path.join(hubRoot, "public", "ai-pinned-focus.json"), JSON.stringify({ updatedAt: new Date().toISOString(), items: [] }), "utf8");
}
console.log("2. Created scripts/ai-pin.mjs (0.1s file/element priority arranger for /errors)");

// ============================================================================
// 3. Speed Up scripts/run-ps-logged.ps1 (~1.5s Local C:\ Only by Default!)
//    - Removes Google Drive sync completely
//    - Disables automatic 45-second 4-Way GitHub/Supabase sync unless -SyncCloud is passed!
//    - Refreshes local element index & micro-vault locally in ~0.3s
// ============================================================================
const runPsPath = path.join(hubRoot, "scripts", "run-ps-logged.ps1");
if (fs.existsSync(runPsPath)) {
  // Save a C:\ backup first just in case
  fs.copyFileSync(runPsPath, path.join(hubRoot, "scripts", "run-ps-logged.backup.ps1"));
  let psSrc = fs.readFileSync(runPsPath, "utf8");

  // Add [switch]$SyncCloud = $false parameter if not present
  if (!psSrc.includes("$SyncCloud")) {
    psSrc = psSrc.replace(
      /param\s*\(/i,
      "param(\n  [switch]$SyncCloud = $false,"
    );
  }

  // Comment out any automatic Google Drive sync invocations inside run-ps-logged.ps1
  psSrc = psSrc
    .replace(/^(\s*.*sync-drive-bundles\.mjs.*)$/gm, "# [DISABLED FOR SPEED - C:\\ ONLY] $1")
    .replace(/^(\s*.*sync-google-drive-ref\.mjs.*)$/gm, "# [DISABLED FOR SPEED - C:\\ ONLY] $1");

  // Wrap any automatic 4-Way / sync-ai-mirror block inside `if ($SyncCloud) { ... }` if it's currently unconditional
  if (psSrc.includes("sync-ai-mirror.mjs") && !psSrc.includes("if ($SyncCloud)")) {
    psSrc = psSrc.replace(
      /(\[4-Way Sync\] Step 1\/4[\s\S]*?COMPLETE: Localhost \+ Supabase \+ GitHub[\s\S]*?\r?\n)/,
      `# Automatic 4-Way Cloud Sync disabled by default for instant C:\\ local speed; use [Sync Supabase] button on /errors or pass -SyncCloud!\nif ($SyncCloud) {\n$1\n}\n`
    );
    // Also guard any direct `node ...sync-ai-mirror.mjs` calls outside that block
    psSrc = psSrc.replace(
      /^(\s*(?:&\s*)?node\s+[^\r\n]*sync-ai-mirror\.mjs[^\r\n]*)$/gm,
      `if ($SyncCloud) { $1 }`
    );
  }

  fs.writeFileSync(runPsPath, psSrc, "utf8");
  console.log("3a. Accelerated scripts/run-ps-logged.ps1: removed Google Drive & auto 45s cloud wait (C:\\ hard copies stay instant!)");
}

// ============================================================================
// 4. Add 1-Click Cloud Sync API to scripts/cms-dev-api.mjs + standalone CLI
//    - Button 1: Replicate CSVs + Hydration + Turn to Supabase (~3s, NO Drive, NO GitHub)
//    - Button 2: Hydrate GitHub Mirror on demand (NO Drive)
// ============================================================================
const syncNowScript = `import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\\\ECMD\\\\emerald-coast-detailing-hub";
const mode = (process.argv[2] || "supabase").toLowerCase();

const run = (cmd) => {
  console.log("> " + cmd);
  return execSync(cmd, { cwd: hubRoot, encoding: "utf8", stdio: "pipe" });
};

const outLog = [];
try {
  outLog.push(run("node scripts/scan-wix-elements.mjs"));
  outLog.push(run("node scripts/generate-architecture-index.mjs"));
  outLog.push(run("node scripts/build-supabase-micro-vault.mjs"));

  if (mode === "supabase" || mode === "all") {
    if (fs.existsSync(path.join(hubRoot, "scripts", "sync-csvs-to-supabase.mjs"))) {
      outLog.push(run("node scripts/sync-csvs-to-supabase.mjs"));
    }
    if (fs.existsSync(path.join(hubRoot, "scripts", "sync-plasmic-hydration.mjs"))) {
      outLog.push(run("node scripts/sync-plasmic-hydration.mjs"));
    }
    // Pull fresh Supabase snapshots to C:\\ECMD\\.ai-mirror without pushing GitHub unless requested
    if (mode === "supabase" && fs.existsSync("C:\\\\ECMD\\\\scripts\\\\sync-ai-mirror.mjs")) {
      outLog.push(run("node C:\\\\ECMD\\\\scripts\\\\sync-ai-mirror.mjs"));
    }
    outLog.push(run("node scripts/build-supabase-micro-vault.mjs"));
  }

  if (mode === "github" || mode === "all") {
    if (fs.existsSync("C:\\\\ECMD\\\\scripts\\\\sync-ai-mirror.mjs")) {
      outLog.push(run("node C:\\\\ECMD\\\\scripts\\\\sync-ai-mirror.mjs --push"));
    }
  }

  console.log(\`[sync-cloud-now] Completed '\${mode}' sync cleanly!\`);
} catch (err) {
  console.error("[sync-cloud-now] Error:", err.message || err);
  process.exit(1);
}
`;
fs.writeFileSync(path.join(hubRoot, "scripts", "sync-cloud-now.mjs"), syncNowScript, "utf8");
console.log("4a. Created scripts/sync-cloud-now.mjs (on-demand Supabase / GitHub replicator, zero Google Drive)");

// Wire `/__ecmd_cms_api?action=sync_supabase` & `action=sync_github` + `action=pin_files` into scripts/cms-dev-api.mjs!
const cmsApiPath = path.join(hubRoot, "scripts", "cms-dev-api.mjs");
if (fs.existsSync(cmsApiPath)) {
  let apiSrc = fs.readFileSync(cmsApiPath, "utf8").replace(/\r\n/g, "\n");
  if (!apiSrc.includes("action === \"sync_cloud\"")) {
    const injectAnchor = `const url = new URL(req.url || "/", "http://localhost");`;
    const cloudHandler = `const url = new URL(req.url || "/", "http://localhost");
        const action = url.searchParams.get("action");
        if (req.method === "POST" && (action === "sync_cloud" || action === "pin_files")) {
          let rawBody = "";
          req.on("data", (chunk) => { rawBody += chunk; });
          req.on("end", () => {
            try {
              const parsed = rawBody ? JSON.parse(rawBody) : {};
              const { execFile } = require ? { execFile: null } : {};
              import("node:child_process").then(({ execFile: ef }) => {
                if (action === "pin_files") {
                  const terms = Array.isArray(parsed.terms) ? parsed.terms : [];
                  ef("node", ["scripts/ai-pin.mjs", ...(terms.length ? terms : ["--clear"])], { cwd: process.cwd() }, (err, stdout, stderr) => {
                    res.setHeader("Content-Type", "application/json");
                    res.end(JSON.stringify({ ok: !err, output: (stdout || "") + (stderr || "") }));
                  });
                } else {
                  const target = parsed.target === "github" ? "github" : parsed.target === "all" ? "all" : "supabase";
                  ef("node", ["scripts/sync-cloud-now.mjs", target], { cwd: process.cwd() }, (err, stdout, stderr) => {
                    res.setHeader("Content-Type", "application/json");
                    res.end(JSON.stringify({ ok: !err, target, output: (stdout || "") + (stderr || "") }));
                  });
                }
              });
            } catch (e) {
              res.statusCode = 500;
              res.end(JSON.stringify({ ok: false, error: String(e) }));
            }
          });
          return;
        }`;
    if (apiSrc.includes(injectAnchor)) {
      apiSrc = apiSrc.replace(injectAnchor, cloudHandler);
      // Also disable automatic slow GitHub push on CSV save unless explicitly requested
      apiSrc = apiSrc.replace(/sync-ai-mirror\.mjs",\s*\["--push"\]/g, 'sync-cloud-now.mjs", ["supabase"]');
      fs.writeFileSync(cmsApiPath, apiSrc, "utf8");
      console.log("4b. Added 1-click Supabase Sync, GitHub Hydrate & File Pin endpoints to scripts/cms-dev-api.mjs!");
    }
  }
}

// ============================================================================
// 5. Upgrade EcmdSupabaseMicroBoxes.tsx to include:
//    - Position #1 Pinned Focus Box (#ecmd-pinned-focus-box) + Quick Pin Input
//    - On-Demand File/Brain/Wix Feeder
//    - #ecmd-element-index-json (Site-Wide Wix + Hub Element-to-File Index!)
//    - All 24+ Safe Supabase Table Micro-Boxes + 57-Table Schema Micro-Box
// ============================================================================
const microBoxesComponent = `import React, { useEffect, useState } from "react";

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
                void triggerPin(pinInput.trim().split(/[\\s,]+/));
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
            onClick={() => void triggerPin(pinInput.trim().split(/[\\s,]+/))}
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
            {pinned.map((p) => \`=== PINNED FILE: \${p.ref} (\${p.chars} chars) ===\\n\${p.content}\`).join("\\n\\n")}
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
                id={\`ecmd-micro-table-\${tName}\`}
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
`;

fs.writeFileSync(path.join(srcDir, "components", "EcmdSupabaseMicroBoxes.tsx"), microBoxesComponent, "utf8");
console.log("5. Upgraded EcmdSupabaseMicroBoxes.tsx with Pinned Focus Box + Site-Wide Element Index + Micro-Boxes");

// ============================================================================
// 6. Rewrite src/pages/Errors.tsx: Pure AI-Only Feeder + 1-Click Cloud Sync
//    (Zero human display cards, zero 0ms Live Supabase Visual Grounding bloat,
//    zero external store symbol assumptions — fetches telemetry JSONs directly!)
// ============================================================================
const pureAiErrorsPage = `import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ECMD_SIDEBAR_BOOT_PROMPT, ECMD_STRICT_4WAY_SKILL } from "../lib/ecmdBootPrompt";
import { ECMD_WIX_ROUTE_MAP, ECMD_WIX_MSB_CONTAINERS, ECMD_WIX_GLOBAL_BUTTON_CONVENTIONS } from "../lib/ecmdWixRouterMap";
import { PsOnlyOutputPanel } from "../components/PsOnlyOutputPanel";
import { EcmdSupabaseMicroBoxes } from "../components/EcmdSupabaseMicroBoxes";

export function Errors() {
  const [unified, setUnified] = useState<Record<string, any>>({
    totalErrors: 0,
    tscClean: true,
    counts: { compilerErrors: 0, criticalCanvas: 0, runtimeJs: 0, deferredLayout: 0 },
  });
  const [archSummary, setArchSummary] = useState<unknown>({});
  const [syncStatus, setSyncStatus] = useState<string>("");
  const [syncingTarget, setSyncingTarget] = useState<string | null>(null);

  const pollAll = useCallback(async () => {
    const t = Date.now();
    try {
      const [telRes, diagRes, rtRes] = await Promise.all([
        fetch("/ai-telemetry.json?t=" + t).catch(() => null),
        fetch("/plasmic-diagnostics.json?t=" + t).catch(() => null),
        fetch("/runtime-errors.json?t=" + t).catch(() => null),
      ]);
      const tel = telRes && telRes.ok ? await telRes.json().catch(() => ({})) : {};
      const diag = diagRes && diagRes.ok ? await diagRes.json().catch(() => ({})) : {};
      const rt = rtRes && rtRes.ok ? await rtRes.json().catch(() => ([])) : [];

      const issues = Array.isArray(diag?.issues) ? diag.issues : [];
      const runtimeErrors = Array.isArray(rt) ? rt : Array.isArray(rt?.errors) ? rt.errors : [];
      const criticalCanvasIssues = issues.filter((i: any) => i?.severity === "error" || i?.severityTier === "critical");
      const desktopIssues = issues.filter((i: any) => i?.breakpoint === "desktop" && i?.severity !== "error");
      const tabletIssues = issues.filter((i: any) => i?.breakpoint === "tablet" && i?.severity !== "error");
      const mobileIssues = issues.filter((i: any) => i?.breakpoint === "mobile" && i?.severity !== "error");

      const tscClean = tel?.tscClean !== false;
      const compilerErrors = tscClean ? 0 : 1;

      setUnified({
        totalErrors: compilerErrors + criticalCanvasIssues.length + runtimeErrors.length + issues.length,
        tscClean,
        tscOutput: tel?.tscOutput || "",
        refCode: tel?.refCode || "",
        errorsSummary: tel?.errorsSummary || "",
        criticalCanvasIssues,
        desktopIssues,
        tabletIssues,
        mobileIssues,
        runtimeErrors,
        counts: {
          compilerErrors,
          criticalCanvas: criticalCanvasIssues.length,
          runtimeJs: runtimeErrors.length,
          deferredLayout: issues.length - criticalCanvasIssues.length,
          desktop: desktopIssues.length,
          tablet: tabletIssues.length,
          mobile: mobileIssues.length,
        },
        updatedAt: new Date().toISOString(),
      });
    } catch {}
  }, []);

  useEffect(() => {
    void pollAll();
    fetch("/architecture-index.json?t=" + Date.now())
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) {
          // Slim summary + component & file list without 45KB duplicate text
          setArchSummary({
            summary: d.summary,
            plasmicComponents: d.plasmicComponents,
            brains: Array.isArray(d.brains)
              ? d.brains.map((b: any) => ({ id: b.id, files: b.hubFiles?.map((f: any) => f.path || f), tables: b.tables }))
              : d.brains,
          });
        }
      })
      .catch(() => {});

    const id = window.setInterval(() => void pollAll(), 3000);
    return () => window.clearInterval(id);
  }, [pollAll]);

  const handleManualCloudSync = async (target: "supabase" | "github") => {
    setSyncingTarget(target);
    setSyncStatus(target === "supabase" ? "Replicating C:\\\\ CSVs & Schema -> Supabase..." : "Hydrating GitHub Mirror...");
    try {
      const res = await fetch("/__ecmd_cms_api?action=sync_cloud", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ target }),
      });
      const data = await res.json();
      setSyncStatus(data?.ok ? \`✓ \${target.toUpperCase()} synced cleanly!\` : \`Sync error: \${data?.output || "failed"}\`);
      void pollAll();
    } catch (e) {
      setSyncStatus("Sync error: " + String(e));
    } finally {
      setSyncingTarget(null);
    }
  };

  const bootText = useMemo(
    () => \`\${ECMD_SIDEBAR_BOOT_PROMPT}\\n\\n\${ECMD_STRICT_4WAY_SKILL}\`.trim(),
    []
  );

  return (
    <main
      style={{
        minHeight: "100dvh",
        background: "#050A12",
        color: "#E2E8F0",
        fontFamily: "Inter, system-ui, sans-serif",
        padding: "10px 14px 24px",
        display: "flex",
        flexDirection: "column",
        gap: 8,
      }}
    >
      {/* Pure AI Control Bar + 1-Click On-Demand Supabase / GitHub Sync */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
          padding: "7px 10px",
          borderRadius: 8,
          background: "#0B1520",
          border: "1px solid #1E293B",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
          <span style={{ fontSize: 11.5, fontWeight: 800, color: "#14B8A6" }}>
            🤖 PURE AI TELEMETRY &amp; VAULT (/errors)
          </span>
          <span
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              padding: "2px 7px",
              borderRadius: 999,
              background: unified.tscClean ? "rgba(16,185,129,0.16)" : "rgba(239,68,68,0.22)",
              color: unified.tscClean ? "#6EE7B7" : "#FCA5A5",
            }}
          >
            {unified.tscClean ? "✓ TSC: 0" : "🚨 TSC ERROR"}
          </span>
          <span
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              padding: "2px 7px",
              borderRadius: 999,
              background: unified.counts?.runtimeJs === 0 ? "rgba(16,185,129,0.16)" : "rgba(239,68,68,0.22)",
              color: unified.counts?.runtimeJs === 0 ? "#6EE7B7" : "#FCA5A5",
            }}
          >
            Runtime: {unified.counts?.runtimeJs ?? 0}
          </span>
          <span style={{ fontSize: 10.5, color: "#64748B" }}>
            Layout: {unified.counts?.deferredLayout ?? 0}
          </span>
          {syncStatus && <span style={{ fontSize: 11, color: "#5EEAD4", fontWeight: 600 }}>{syncStatus}</span>}
        </div>

        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
          <button
            type="button"
            disabled={syncingTarget !== null}
            onClick={() => void handleManualCloudSync("supabase")}
            title="One-click push of local CSVs, Hydration & Vault to Supabase (for built-in site AI agent)"
            style={{
              background: "#10B981",
              color: "#042F2E",
              border: "none",
              borderRadius: 6,
              padding: "4px 10px",
              fontSize: 11,
              fontWeight: 800,
              cursor: syncingTarget ? "wait" : "pointer",
            }}
          >
            {syncingTarget === "supabase" ? "Syncing Supabase..." : "⚡ Replicate to Supabase"}
          </button>
          <button
            type="button"
            disabled={syncingTarget !== null}
            onClick={() => void handleManualCloudSync("github")}
            title="Optional one-click GitHub mirror push (Google Drive disabled)"
            style={{
              background: "#1E293B",
              color: "#CBD5E1",
              border: "1px solid #334155",
              borderRadius: 6,
              padding: "4px 9px",
              fontSize: 11,
              fontWeight: 600,
              cursor: syncingTarget ? "wait" : "pointer",
            }}
          >
            {syncingTarget === "github" ? "Pushing GitHub..." : "🚀 Hydrate GitHub"}
          </button>
          <button
            type="button"
            onClick={() => void pollAll()}
            style={{
              background: "#0F172A",
              color: "#5EEAD4",
              border: "1px solid #14B8A6",
              borderRadius: 6,
              padding: "4px 9px",
              fontSize: 11,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            ↻ Refresh
          </button>
        </div>
      </div>

      {/* 1. PowerShell Terminal Stream */}
      <PsOnlyOutputPanel />

      {/* 2. Priority File Pinner + Site-Wide Wix/Hub Element Index + 24+ Supabase Micro-Boxes */}
      <EcmdSupabaseMicroBoxes />

      {/* 3. Core 22px Machine-Readable Telemetry Micro-Boxes */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
          gap: 4,
          padding: "6px 8px",
          borderRadius: 8,
          background: "#070D17",
          border: "1px solid #1E293B",
        }}
      >
        <div style={{ background: "#04080F", border: "1px solid #1E293B", borderRadius: 4, padding: 3 }}>
          <div style={{ fontSize: 8, fontWeight: 700, color: "#5EEAD4" }}>#ecmd-unified-errors-json</div>
          <pre id="ecmd-unified-errors-json" style={{ margin: 0, height: 22, overflow: "auto", fontSize: 6.5, color: "#475569", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
            {JSON.stringify(unified)}
          </pre>
        </div>

        <div style={{ background: "#04080F", border: "1px solid #1E293B", borderRadius: 4, padding: 3 }}>
          <div style={{ fontSize: 8, fontWeight: 700, color: "#5EEAD4" }}>#ecmd-wix-router-map-json</div>
          <pre id="ecmd-wix-router-map-json" style={{ margin: 0, height: 22, overflow: "auto", fontSize: 6.5, color: "#475569", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
            {JSON.stringify({ msbContainers: ECMD_WIX_MSB_CONTAINERS, buttonConventions: ECMD_WIX_GLOBAL_BUTTON_CONVENTIONS, routes: ECMD_WIX_ROUTE_MAP })}
          </pre>
        </div>

        <div style={{ background: "#04080F", border: "1px solid #1E293B", borderRadius: 4, padding: 3 }}>
          <div style={{ fontSize: 8, fontWeight: 700, color: "#5EEAD4" }}>#ecmd-architecture-index-json</div>
          <pre id="ecmd-architecture-index-json" style={{ margin: 0, height: 22, overflow: "auto", fontSize: 6.5, color: "#475569", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
            {JSON.stringify(archSummary)}
          </pre>
        </div>

        <div style={{ background: "#04080F", border: "1px solid #1E293B", borderRadius: 4, padding: 3 }}>
          <div style={{ fontSize: 8, fontWeight: 700, color: "#5EEAD4" }}>#ecmd-bootup-reminder-json</div>
          <pre id="ecmd-bootup-reminder-json" style={{ margin: 0, height: 22, overflow: "auto", fontSize: 6.5, color: "#475569", whiteSpace: "pre-wrap", wordBreak: "break-all" }}>
            {bootText}
          </pre>
        </div>
      </div>
    </main>
  );
}

export default Errors;
`;

fs.writeFileSync(path.join(srcDir, "pages", "Errors.tsx"), pureAiErrorsPage, "utf8");
console.log("6. Rewrote src/pages/Errors.tsx: stripped all visual bloat + added 1-click Supabase & GitHub buttons!");
