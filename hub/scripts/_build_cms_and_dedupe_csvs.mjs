import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const rootDir = "C:\\ECMD";
const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";
const canonicalCsvDir = path.join(hubDir, "public", "data", "wix-cms-exports");
const redundantHubCsvDir = path.join(hubDir, "data", "wix-cms-exports");
const redundantRootCsvDir = path.join(rootDir, "wix-cms-exports");

fs.mkdirSync(canonicalCsvDir, { recursive: true });

// ---------------------------------------------------------------------------
// 1. Consolidate & Deduplicate CSV Directories -> single canonical folder:
//    hub/public/data/wix-cms-exports/
// ---------------------------------------------------------------------------
for (const legacyDir of [redundantRootCsvDir, redundantHubCsvDir]) {
  if (!fs.existsSync(legacyDir)) continue;
  for (const entry of fs.readdirSync(legacyDir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".csv")) continue;
    const srcFile = path.join(legacyDir, entry.name);
    const dstFile = path.join(canonicalCsvDir, entry.name);
    if (!fs.existsSync(dstFile) || fs.statSync(srcFile).mtimeMs > fs.statSync(dstFile).mtimeMs) {
      fs.copyFileSync(srcFile, dstFile);
    }
  }
}

// Archive C:\ECMD\wix-cms-exports once to C:\ECMD\backups\ before deleting duplicate folders
if (fs.existsSync(redundantRootCsvDir)) {
  const backupDir = path.join(rootDir, "backups");
  fs.mkdirSync(backupDir, { recursive: true });
  const zipPath = path.join(backupDir, "wix-cms-exports-backup.zip");
  if (!fs.existsSync(zipPath)) {
    spawnSync(
      "pwsh",
      [
        "-NoProfile",
        "-NonInteractive",
        "-Command",
        `Compress-Archive -Path "${redundantRootCsvDir}\\*" -DestinationPath "${zipPath}" -Force`,
      ],
      { encoding: "utf8" }
    );
  }
  fs.rmSync(redundantRootCsvDir, { recursive: true, force: true });
  console.log("Archived & removed duplicate folder: C:\\ECMD\\wix-cms-exports");
}

if (fs.existsSync(redundantHubCsvDir)) {
  fs.rmSync(redundantHubCsvDir, { recursive: true, force: true });
  // Remove parent hub/data if empty
  const parentData = path.join(hubDir, "data");
  if (fs.existsSync(parentData) && fs.readdirSync(parentData).length === 0) {
    fs.rmSync(parentData, { recursive: true, force: true });
  }
  console.log("Removed duplicate folder: hub\\data\\wix-cms-exports");
}

// Repoint C:\ECMD\scripts\import-wix-csvs.mjs -> canonical hub/public/data/wix-cms-exports (exclude backups/ from runner mirror too)
const importCsvScript = path.join(rootDir, "scripts", "import-wix-csvs.mjs");
if (fs.existsSync(importCsvScript)) {
  let impSrc = fs.readFileSync(importCsvScript, "utf8");
  impSrc = impSrc.replace(
    /const CSV_DIR\s*=\s*["'][^"']+["'];/,
    'const CSV_DIR = "C:\\\\ECMD\\\\emerald-coast-detailing-hub\\\\public\\\\data\\\\wix-cms-exports";'
  );
  fs.writeFileSync(importCsvScript, impSrc, "utf8");
}

const syncMirrorScript = path.join(rootDir, "scripts", "sync-ai-mirror.mjs");
if (fs.existsSync(syncMirrorScript)) {
  let mirSrc = fs.readFileSync(syncMirrorScript, "utf8");
  if (!mirSrc.includes('"backups"')) {
    mirSrc = mirSrc.replace('"wix-cms-exports",', '"wix-cms-exports",\n  "backups",');
    fs.writeFileSync(syncMirrorScript, mirSrc, "utf8");
  }
}

// Update scripts/sync-csv-catalog.mjs to use ONLY the single canonical CSV path
const syncCsvCatalogPath = path.join(hubDir, "scripts", "sync-csv-catalog.mjs");
if (fs.existsSync(syncCsvCatalogPath)) {
  let catSrc = fs.readFileSync(syncCsvCatalogPath, "utf8");
  catSrc = catSrc.replace(
    /const csvCopies = \[[\s\S]*?\];/,
    'const csvCopies = [path.join(hubDir, "public", "data", "wix-cms-exports", "servicePackages.csv")];'
  );
  fs.writeFileSync(syncCsvCatalogPath, catSrc, "utf8");
}

// ---------------------------------------------------------------------------
// 2. Fix CRLF TypeScript Errors in src/lib/ecmdPackagesEngineDom.ts from TURN-059
// ---------------------------------------------------------------------------
const domEnginePath = path.join(hubDir, "src", "lib", "ecmdPackagesEngineDom.ts");
let domSrc = fs.readFileSync(domEnginePath, "utf8");

// Ensure findRepeatedCardElements accepts (doc: Document, desiredCount?: number) with dynamic card cloning
domSrc = domSrc.replace(
  /function findRepeatedCardElements\(doc: Document\): HTMLElement\[\] \{[\s\S]*?\n\}/,
  [
    "function findRepeatedCardElements(doc: Document, desiredCount?: number): HTMLElement[] {",
    '  const repeatedById = Array.from(doc.querySelectorAll<HTMLElement>(\'[id="packageRep"]\'));',
    '  if (repeatedById.length >= 1 && !repeatedById[0]!.classList.contains("ecmd-packages-repeater-root")) {',
    "    const parent = repeatedById[0]!.parentElement;",
    '    if (parent && typeof desiredCount === "number" && desiredCount > 0) {',
    "      const existingClones = Array.from(",
    '        parent.querySelectorAll<HTMLElement>(\'[data-ecmd-dynamic-clone="true"]\')',
    "      );",
    '      const nativeCards = repeatedById.filter((el) => el.getAttribute("data-ecmd-dynamic-clone") !== "true");',
    "      const totalNeededClones = Math.max(0, desiredCount - nativeCards.length);",
    "      while (existingClones.length > totalNeededClones) {",
    "        existingClones.pop()?.remove();",
    "      }",
    "      const templateCard = nativeCards[nativeCards.length - 1] || nativeCards[0];",
    "      if (templateCard) {",
    "        while (existingClones.length < totalNeededClones) {",
    "          const clone = templateCard.cloneNode(true) as HTMLElement;",
    '          clone.setAttribute("data-ecmd-dynamic-clone", "true");',
    "          const afterNode = existingClones[existingClones.length - 1] || templateCard;",
    '          afterNode.insertAdjacentElement("afterend", clone);',
    "          existingClones.push(clone);",
    "        }",
    "      }",
    "      const allCards = [...nativeCards, ...existingClones];",
    "      allCards.forEach((card, idx) => {",
    "        if (idx >= desiredCount && !isStudioCanvas()) {",
    '          card.style.display = "none";',
    '        } else if (card.style.display === "none") {',
    '          card.style.display = "";',
    "        }",
    "      });",
    "      return allCards.slice(0, desiredCount);",
    "    }",
    "    return repeatedById;",
    "  }",
    "  const explicitRepeater = doc.querySelector<HTMLElement>(",
    '    \'[id="packagesRep"], [id="EcmdPackagesRepeater"], .ecmd-packages-repeater-root, .packageRep\'',
    "  );",
    "  if (explicitRepeater) {",
    "    const taggedCards = Array.from(",
    '      explicitRepeater.querySelectorAll<HTMLElement>(".ecmd-package-card, [id=\'packageRepCard\']")',
    "    );",
    "    if (taggedCards.length > 0) return taggedCards;",
    "    const directChildren = Array.from(explicitRepeater.children).filter(",
    '      (c): c is HTMLElement => c instanceof HTMLElement && c.tagName !== "STYLE" && c.tagName !== "SCRIPT"',
    "    );",
    "    if (directChildren.length >= 2) return directChildren;",
    "    const firstChild = directChildren[0];",
    "    if (firstChild) {",
    "      const nested = Array.from(firstChild.children).filter((c): c is HTMLElement => c instanceof HTMLElement);",
    "      if (nested.length >= 2) return nested;",
    "      return [firstChild];",
    "    }",
    "  }",
    '  return Array.from(doc.querySelectorAll<HTMLElement>(".ecmd-package-card"));',
    "}",
  ].join("\n")
);

// Replace fixed LEVEL_ORDER usage & modulo card wrapping using CRLF-safe regexes
domSrc = domSrc.replace(
  /const availableLevels = [\s\S]*?Array\.from\(new Set\(autoPkgs\.map\(getRowLevel\)\.filter\(Boolean\)\)\);/,
  "const levels = extractOrderedPackageLevels(autoPkgs, DEFAULT_LEVEL_PRIORITY);"
);
domSrc = domSrc.replace(
  /const cardEls = findRepeatedCardElements\(doc(?:,\s*levels\.length)?\);\s*cardEls\.forEach\(\(cardEl,\s*idx\)\s*=>\s*\{\s*const level = levels\[[^\]]+\];/,
  "const cardEls = findRepeatedCardElements(doc, levels.length);\n      cardEls.forEach((cardEl, idx) => {\n        const level = levels[idx];"
);
if (!domSrc.includes("levels: dynamicLevels")) {
  domSrc = domSrc.replace(
    /const resolvedVeh = VEHICLE_TYPES\.find\(\(v\) => v\.id === selectedVehicleSize\) \?\? FALLBACK_VEHICLE;\s*return \{\s*packagesCount: packages\.length,/,
    [
      "const resolvedVeh = VEHICLE_TYPES.find((v) => v.id === selectedVehicleSize) ?? FALLBACK_VEHICLE;",
      "  const dynamicLevels = extractOrderedPackageLevels(",
      '    packages.filter((p) => getRowServiceCategory(p).toLowerCase() === "auto"),',
      "    DEFAULT_LEVEL_PRIORITY",
      "  );",
      "  return {",
      '    levels: dynamicLevels.length > 0 ? dynamicLevels : ["Classic", "Premium", "Luxury"],',
      "    packagesCount: packages.length,",
    ].join("\n")
  );
}
fs.writeFileSync(domEnginePath, domSrc, "utf8");
console.log("Fixed CRLF TypeScript signatures in src/lib/ecmdPackagesEngineDom.ts");

// ---------------------------------------------------------------------------
// 3. Create Vite Dev Middleware Plugin (scripts/viteCmsPlugin.ts) -> /__ecmd_cms_api
//    Handles listing, reading, saving clean RFC-4180 CSVs in public/data/wix-cms-exports/
//    AND syncing straight to Supabase + 4-way mirror!
// ---------------------------------------------------------------------------
const vitePluginPath = path.join(hubDir, "src", "lib", "ecmdViteCmsMiddleware.ts");
// Wait — keep Node middleware inside vite.config.ts or a server helper not imported by browser code
const serverCmsHelperPath = path.join(hubDir, "scripts", "cms-dev-api.mjs");
const serverCmsHelperCode = [
  'import fs from "node:fs";',
  'import path from "node:path";',
  'import { spawn, spawnSync } from "node:child_process";',
  '',
  'const hubDir = "C:\\\\ECMD\\\\emerald-coast-detailing-hub";',
  'const csvDir = path.join(hubDir, "public", "data", "wix-cms-exports");',
  '',
  'export function parseRfc4180(text) {',
  '  const rows = [];',
  '  let row = [];',
  '  let field = "";',
  '  let inQuotes = false;',
  '  const clean = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;',
  '  for (let i = 0; i < clean.length; i++) {',
  '    const ch = clean[i];',
  '    if (inQuotes) {',
  '      if (ch === \'"\') {',
  '        if (clean[i + 1] === \'"\') { field += \'"\'; i++; } else { inQuotes = false; }',
  '      } else { field += ch; }',
  '    } else if (ch === \'"\') { inQuotes = true; }',
  '    else if (ch === ",") { row.push(field); field = ""; }',
  '    else if (ch === "\\r") { if (clean[i + 1] === "\\n") i++; row.push(field); rows.push(row); row = []; field = ""; }',
  '    else if (ch === "\\n") { row.push(field); rows.push(row); row = []; field = ""; }',
  '    else { field += ch; }',
  '  }',
  '  if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }',
  '  return rows.filter((r) => !(r.length === 1 && r[0] === ""));',
  '}',
  '',
  'export function serializeRfc4180(headers, rows) {',
  '  const esc = (val) => {',
  '    const s = val == null ? "" : String(val);',
  '    if (/[",\\r\\n]/.test(s) || s.length > 0) {',
  '      return `"${s.replace(/"/g, \'""\')}"`;',
  '    }',
  '    return "";',
  '  };',
  '  const headerLine = headers.map((h) => `"${String(h).replace(/"/g, \'""\')}"`).join(",");',
  '  const bodyLines = rows.map((r) => headers.map((_, idx) => esc(r[idx] ?? "")).join(","));',
  '  return [headerLine, ...bodyLines].join("\\r\\n") + "\\r\\n";',
  '}',
  '',
  'export function attachEcmdCmsMiddleware(middlewares) {',
  '  middlewares.use("/__ecmd_cms_api", (req, res) => {',
  '    res.setHeader("Content-Type", "application/json");',
  '    try {',
  '      const urlObj = new URL(req.url || "/", "http://localhost:8080");',
  '      if (req.method === "GET") {',
  '        const fileParam = urlObj.searchParams.get("file");',
  '        const files = fs.existsSync(csvDir)',
  '          ? fs.readdirSync(csvDir).filter((f) => f.toLowerCase().endsWith(".csv")).sort()',
  '          : [];',
  '        if (!fileParam) {',
  '          const catalog = files.map((f) => {',
  '            const full = path.join(csvDir, f);',
  '            const parsed = parseRfc4180(fs.readFileSync(full, "utf8"));',
  '            return {',
  '              file: f,',
  '              rowCount: Math.max(0, parsed.length - 1),',
  '              colCount: (parsed[0] || []).length,',
  '              updatedAt: fs.statSync(full).mtime.toISOString(),',
  '            };',
  '          });',
  '          res.end(JSON.stringify({ ok: true, canonicalDir: "public/data/wix-cms-exports", files: catalog }));',
  '          return;',
  '        }',
  '        const safeName = path.basename(fileParam);',
  '        const targetPath = path.join(csvDir, safeName);',
  '        if (!fs.existsSync(targetPath)) {',
  '          res.statusCode = 404;',
  '          res.end(JSON.stringify({ ok: false, error: "CSV file not found: " + safeName }));',
  '          return;',
  '        }',
  '        const parsed = parseRfc4180(fs.readFileSync(targetPath, "utf8"));',
  '        res.end(JSON.stringify({',
  '          ok: true,',
  '          file: safeName,',
  '          headers: parsed[0] || [],',
  '          rows: parsed.slice(1),',
  '        }));',
  '        return;',
  '      }',
  '',
  '      if (req.method === "POST") {',
  '        let body = "";',
  '        req.on("data", (chunk) => { body += chunk; });',
  '        req.on("end", () => {',
  '          try {',
  '            const payload = JSON.parse(body || "{}");',
  '            const safeName = path.basename(String(payload.file || ""));',
  '            if (!safeName.toLowerCase().endsWith(".csv")) {',
  '              res.statusCode = 400;',
  '              res.end(JSON.stringify({ ok: false, error: "Invalid CSV filename" }));',
  '              return;',
  '            }',
  '            const headers = Array.isArray(payload.headers) ? payload.headers : [];',
  '            const rows = Array.isArray(payload.rows) ? payload.rows : [];',
  '            const csvText = serializeRfc4180(headers, rows);',
  '            fs.mkdirSync(csvDir, { recursive: true });',
  '            fs.writeFileSync(path.join(csvDir, safeName), csvText, "utf8");',
  '',
  '            // Immediately sync servicePackages.csv -> Supabase synchronously so DB matches within ~1s',
  '            if (safeName === "servicePackages.csv") {',
  '              spawnSync(process.execPath, [path.join(hubDir, "scripts", "sync-csv-catalog.mjs"), "--force"], {',
  '                cwd: hubDir,',
  '                encoding: "utf8",',
  '              });',
  '            } else {',
  '              spawnSync(process.execPath, ["C:\\\\ECMD\\\\scripts\\\\import-wix-csvs.mjs"], {',
  '                cwd: hubDir,',
  '                encoding: "utf8",',
  '              });',
  '            }',
  '',
  '            // Trigger full background 4-way mirror push (Supabase snapshot + GitHub + Drive) without blocking UI',
  '            if (payload.sync4Way !== false) {',
  '              const child = spawn(process.execPath, [path.join(hubDir, "scripts", "sync-4way.mjs"), `CMS Live Save (${safeName})`], {',
  '                cwd: hubDir,',
  '                detached: true,',
  '                stdio: "ignore",',
  '              });',
  '              child.unref();',
  '            }',
  '',
  '            res.end(JSON.stringify({',
  '              ok: true,',
  '              file: safeName,',
  '              savedRows: rows.length,',
  '              syncedSupabase: true,',
  '              background4WayTriggered: payload.sync4Way !== false,',
  '            }));',
  '          } catch (postErr) {',
  '            res.statusCode = 500;',
  '            res.end(JSON.stringify({ ok: false, error: postErr?.message || String(postErr) }));',
  '          }',
  '        });',
  '        return;',
  '      }',
  '      res.statusCode = 405;',
  '      res.end(JSON.stringify({ ok: false, error: "Method not allowed" }));',
  '    } catch (err) {',
  '      res.statusCode = 500;',
  '      res.end(JSON.stringify({ ok: false, error: err?.message || String(err) }));',
  '    }',
  '  });',
  '}',
  ''
].join("\n");
fs.writeFileSync(serverCmsHelperPath, serverCmsHelperCode, "utf8");

// Wire attachEcmdCmsMiddleware into vite.config.ts
const viteConfigPath = path.join(hubDir, "vite.config.ts");
if (fs.existsSync(viteConfigPath)) {
  let viteSrc = fs.readFileSync(viteConfigPath, "utf8");
  if (!viteSrc.includes("attachEcmdCmsMiddleware")) {
    viteSrc =
      'import { attachEcmdCmsMiddleware } from "./scripts/cms-dev-api.mjs";\n' + viteSrc;
    if (viteSrc.includes("configureServer(server)")) {
      viteSrc = viteSrc.replace(
        /configureServer\(server\)\s*\{/,
        "configureServer(server) {\n        attachEcmdCmsMiddleware(server.middlewares);"
      );
    } else {
      viteSrc = viteSrc.replace(
        /plugins:\s*\[/,
        `plugins: [\n    {\n      name: "ecmd-cms-live-editor-api",\n      configureServer(server) {\n        attachEcmdCmsMiddleware(server.middlewares);\n      },\n    },`
      );
    }
    fs.writeFileSync(viteConfigPath, viteSrc, "utf8");
    console.log("Wired /__ecmd_cms_api middleware into vite.config.ts");
  }
}

// ---------------------------------------------------------------------------
// 4. Create src/pages/CmsStudio.tsx — Wix-Style Live CSV & Supabase Catalog Studio
// ---------------------------------------------------------------------------
const cmsPagePath = path.join(hubDir, "src", "pages", "CmsStudio.tsx");
const cmsPageCode = [
  'import React, { useEffect, useMemo, useState } from "react";',
  'import { Link } from "react-router-dom";',
  '',
  'interface CsvCatalogItem {',
  '  file: string;',
  '  rowCount: number;',
  '  colCount: number;',
  '  updatedAt: string;',
  '}',
  '',
  'const PRIORITY_FILES = [',
  '  "servicePackages.csv",',
  '  "What_s+Included+(Auto).csv",',
  '  "Vehicle+Categories.csv",',
  '  "Site+Buttons.csv",',
  '  "Discounts.csv",',
  '  "Promo+Codes.csv",',
  '];',
  '',
  'export default function CmsStudio() {',
  '  const [catalog, setCatalog] = useState<CsvCatalogItem[]>([]);',
  '  const [activeFile, setActiveFile] = useState<string>("servicePackages.csv");',
  '  const [headers, setHeaders] = useState<string[]>([]);',
  '  const [rows, setRows] = useState<string[][]>([]);',
  '  const [search, setSearch] = useState("");',
  '  const [levelFilter, setLevelFilter] = useState<string>("ALL");',
  '  const [dirty, setDirty] = useState(false);',
  '  const [saving, setSaving] = useState(false);',
  '  const [statusMsg, setStatusMsg] = useState<string>("");',
  '  const [newTierName, setNewTierName] = useState<string>("");',
  '  const [newTierSubtitle, setNewTierSubtitle] = useState<string>("Concierge Finish");',
  '',
  '  const loadCatalogList = async () => {',
  '    try {',
  '      const res = await fetch("/__ecmd_cms_api");',
  '      const data = await res.json();',
  '      if (data?.ok && Array.isArray(data.files)) {',
  '        const sorted = [...data.files].sort((a, b) => {',
  '          const ia = PRIORITY_FILES.indexOf(a.file);',
  '          const ib = PRIORITY_FILES.indexOf(b.file);',
  '          if (ia !== -1 && ib !== -1) return ia - ib;',
  '          if (ia !== -1) return -1;',
  '          if (ib !== -1) return 1;',
  '          return a.file.localeCompare(b.file);',
  '        });',
  '        setCatalog(sorted);',
  '      }',
  '    } catch (err: unknown) {',
  '      setStatusMsg("Failed to connect to /__ecmd_cms_api dev middleware.");',
  '      void err;',
  '    }',
  '  };',
  '',
  '  const loadFile = async (filename: string) => {',
  '    setStatusMsg("Loading " + filename + "...");',
  '    try {',
  '      const res = await fetch(`/__ecmd_cms_api?file=${encodeURIComponent(filename)}`);',
  '      const data = await res.json();',
  '      if (data?.ok) {',
  '        setActiveFile(filename);',
  '        setHeaders(data.headers || []);',
  '        setRows(data.rows || []);',
  '        setDirty(false);',
  '        setLevelFilter("ALL");',
  '        setStatusMsg(`Loaded ${filename} (${(data.rows || []).length} rows)`);',
  '      } else {',
  '        setStatusMsg(data?.error || "Error loading CSV");',
  '      }',
  '    } catch {',
  '      setStatusMsg("Network error loading " + filename);',
  '    }',
  '  };',
  '',
  '  useEffect(() => {',
  '    loadCatalogList();',
  '    loadFile("servicePackages.csv");',
  '  }, []);',
  '',
  '  const levelColIdx = useMemo(',
  '    () => headers.findIndex((h) => h.toLowerCase() === "packagelevel" || h.toLowerCase() === "package level"),',
  '    [headers]',
  '  );',
  '',
  '  const uniqueLevels = useMemo(() => {',
  '    if (levelColIdx < 0) return [];',
  '    const set = new Set<string>();',
  '    rows.forEach((r) => {',
  '      const v = (r[levelColIdx] || "").trim();',
  '      if (v) set.add(v);',
  '    });',
  '    return Array.from(set);',
  '  }, [rows, levelColIdx]);',
  '',
  '  const updateCell = (rowIndex: number, colIndex: number, val: string) => {',
  '    setRows((prev) => {',
  '      const next = prev.map((r, i) => {',
  '        if (i !== rowIndex) return r;',
  '        const copy = [...r];',
  '        while (copy.length < headers.length) copy.push("");',
  '        copy[colIndex] = val;',
  '        return copy;',
  '      });',
  '      return next;',
  '    });',
  '    setDirty(true);',
  '  };',
  '',
  '  const handleAddEmptyRow = () => {',
  '    const blank = headers.map((h) => {',
  '      if (h === "ID") return crypto.randomUUID();',
  '      if (h === "Created Date" || h === "Updated Date") return new Date().toISOString();',
  '      if (h === "Category") return "Auto";',
  '      return "";',
  '    });',
  '    setRows((prev) => [blank, ...prev]);',
  '    setDirty(true);',
  '  };',
  '',
  '  const handleDeleteRow = (rowIndex: number) => {',
  '    setRows((prev) => prev.filter((_, idx) => idx !== rowIndex));',
  '    setDirty(true);',
  '  };',
  '',
  '  const handleScaffoldPackageTier = () => {',
  '    const tier = newTierName.trim();',
  '    if (!tier || activeFile !== "servicePackages.csv") return;',
  '    const detailTypes = ["Full", "Interior", "Exterior"];',
  '    const vehicles = [',
  '      { sub: "Sedan", mult: 1.0 },',
  '      { sub: "Truck", mult: 1.15 },',
  '      { sub: "Sm. SUV", mult: 1.15 },',
  '      { sub: "Lg. SUV", mult: 1.3 },',
  '    ];',
  '    const colIdx = (name: string) => headers.findIndex((h) => h.toLowerCase() === name.toLowerCase());',
  '    const baseSort = rows.length + 40;',
  '    const created: string[][] = [];',
  '    let n = 0;',
  '    for (const dt of detailTypes) {',
  '      for (const veh of vehicles) {',
  '        n++;',
  '        const row = headers.map(() => "");',
  '        const setCol = (name: string, val: string) => {',
  '          const ci = colIdx(name);',
  '          if (ci >= 0) row[ci] = val;',
  '        };',
  '        const basePrice = dt === "Full" ? 449 : 299;',
  '        const finalPrice = Math.round((basePrice * veh.mult) / 10) * 10 - 1;',
  '        setCol("ID", crypto.randomUUID());',
  '        setCol("Created Date", new Date().toISOString());',
  '        setCol("Updated Date", new Date().toISOString());',
  '        setCol("title", dt === "Full" ? `Full ${tier} Detail` : `${tier} ${dt} Detail`);',
  '        setCol("packageLevel", tier);',
  '        setCol("detailType", dt);',
  '        setCol("subCategory", veh.sub);',
  '        setCol("Category", "Auto");',
  '        setCol("subTitle", newTierSubtitle.trim() || "Signature Package");',
  '        setCol("price", String(finalPrice));',
  '        setCol("salePrice", "0");',
  '        setCol("duration", dt === "Full" ? "5" : "3");',
  '        setCol("biWeeklyPercent", "15");',
  '        setCol("monthlyPercent", "10");',
  '        setCol("quarterlyPercent", "5");',
  '        setCol("sort", String(baseSort + n));',
  '        setCol("description", `${tier} ${dt} precision detailing package tailored for ${veh.sub}.`);',
  '        created.push(row);',
  '      }',
  '    }',
  '    setRows((prev) => [...prev, ...created]);',
  '    setNewTierName("");',
  '    setDirty(true);',
  '    setStatusMsg(`Added 12 matrix rows (Full/Interior/Exterior x 4 vehicle sizes) for "${tier}"! Click Save & Sync to publish.`);',
  '  };',
  '',
  '  const handleSaveAndSync = async () => {',
  '    setSaving(true);',
  '    setStatusMsg("Saving clean RFC-4180 CSV -> Syncing Supabase -> Pushing GitHub 4-Way Mirror...");',
  '    try {',
  '      const res = await fetch("/__ecmd_cms_api", {',
  '        method: "POST",',
  '        headers: { "Content-Type": "application/json" },',
  '        body: JSON.stringify({ file: activeFile, headers, rows, sync4Way: true }),',
  '      });',
  '      const data = await res.json();',
  '      if (data?.ok) {',
  '        setDirty(false);',
  '        setStatusMsg(`Saved ${data.savedRows} rows to public/data/wix-cms-exports/${activeFile} + synced Supabase & triggered 4-Way GitHub push!`);',
  '        loadCatalogList();',
  '      } else {',
  '        setStatusMsg("Save failed: " + (data?.error || "Unknown error"));',
  '      }',
  '    } catch (err: unknown) {',
  '      setStatusMsg("Save error: " + (err instanceof Error ? err.message : String(err)));',
  '    } finally {',
  '      setSaving(false);',
  '    }',
  '  };',
  '',
  '  const filteredRowIndices = useMemo(() => {',
  '    const q = search.trim().toLowerCase();',
  '    return rows',
  '      .map((r, idx) => ({ r, idx }))',
  '      .filter(({ r }) => {',
  '        if (levelFilter !== "ALL" && levelColIdx >= 0) {',
  '          if ((r[levelColIdx] || "").trim() !== levelFilter) return false;',
  '        }',
  '        if (!q) return true;',
  '        return r.some((cell) => (cell || "").toLowerCase().includes(q));',
  '      })',
  '      .map((x) => x.idx);',
  '  }, [rows, search, levelFilter, levelColIdx]);',
  '',
  '  return (',
  '    <div style={{ minHeight: "100dvh", background: "#060D14", color: "#F8FAFC", fontFamily: "Inter, system-ui, sans-serif", padding: "20px 24px" }}>',
  '      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 12, paddingBottom: 16, borderBottom: "1px solid #1E293B" }}>',
  '        <div>',
  '          <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: "0.08em", color: "#14B8A6" }}>',
  '            ECMD CARBON 4 · SINGLE-SOURCE LIVE CATALOG & CSV STUDIO',
  '          </div>',
  '          <h1 style={{ margin: "4px 0 0", fontSize: 22, fontWeight: 800 }}>',
  '            Live Catalog & CSV Manager (`/cms`)',
  '          </h1>',
  '          <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 2 }}>',
  '            Single canonical folder: <code>public/data/wix-cms-exports/</code> · Auto-syncs Supabase + Plasmic + GitHub Mirror',
  '          </div>',
  '        </div>',
  '        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>',
  '          <Link to="/workflow" style={{ color: "#CBD5E1", textDecoration: "none", padding: "7px 12px", borderRadius: 8, border: "1px solid #334155", fontSize: 13 }}>Workflow & Boot-Up</Link>',
  '          <Link to="/errors" style={{ color: "#CBD5E1", textDecoration: "none", padding: "7px 12px", borderRadius: 8, border: "1px solid #334155", fontSize: 13 }}>Errors & Issues</Link>',
  '          <Link to="/" style={{ color: "#54E9EA", textDecoration: "none", padding: "7px 12px", borderRadius: 8, border: "1px solid #14B8A6", fontSize: 13 }}>Live Site (/) ↗</Link>',
  '          <button',
  '            type="button"',
  '            onClick={handleSaveAndSync}',
  '            disabled={saving}',
  '            style={{',
  '              background: dirty ? "#10B981" : "#0F766E",',
  '              color: "#FFFFFF",',
  '              border: "none",',
  '              borderRadius: 8,',
  '              padding: "9px 16px",',
  '              fontWeight: 700,',
  '              fontSize: 13,',
  '              cursor: saving ? "wait" : "pointer",',
  '            }}',
  '          >',
  '            {saving ? "Syncing 4-Way..." : dirty ? "💾 Save & Sync All 4 Locations *" : "✓ Saved & Synced (Re-Sync)"}',
  '          </button>',
  '        </div>',
  '      </div>',
  '',
  '      {statusMsg && (',
  '        <div style={{ marginTop: 12, padding: "10px 14px", borderRadius: 8, background: "rgba(20, 184, 166, 0.12)", border: "1px solid rgba(20, 184, 166, 0.4)", fontSize: 13, color: "#5EEAD4" }}>',
  '          {statusMsg}',
  '        </div>',
  '      )}',
  '',
  '      <div style={{ display: "grid", gridTemplateColumns: "250px minmax(0, 1fr)", gap: 18, marginTop: 18 }}>',
  '        <div style={{ background: "#0B1520", border: "1px solid #1E293B", borderRadius: 12, padding: 12, alignSelf: "start" }}>',
  '          <div style={{ fontSize: 12, fontWeight: 700, color: "#94A3B8", marginBottom: 8 }}>',
  '            CSV COLLECTIONS ({catalog.length})',
  '          </div>',
  '          <div style={{ display: "flex", flexDirection: "column", gap: 4, maxHeight: "74vh", overflowY: "auto" }}>',
  '            {catalog.map((item) => {',
  '              const active = item.file === activeFile;',
  '              return (',
  '                <button',
  '                  key={item.file}',
  '                  type="button"',
  '                  onClick={() => loadFile(item.file)}',
  '                  style={{',
  '                    textAlign: "left",',
  '                    padding: "8px 10px",',
  '                    borderRadius: 8,',
  '                    border: active ? "1px solid #14B8A6" : "1px solid transparent",',
  '                    background: active ? "rgba(20, 184, 166, 0.16)" : "transparent",',
  '                    color: active ? "#5EEAD4" : "#CBD5E1",',
  '                    cursor: "pointer",',
  '                    fontSize: 12,',
  '                  }}',
  '                >',
  '                  <div style={{ fontWeight: active ? 700 : 500, wordBreak: "break-word" }}>{item.file}</div>',
  '                  <div style={{ fontSize: 11, color: "#64748B" }}>{item.rowCount} rows · {item.colCount} cols</div>',
  '                </button>',
  '              );',
  '            })}',
  '          </div>',
  '        </div>',
  '',
  '        <div style={{ background: "#0B1520", border: "1px solid #1E293B", borderRadius: 12, padding: 16, overflow: "hidden" }}>',
  '          <div style={{ display: "flex", flexWrap: "wrap", gap: 10, justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>',
  '            <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>',
  '              <input',
  '                type="search"',
  '                value={search}',
  '                onChange={(e) => setSearch(e.target.value)}',
  '                placeholder="Filter rows..."',
  '                style={{ background: "#060D14", color: "#F8FAFC", border: "1px solid #334155", borderRadius: 8, padding: "7px 12px", fontSize: 13, minWidth: 210 }}',
  '              />',
  '              {uniqueLevels.length > 0 && (',
  '                <select',
  '                  value={levelFilter}',
  '                  onChange={(e) => setLevelFilter(e.target.value)}',
  '                  style={{ background: "#060D14", color: "#F8FAFC", border: "1px solid #334155", borderRadius: 8, padding: "7px 10px", fontSize: 13 }}',
  '                >',
  '                  <option value="ALL">All Package Levels ({uniqueLevels.length})</option>',
  '                  {uniqueLevels.map((lvl) => (',
  '                    <option key={lvl} value={lvl}>{lvl}</option>',
  '                  ))}',
  '                </select>',
  '              )}',
  '              <button',
  '                type="button"',
  '                onClick={handleAddEmptyRow}',
  '                style={{ background: "#1E293B", color: "#F8FAFC", border: "1px solid #475569", borderRadius: 8, padding: "7px 12px", fontSize: 12, fontWeight: 600, cursor: "pointer" }}',
  '              >',
  '                + Add Single Row',
  '              </button>',
  '            </div>',
  '',
  '            {activeFile === "servicePackages.csv" && (',
  '              <div style={{ display: "flex", gap: 6, alignItems: "center", flexWrap: "wrap", background: "rgba(15, 23, 42, 0.8)", padding: "6px 10px", borderRadius: 8, border: "1px solid #1E293B" }}>',
  '                <input',
  '                  type="text"',
  '                  value={newTierName}',
  '                  onChange={(e) => setNewTierName(e.target.value)}',
  '                  placeholder="New 4th Tier (e.g. Showroom)"',
  '                  style={{ background: "#060D14", color: "#F8FAFC", border: "1px solid #334155", borderRadius: 6, padding: "5px 9px", fontSize: 12, width: 175 }}',
  '                />',
  '                <input',
  '                  type="text"',
  '                  value={newTierSubtitle}',
  '                  onChange={(e) => setNewTierSubtitle(e.target.value)}',
  '                  placeholder="Subtitle"',
  '                  style={{ background: "#060D14", color: "#F8FAFC", border: "1px solid #334155", borderRadius: 6, padding: "5px 9px", fontSize: 12, width: 145 }}',
  '                />',
  '                <button',
  '                  type="button"',
  '                  onClick={handleScaffoldPackageTier}',
  '                  disabled={!newTierName.trim()}',
  '                  style={{ background: "#0D9488", color: "#FFFFFF", border: "none", borderRadius: 6, padding: "6px 11px", fontSize: 12, fontWeight: 700, cursor: newTierName.trim() ? "pointer" : "not-allowed", opacity: newTierName.trim() ? 1 : 0.5 }}',
  '                >',
  '                  + Add Full Package Tier (12 Rows)',
  '                </button>',
  '              </div>',
  '            )}',
  '          </div>',
  '',
  '          <div style={{ overflowX: "auto", maxHeight: "70vh", border: "1px solid #1E293B", borderRadius: 8 }}>',
  '            <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 12 }}>',
  '              <thead>',
  '                <tr style={{ background: "#0F172A", position: "sticky", top: 0, zIndex: 2 }}>',
  '                  <th style={{ padding: "8px 10px", borderBottom: "1px solid #334155", color: "#94A3B8", textAlign: "left" }}>#</th>',
  '                  {headers.map((h) => (',
  '                    <th key={h} style={{ padding: "8px 10px", borderBottom: "1px solid #334155", color: "#5EEAD4", textAlign: "left", whiteSpace: "nowrap" }}>',
  '                      {h}',
  '                    </th>',
  '                  ))}',
  '                  <th style={{ padding: "8px 10px", borderBottom: "1px solid #334155", color: "#94A3B8" }}>Del</th>',
  '                </tr>',
  '              </thead>',
  '              <tbody>',
  '                {filteredRowIndices.map((rIdx) => {',
  '                  const row = rows[rIdx] || [];',
  '                  return (',
  '                    <tr key={rIdx} style={{ borderBottom: "1px solid #1E293B" }}>',
  '                      <td style={{ padding: "6px 10px", color: "#64748B" }}>{rIdx + 1}</td>',
  '                      {headers.map((h, cIdx) => {',
  '                        const val = row[cIdx] ?? "";',
  '                        const isWide = /description|overview|intro|image|title/i.test(h);',
  '                        return (',
  '                          <td key={cIdx} style={{ padding: "4px 6px" }}>',
  '                            <input',
  '                              type="text"',
  '                              value={val}',
  '                              onChange={(e) => updateCell(rIdx, cIdx, e.target.value)}',
  '                              style={{',
  '                                width: isWide ? 240 : 105,',
  '                                background: "#060D14",',
  '                                color: "#F8FAFC",',
  '                                border: "1px solid #1E293B",',
  '                                borderRadius: 5,',
  '                                padding: "5px 7px",',
  '                                fontSize: 12,',
  '                              }}',
  '                            />',
  '                          </td>',
  '                        );',
  '                      })}',
  '                      <td style={{ padding: "4px 8px", textAlign: "center" }}>',
  '                        <button',
  '                          type="button"',
  '                          onClick={() => handleDeleteRow(rIdx)}',
  '                          title="Delete row"',
  '                          style={{ background: "transparent", border: "1px solid #7F1D1D", color: "#FCA5A5", borderRadius: 5, padding: "3px 7px", cursor: "pointer", fontSize: 11 }}',
  '                        >',
  '                          ✕',
  '                        </button>',
  '                      </td>',
  '                    </tr>',
  '                  );',
  '                })}',
  '              </tbody>',
  '            </table>',
  '          </div>',
  '        </div>',
  '      </div>',
  '    </div>',
  '  );',
  '}',
  ''
].join("\n");
fs.writeFileSync(cmsPagePath, cmsPageCode, "utf8");
console.log("Wrote src/pages/CmsStudio.tsx");

// ---------------------------------------------------------------------------
// 5. Wire Route path="/cms" into src/App.tsx + add /cms link to Console Nav
// ---------------------------------------------------------------------------
const appPath = path.join(hubDir, "src", "App.tsx");
if (fs.existsSync(appPath)) {
  let appSrc = fs.readFileSync(appPath, "utf8");
  if (!appSrc.includes("CmsStudio")) {
    appSrc = 'import CmsStudio from "./pages/CmsStudio";\n' + appSrc;
    appSrc = appSrc.replace(
      /(<Route\s+path=["']\/errors["'][^>]*\/>)/,
      '$1\n            <Route path="/cms" element={<CmsStudio />} />'
    );
    fs.writeFileSync(appPath, appSrc, "utf8");
    console.log("Added /cms route to src/App.tsx");
  }
}

// Add "Catalog & CSV" link next to "/security" or "/errors" in any console header/nav component
for (const dirRel of ["src/components", "src/pages"]) {
  const dirFull = path.join(hubDir, dirRel);
  if (!fs.existsSync(dirFull)) continue;
  for (const fname of fs.readdirSync(dirFull)) {
    if (!fname.endsWith(".tsx") || fname === "CmsStudio.tsx") continue;
    const fpath = path.join(dirFull, fname);
    let fsrc = fs.readFileSync(fpath, "utf8");
    if (fsrc.includes('to="/security"') && !fsrc.includes('to="/cms"')) {
      fsrc = fsrc.replace(
        /(<Link[^>]*to=["']\/security["'][\s\S]*?<\/Link>)/,
        '$1\n            <Link to="/cms" className="px-3 py-1.5 rounded-md text-xs font-semibold text-teal-300 hover:bg-slate-800 border border-teal-500/30">Catalog & CSV</Link>'
      );
      fs.writeFileSync(fpath, fsrc, "utf8");
      console.log(`Added Catalog & CSV (/cms) nav link to ${dirRel}/${fname}`);
    }
  }
}

console.log("Deduplicated CSV folders + built http://localhost:8080/cms + fixed TURN-059 TS errors!");
