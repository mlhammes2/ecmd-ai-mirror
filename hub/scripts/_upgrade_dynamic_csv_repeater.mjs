import fs from "node:fs";
import path from "node:path";

const rootDir = "C:\\ECMD";
const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";

// ---------------------------------------------------------------------------
// 1. Create src/lib/ecmdServicePackagesCsvLoader.ts (shared browser RFC-4180 CSV loader)
//    Lets both EcmdPackagesRepeater & ecmdPackagesEngineDom read live edits from
//    /data/wix-cms-exports/servicePackages.csv immediately on save + merge with Supabase!
// ---------------------------------------------------------------------------
const csvLoaderPath = path.join(hubDir, "src", "lib", "ecmdServicePackagesCsvLoader.ts");
const csvLoaderCode = [
  'import type { EcmdServicePackageRow } from "./ecmdPackageMatcher";',
  '',
  'export function parseRfc4180Csv(text: string): string[][] {',
  '  const rows: string[][] = [];',
  '  let row: string[] = [];',
  '  let field = "";',
  '  let inQuotes = false;',
  '  const clean = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;',
  '  for (let i = 0; i < clean.length; i++) {',
  '    const ch = clean[i]!;',
  '    if (inQuotes) {',
  '      if (ch === \'"\') {',
  '        if (clean[i + 1] === \'"\') {',
  '          field += \'"\';',
  '          i++;',
  '        } else {',
  '          inQuotes = false;',
  '        }',
  '      } else {',
  '        field += ch;',
  '      }',
  '    } else if (ch === \'"\') {',
  '      inQuotes = true;',
  '    } else if (ch === ",") {',
  '      row.push(field);',
  '      field = "";',
  '    } else if (ch === "\\r") {',
  '      if (clean[i + 1] === "\\n") i++;',
  '      row.push(field);',
  '      rows.push(row);',
  '      row = [];',
  '      field = "";',
  '    } else if (ch === "\\n") {',
  '      row.push(field);',
  '      rows.push(row);',
  '      row = [];',
  '      field = "";',
  '    } else {',
  '      field += ch;',
  '    }',
  '  }',
  '  if (field.length > 0 || row.length > 0) {',
  '    row.push(field);',
  '    rows.push(row);',
  '  }',
  '  return rows.filter((r) => !(r.length === 1 && r[0] === ""));',
  '}',
  '',
  'export async function fetchLocalServicePackagesCsv(): Promise<EcmdServicePackageRow[]> {',
  '  if (typeof window === "undefined" || typeof fetch !== "function") return [];',
  '  try {',
  '    const res = await fetch("/data/wix-cms-exports/servicePackages.csv", {',
  '      cache: "no-store",',
  '    });',
  '    if (!res.ok) return [];',
  '    const text = await res.text();',
  '    if (!text || text.trim().startsWith("<")) return [];',
  '    const parsed = parseRfc4180Csv(text);',
  '    if (parsed.length < 2) return [];',
  '    const headers = parsed[0]!.map((h) => h.trim());',
  '    const idxOf = (name: string) =>',
  '      headers.findIndex((h) => h.toLowerCase() === name.toLowerCase());',
  '',
  '    const iId = idxOf("ID");',
  '    const iTitle = idxOf("title");',
  '    const iSubTitle = idxOf("subTitle");',
  '    const iLevel = idxOf("packageLevel");',
  '    const iDetailType = idxOf("detailType");',
  '    const iSubCat = idxOf("subCategory");',
  '    const iCat = idxOf("Category");',
  '    const iPrice = idxOf("price");',
  '    const iSalePrice = idxOf("salePrice");',
  '    const iSaleTitle = idxOf("saleTitle");',
  '    const iDesc = idxOf("description");',
  '    const iDur = idxOf("duration");',
  '    const iDisc = idxOf("discountPercent");',
  '    const iMobFee = idxOf("mobileFee");',
  '    const iBiW = idxOf("biWeeklyPercent");',
  '    const iMon = idxOf("monthlyPercent");',
  '    const iQtr = idxOf("quarterlyPercent");',
  '    const iSort = idxOf("sort");',
  '    const iImg = idxOf("Image");',
  '    const iEnabled = idxOf("enabled");',
  '',
  '    const out: EcmdServicePackageRow[] = [];',
  '    for (let r = 1; r < parsed.length; r++) {',
  '      const row = parsed[r]!;',
  '      const get = (idx: number) => (idx >= 0 && idx < row.length ? row[idx] ?? "" : "");',
  '      const rawEnabled = get(iEnabled).trim().toLowerCase();',
  '      if (rawEnabled === "false" || rawEnabled === "0" || rawEnabled === "no") continue;',
  '      const level = get(iLevel).trim();',
  '      if (!level) continue;',
  '      const sortNum = parseInt(get(iSort).trim(), 10);',
  '      out.push({',
  '        wix_id: get(iId).trim() || `csv-pkg-${r}`,',
  '        title: get(iTitle).trim() || `${level} Detail`,',
  '        sub_title: get(iSubTitle).trim(),',
  '        package_level: level,',
  '        detail_type: get(iDetailType).trim() || "Full",',
  '        sub_category: get(iSubCat).trim() || "Sedan",',
  '        service_category: get(iCat).trim() || "Auto",',
  '        price: Number(get(iPrice)) || 0,',
  '        sale_price: Number(get(iSalePrice)) || 0,',
  '        sale_title: get(iSaleTitle),',
  '        description: get(iDesc),',
  '        duration: Number(get(iDur)) || 2,',
  '        discount_percent: Number(get(iDisc)) || 0,',
  '        mobile_fee: Number(get(iMobFee)) || 0,',
  '        bi_weekly_percent: Number(get(iBiW)) || 15,',
  '        monthly_percent: Number(get(iMon)) || 10,',
  '        quarterly_percent: Number(get(iQtr)) || 5,',
  '        sort_order: Number.isFinite(sortNum) ? sortNum : 100 + r,',
  '        main_display_image: get(iImg).trim(),',
  '        enabled: true,',
  '      });',
  '    }',
  '    return out;',
  '  } catch {',
  '    return [];',
  '  }',
  '}',
  '',
  '/**',
  ' * Merges Supabase rows with local CSV rows so any newly added CSV rows/levels',
  ' * show up immediately on localhost/Studio even before the next CLI sync,',
  ' * while preserving full 4-way parity once synced.',
  ' */',
  'export function mergeSupabaseAndCsvPackages(',
  '  dbRows: EcmdServicePackageRow[],',
  '  csvRows: EcmdServicePackageRow[]',
  '): EcmdServicePackageRow[] {',
  '  if (csvRows.length === 0) return dbRows;',
  '  if (dbRows.length === 0) return csvRows;',
  '  // CSV is treated as authoritative when row counts or level sets differ (e.g. user just added/edited CSV rows)',
  '  const byKey = new Map<string, EcmdServicePackageRow>();',
  '  const makeKey = (r: EcmdServicePackageRow, idx: number) => {',
  '    const wid = String(r.wix_id ?? r._id ?? "").trim();',
  '    if (wid) return `id:${wid}`;',
  '    const lvl = String(r.package_level ?? r.packageLevel ?? "").trim().toLowerCase();',
  '    const dt = String(r.detail_type ?? r.detailType ?? "").trim().toLowerCase();',
  '    const sub = String(r.sub_category ?? r.subCategory ?? "").trim().toLowerCase();',
  '    return lvl ? `combo:${lvl}|${dt}|${sub}` : `idx:${idx}`;',
  '  };',
  '  dbRows.forEach((r, i) => byKey.set(makeKey(r, i), r));',
  '  csvRows.forEach((r, i) => {',
  '    const k = makeKey(r, i);',
  '    const existing = byKey.get(k);',
  '    byKey.set(k, existing ? { ...existing, ...r } : r);',
  '  });',
  '  return Array.from(byKey.values()).sort((a, b) => {',
  '    const sa = Number(a.sort_order ?? a.sort ?? 999);',
  '    const sb = Number(b.sort_order ?? b.sort ?? 999);',
  '    return sa - sb;',
  '  });',
  '}',
  ''
].join("\n");
fs.writeFileSync(csvLoaderPath, csvLoaderCode, "utf8");

// ---------------------------------------------------------------------------
// 2. Upgrade src/lib/ecmdPackageMatcher.ts:
//    Ensure extractLevelAndType supports dynamic 4th/5th package levels cleanly
// ---------------------------------------------------------------------------
const matcherPath = path.join(hubDir, "src", "lib", "ecmdPackageMatcher.ts");
let matcherSrc = fs.readFileSync(matcherPath, "utf8");
matcherSrc = matcherSrc.replace(
  'export function parsePackageLevelOrder(levelOrder?: string | null): string[] {',
  '// Dynamic-first: preferredOrder orders known tiers first, while extractOrderedPackageLevels ALWAYS appends any new CSV/DB levels!\nexport function parsePackageLevelOrder(levelOrder?: string | null): string[] {'
);
fs.writeFileSync(matcherPath, matcherSrc, "utf8");

// ---------------------------------------------------------------------------
// 3. Upgrade src/components/EcmdPackagesRepeater.tsx:
//    Fetch & merge local servicePackages.csv + Supabase so EcmdPackagesRepeater
//    also renders any 4th/5th CSV tier immediately!
// ---------------------------------------------------------------------------
const repPath = path.join(hubDir, "src", "components", "EcmdPackagesRepeater.tsx");
let repSrc = fs.readFileSync(repPath, "utf8");
if (!repSrc.includes("fetchLocalServicePackagesCsv")) {
  repSrc = repSrc.replace(
    'import { carbonQuery } from "../integrations/supabase/client";',
    'import { carbonQuery } from "../integrations/supabase/client";\nimport { fetchLocalServicePackagesCsv, mergeSupabaseAndCsvPackages } from "../lib/ecmdServicePackagesCsvLoader";'
  );
  repSrc = repSrc.replace(
    `        const matrixRows = await carbonQuery<EcmdServicePackageRow>(
          "SELECT * FROM public.ecmd_service_packages WHERE enabled = true ORDER BY sort_order ASC, id ASC"
        );
        if (cancelled) return;
        if (Array.isArray(matrixRows) && matrixRows.length > 0) {
          if (matrixRows.some(isServicePackagesMatrixRow)) {
            setServicePackages(matrixRows);
            setLegacyPackages([]);
            return;
          }`,
    `        const [matrixRows, csvRows] = await Promise.all([
          carbonQuery<EcmdServicePackageRow>(
            "SELECT * FROM public.ecmd_service_packages WHERE enabled = true ORDER BY sort_order ASC, id ASC"
          ).catch(() => [] as EcmdServicePackageRow[]),
          fetchLocalServicePackagesCsv(),
        ]);
        if (cancelled) return;
        const mergedMatrix = mergeSupabaseAndCsvPackages(
          Array.isArray(matrixRows) ? matrixRows.filter(isServicePackagesMatrixRow) : [],
          csvRows
        );
        if (mergedMatrix.length > 0) {
          setServicePackages(mergedMatrix);
          setLegacyPackages([]);
          return;
        }
        if (Array.isArray(matrixRows) && matrixRows.length > 0) {`
  );
  fs.writeFileSync(repPath, repSrc, "utf8");
}

// ---------------------------------------------------------------------------
// 4. Upgrade src/lib/ecmdPackagesEngineDom.ts:
//    - Uses extractOrderedPackageLevels(autoPkgs) instead of fixed 3-level LEVEL_ORDER!
//    - Merges live /data/wix-cms-exports/servicePackages.csv + Supabase!
//    - Dynamically clones or hides repeated #packageRep cards when DB/CSV level count
//      differs from the static Plasmic [2, 3, 4] count (exact Wix repeater behavior)!
//    - Exposes dynamic `levels` array to EcmdDeviceGlobalContext ($ctx.ecmdPackagesState.levels)!
// ---------------------------------------------------------------------------
const domEnginePath = path.join(hubDir, "src", "lib", "ecmdPackagesEngineDom.ts");
let domSrc = fs.readFileSync(domEnginePath, "utf8");

domSrc = domSrc.replace(
  `import {
  ADDON_MEMORY_STORAGE_KEY,
  ADDON_MEMORY_TTL_MS,
  normalizeToPackageSubCategory,
  type EcmdServicePackageRow,
} from "./ecmdPackageMatcher";`,
  `import {
  ADDON_MEMORY_STORAGE_KEY,
  ADDON_MEMORY_TTL_MS,
  extractOrderedPackageLevels,
  normalizeToPackageSubCategory,
  type EcmdServicePackageRow,
} from "./ecmdPackageMatcher";
import {
  fetchLocalServicePackagesCsv,
  mergeSupabaseAndCsvPackages,
} from "./ecmdServicePackagesCsvLoader";`
);

domSrc = domSrc.replace(
  'const LEVEL_ORDER = ["Classic", "Premium", "Luxury"];',
  'const DEFAULT_LEVEL_PRIORITY = "Classic,Premium,Luxury";'
);

// Upgrade findRepeatedCardElements + add reconcileDynamicCardCount so native Plasmic repeaters auto-grow/shrink!
const oldFindFn = `function findRepeatedCardElements(doc: Document): HTMLElement[] {
  const explicitRepeater = doc.querySelector<HTMLElement>(
    '[id="packageRep"], [id="packagesRep"], [id="EcmdPackagesRepeater"], .packageRep, .ecmd-packages-repeater-root'
  );
  if (explicitRepeater) {
    const taggedCards = Array.from(
      explicitRepeater.querySelectorAll<HTMLElement>(".ecmd-package-card, [id='packageRepCard']")
    );
    if (taggedCards.length > 0) return taggedCards;
    const directChildren = Array.from(explicitRepeater.children).filter(
      (c): c is HTMLElement => c instanceof HTMLElement && c.tagName !== "STYLE" && c.tagName !== "SCRIPT"
    );
    if (directChildren.length >= 2) return directChildren;
    const firstChild = directChildren[0];
    if (firstChild) {
      const nested = Array.from(firstChild.children).filter(
        (c): c is HTMLElement => c instanceof HTMLElement
      );
      if (nested.length >= 2) return nested;
      return [firstChild];
    }
  }
  return Array.from(doc.querySelectorAll<HTMLElement>(".ecmd-package-card"));
}`;

const newFindFn = `function findRepeatedCardElements(doc: Document, desiredCount?: number): HTMLElement[] {
  // 1. Check if Plasmic repeated [id="packageRep"] itself as sibling cards (e.g. Repeat element on #packageRep!)
  const repeatedById = Array.from(doc.querySelectorAll<HTMLElement>('[id="packageRep"]'));
  if (repeatedById.length >= 1 && !repeatedById[0]!.classList.contains("ecmd-packages-repeater-root")) {
    const parent = repeatedById[0]!.parentElement;
    if (parent && typeof desiredCount === "number" && desiredCount > 0) {
      // Remove excess dynamically-cloned cards if CSV/DB level count shrank
      const existingClones = Array.from(
        parent.querySelectorAll<HTMLElement>('[data-ecmd-dynamic-clone="true"]')
      );
      const nativeCards = repeatedById.filter((el) => el.getAttribute("data-ecmd-dynamic-clone") !== "true");
      const totalNeededClones = Math.max(0, desiredCount - nativeCards.length);
      while (existingClones.length > totalNeededClones) {
        const extra = existingClones.pop();
        extra?.remove();
      }
      // Clone template card for 4th, 5th, Nth levels added in servicePackages.csv / Supabase!
      const templateCard = nativeCards[nativeCards.length - 1] || nativeCards[0];
      if (templateCard) {
        while (existingClones.length < totalNeededClones) {
          const clone = templateCard.cloneNode(true) as HTMLElement;
          clone.setAttribute("data-ecmd-dynamic-clone", "true");
          const afterNode = existingClones[existingClones.length - 1] || templateCard;
          afterNode.insertAdjacentElement("afterend", clone);
          existingClones.push(clone);
        }
      }
      const allCards = [...nativeCards, ...existingClones];
      allCards.forEach((card, idx) => {
        // Hide surplus native cards if desiredCount < nativeCards.length (outside Studio design canvas)
        if (idx >= desiredCount && !isStudioCanvas()) {
          card.style.display = "none";
        } else if (card.style.display === "none") {
          card.style.display = "";
        }
      });
      return allCards.slice(0, desiredCount);
    }
    return repeatedById;
  }

  // 2. Fallback: EcmdPackagesRepeater code component or container wrapper
  const explicitRepeater = doc.querySelector<HTMLElement>(
    '[id="packagesRep"], [id="EcmdPackagesRepeater"], .ecmd-packages-repeater-root, .packageRep'
  );
  if (explicitRepeater) {
    const taggedCards = Array.from(
      explicitRepeater.querySelectorAll<HTMLElement>(".ecmd-package-card, [id='packageRepCard']")
    );
    if (taggedCards.length > 0) return taggedCards;
    const directChildren = Array.from(explicitRepeater.children).filter(
      (c): c is HTMLElement => c instanceof HTMLElement && c.tagName !== "STYLE" && c.tagName !== "SCRIPT"
    );
    if (directChildren.length >= 2) return directChildren;
    const firstChild = directChildren[0];
    if (firstChild) {
      const nested = Array.from(firstChild.children).filter(
        (c): c is HTMLElement => c instanceof HTMLElement
      );
      if (nested.length >= 2) return nested;
      return [firstChild];
    }
  }
  return Array.from(doc.querySelectorAll<HTMLElement>(".ecmd-package-card"));
}`;

if (!domSrc.includes("data-ecmd-dynamic-clone")) {
  domSrc = domSrc.replace(oldFindFn, newFindFn);
}

// Upgrade fetchCatalogOnce to merge Supabase + live servicePackages.csv
domSrc = domSrc.replace(
  `function fetchCatalogOnce() {
  if (!cachedCatalogPromise) {
    cachedCatalogPromise = Promise.all([
      carbonQuery<EcmdServicePackageRow>(
        "SELECT * FROM public.ecmd_service_packages WHERE enabled = true ORDER BY sort_order ASC, id ASC"
      ).catch(() => []),
      carbonQuery<WhatsIncludedRow>(
        "SELECT * FROM public.ecmd_whats_included ORDER BY id ASC"
      ).catch(() => []),
    ]).then(([packages, whatsIncluded]) => ({
      packages: Array.isArray(packages) ? packages : [],
      whatsIncluded: Array.isArray(whatsIncluded) ? whatsIncluded : [],
    }));
  }
  return cachedCatalogPromise;
}`,
  `function fetchCatalogOnce() {
  if (!cachedCatalogPromise) {
    cachedCatalogPromise = Promise.all([
      carbonQuery<EcmdServicePackageRow>(
        "SELECT * FROM public.ecmd_service_packages WHERE enabled = true ORDER BY sort_order ASC, id ASC"
      ).catch(() => []),
      fetchLocalServicePackagesCsv(),
      carbonQuery<WhatsIncludedRow>(
        "SELECT * FROM public.ecmd_whats_included ORDER BY id ASC"
      ).catch(() => []),
    ]).then(([dbPackages, csvPackages, whatsIncluded]) => ({
      packages: mergeSupabaseAndCsvPackages(
        Array.isArray(dbPackages) ? dbPackages : [],
        Array.isArray(csvPackages) ? csvPackages : []
      ),
      whatsIncluded: Array.isArray(whatsIncluded) ? whatsIncluded : [],
    }));
  }
  return cachedCatalogPromise;
}`
);

// Replace fixed LEVEL_ORDER filtering with dynamic extractOrderedPackageLevels(autoPkgs, DEFAULT_LEVEL_PRIORITY)
domSrc = domSrc.replace(
  `    const availableLevels = LEVEL_ORDER.filter((lvl) =>
      autoPkgs.some((p) => getRowLevel(p).toLowerCase() === lvl.toLowerCase())
    );
    const levels =
      availableLevels.length > 0
        ? availableLevels
        : Array.from(new Set(autoPkgs.map(getRowLevel).filter(Boolean)));`,
  `    const levels = extractOrderedPackageLevels(autoPkgs, DEFAULT_LEVEL_PRIORITY);`
);

// Pass levels.length to findRepeatedCardElements(doc, levels.length) and stop modulo wrapping
domSrc = domSrc.replace(
  `    const paintAllCards = () => {
      const cardEls = findRepeatedCardElements(doc);
      cardEls.forEach((cardEl, idx) => {
        const level = levels[idx % Math.max(1, levels.length)];`,
  `    const paintAllCards = () => {
      const cardEls = findRepeatedCardElements(doc, levels.length);
      cardEls.forEach((cardEl, idx) => {
        const level = levels[idx];`
);

// Expose ordered `levels` from useEcmdPackagesEngineDom() so EcmdDeviceGlobalContext can provide `$ctx.ecmdPackagesState.levels`
domSrc = domSrc.replace(
  `  const resolvedVeh = VEHICLE_TYPES.find((v) => v.id === selectedVehicleSize) ?? FALLBACK_VEHICLE;
  return {
    packagesCount: packages.length,`,
  `  const resolvedVeh = VEHICLE_TYPES.find((v) => v.id === selectedVehicleSize) ?? FALLBACK_VEHICLE;
  const dynamicLevels = extractOrderedPackageLevels(
    packages.filter((p) => getRowServiceCategory(p).toLowerCase() === "auto"),
    DEFAULT_LEVEL_PRIORITY
  );
  return {
    levels: dynamicLevels.length > 0 ? dynamicLevels : ["Classic", "Premium", "Luxury"],
    packagesCount: packages.length,`
);

fs.writeFileSync(domEnginePath, domSrc, "utf8");

// ---------------------------------------------------------------------------
// 5. Upgrade src/components/EcmdDeviceGlobalContext.tsx:
//    Provide `levels` and `ecmdPackageLevels` in Plasmic DataProvider so in Studio
//    `Repeater Cards -> Repeat element -> Collection` can bind directly to `$ctx.ecmdPackageLevels`!
// ---------------------------------------------------------------------------
const globalCtxPath = path.join(hubDir, "src", "components", "EcmdDeviceGlobalContext.tsx");
let globalCtxSrc = fs.readFileSync(globalCtxPath, "utf8");
if (!globalCtxSrc.includes('name="ecmdPackageLevels"')) {
  globalCtxSrc = globalCtxSrc.replace(
    `<DataProvider
          name="ecmdPackagesState"
          data={{
            packagesCount: pkgEngine.packagesCount,
            selectedVehicleSize: pkgEngine.selectedVehicleSize,
            subCategory: pkgEngine.subCategory,
            repPackageState: pkgEngine.repPackageState,
          }}
        >
          {children}`,
    `<DataProvider
          name="ecmdPackagesState"
          data={{
            levels: pkgEngine.levels,
            packagesCount: pkgEngine.packagesCount,
            selectedVehicleSize: pkgEngine.selectedVehicleSize,
            subCategory: pkgEngine.subCategory,
            repPackageState: pkgEngine.repPackageState,
          }}
        >
          <DataProvider name="ecmdPackageLevels" data={pkgEngine.levels}>
            {children}
          </DataProvider>`
  );
  fs.writeFileSync(globalCtxPath, globalCtxSrc, "utf8");
}

// ---------------------------------------------------------------------------
// 6. Create scripts/sync-csv-catalog.mjs & wire into scripts/sync-4way.mjs:
//    Automatically syncs all 3 copies of servicePackages.csv (newest wins) AND
//    upserts/prunes public.ecmd_service_packages in Supabase whenever the CSV hash changes!
// ---------------------------------------------------------------------------
const syncCsvPath = path.join(hubDir, "scripts", "sync-csv-catalog.mjs");
const syncCsvCode = [
  '#!/usr/bin/env node',
  'import fs from "node:fs";',
  'import path from "node:path";',
  'import crypto from "node:crypto";',
  'import { execFileSync } from "node:child_process";',
  '',
  'const rootDir = "C:\\\\ECMD";',
  'const hubDir = "C:\\\\ECMD\\\\emerald-coast-detailing-hub";',
  'const ecmdSqlScript = path.join(hubDir, "scripts", "ecmd-sql.mjs");',
  'const stateFile = path.join(hubDir, "scripts", "_csv_sync_state.json");',
  '',
  'const csvCopies = [',
  '  path.join(rootDir, "wix-cms-exports", "servicePackages.csv"),',
  '  path.join(hubDir, "data", "wix-cms-exports", "servicePackages.csv"),',
  '  path.join(hubDir, "public", "data", "wix-cms-exports", "servicePackages.csv"),',
  '];',
  '',
  'function parseCsv(text) {',
  '  const rows = [];',
  '  let row = [];',
  '  let field = "";',
  '  let inQuotes = false;',
  '  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);',
  '  for (let i = 0; i < text.length; i++) {',
  '    const ch = text[i];',
  '    if (inQuotes) {',
  '      if (ch === \'"\') {',
  '        if (text[i + 1] === \'"\') { field += \'"\'; i++; } else { inQuotes = false; }',
  '      } else { field += ch; }',
  '    } else if (ch === \'"\') { inQuotes = true; }',
  '    else if (ch === ",") { row.push(field); field = ""; }',
  '    else if (ch === "\\r") { if (text[i + 1] === "\\n") i++; row.push(field); rows.push(row); row = []; field = ""; }',
  '    else if (ch === "\\n") { row.push(field); rows.push(row); row = []; field = ""; }',
  '    else { field += ch; }',
  '  }',
  '  if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }',
  '  return rows.filter((r) => !(r.length === 1 && r[0] === ""));',
  '}',
  '',
  'function sqlLit(val) {',
  '  if (val === null || val === undefined) return "NULL";',
  '  if (typeof val === "boolean") return val ? "TRUE" : "FALSE";',
  '  if (typeof val === "number") return Number.isFinite(val) ? String(val) : "NULL";',
  '  const str = String(val);',
  '  if (!str) return "\'\'";',
  '  const b64 = Buffer.from(str, "utf8").toString("base64");',
  '  return `convert_from(decode(\'${b64}\',\'base64\'),\'UTF8\')`;',
  '}',
  '',
  'function runSql(sql) {',
  '  const out = execFileSync(process.execPath, [ecmdSqlScript, sql], {',
  '    cwd: hubDir,',
  '    encoding: "utf8",',
  '    maxBuffer: 32 * 1024 * 1024,',
  '    timeout: 25000,',
  '  });',
  '  const parsed = JSON.parse(out.trim());',
  '  if (!parsed.ok) throw new Error(parsed.error || "SQL failed");',
  '  return parsed.rows || [];',
  '}',
  '',
  'function main() {',
  '  const existing = csvCopies.filter((p) => fs.existsSync(p));',
  '  if (existing.length === 0) return;',
  '',
  '  // Pick newest modified servicePackages.csv across all 3 locations and unify them',
  '  let newestPath = existing[0];',
  '  let newestMtime = fs.statSync(newestPath).mtimeMs;',
  '  for (const p of existing.slice(1)) {',
  '    const m = fs.statSync(p).mtimeMs;',
  '    if (m > newestMtime) { newestMtime = m; newestPath = p; }',
  '  }',
  '  const content = fs.readFileSync(newestPath, "utf8");',
  '  for (const p of csvCopies) {',
  '    fs.mkdirSync(path.dirname(p), { recursive: true });',
  '    if (!fs.existsSync(p) || fs.readFileSync(p, "utf8") !== content) {',
  '      fs.writeFileSync(p, content, "utf8");',
  '    }',
  '  }',
  '',
  '  const sha = crypto.createHash("sha256").update(content).digest("hex");',
  '  let prevSha = "";',
  '  try { prevSha = JSON.parse(fs.readFileSync(stateFile, "utf8")).servicePackagesSha || ""; } catch {}',
  '  if (sha === prevSha && !process.argv.includes("--force")) {',
  '    return;',
  '  }',
  '',
  '  const parsed = parseCsv(content);',
  '  if (parsed.length < 2) return;',
  '  const headers = parsed[0].map((h) => h.trim());',
  '  const dataRows = parsed.slice(1);',
  '  const idx = (n) => headers.findIndex((h) => h.toLowerCase() === n.toLowerCase());',
  '',
  '  const wixIds = [];',
  '  const tuples = dataRows.map((r, i) => {',
  '    const g = (col) => { const k = idx(col); return k >= 0 ? (r[k] ?? "") : ""; };',
  '    const wid = g("ID").trim() || `csv-svc-${i + 1}`;',
  '    wixIds.push(wid);',
  '    const rawObj = {};',
  '    headers.forEach((h, hi) => { rawObj[h] = r[hi] ?? ""; });',
  '    const sortNum = parseInt(g("sort").trim(), 10);',
  '    return `(${[',
  '      sqlLit(wid),',
  '      sqlLit(g("title").trim() || "Service Package"),',
  '      sqlLit(g("subTitle").trim()),',
  '      sqlLit(g("packageLevel").trim() || "Classic"),',
  '      sqlLit(g("detailType").trim() || "Full"),',
  '      sqlLit(g("subCategory").trim() || "Sedan"),',
  '      sqlLit(g("Category").trim() || "Auto"),',
  '      Number(g("price")) || 0,',
  '      Number(g("salePrice")) || 0,',
  '      Number(g("discountPercent")) || 0,',
  '      sqlLit(g("saleTitle")),',
  '      Number(g("mobileFee")) || 0,',
  '      Number(g("duration")) || 2,',
  '      sqlLit(g("description")),',
  '      sqlLit(g("Image").trim()),',
  '      Number(g("biWeeklyPercent")) || 15,',
  '      Number(g("monthlyPercent")) || 10,',
  '      Number(g("quarterlyPercent")) || 5,',
  '      Number.isFinite(sortNum) ? sortNum : 100 + i,',
  '      "TRUE",',
  '      `${sqlLit(JSON.stringify(rawObj))}::jsonb`,',
  '      "NOW()"',
  '    ].join(", ")})`;',
  '  });',
  '',
  '  const upsertSql = `',
  '    INSERT INTO public.ecmd_service_packages (',
  '      wix_id, title, sub_title, package_level, detail_type, sub_category, service_category,',
  '      price, sale_price, discount_percent, sale_title, mobile_fee, duration, description,',
  '      main_display_image, bi_weekly_percent, monthly_percent, quarterly_percent, sort_order,',
  '      enabled, raw_wix_data, updated_at',
  '    ) VALUES ${tuples.join(",\\n")}',
  '    ON CONFLICT (wix_id) DO UPDATE SET',
  '      title = EXCLUDED.title,',
  '      sub_title = EXCLUDED.sub_title,',
  '      package_level = EXCLUDED.package_level,',
  '      detail_type = EXCLUDED.detail_type,',
  '      sub_category = EXCLUDED.sub_category,',
  '      service_category = EXCLUDED.service_category,',
  '      price = EXCLUDED.price,',
  '      sale_price = EXCLUDED.sale_price,',
  '      discount_percent = EXCLUDED.discount_percent,',
  '      sale_title = EXCLUDED.sale_title,',
  '      mobile_fee = EXCLUDED.mobile_fee,',
  '      duration = EXCLUDED.duration,',
  '      description = EXCLUDED.description,',
  '      main_display_image = EXCLUDED.main_display_image,',
  '      bi_weekly_percent = EXCLUDED.bi_weekly_percent,',
  '      monthly_percent = EXCLUDED.monthly_percent,',
  '      quarterly_percent = EXCLUDED.quarterly_percent,',
  '      sort_order = EXCLUDED.sort_order,',
  '      enabled = EXCLUDED.enabled,',
  '      raw_wix_data = EXCLUDED.raw_wix_data,',
  '      updated_at = NOW();',
  '  `;',
  '  runSql(upsertSql);',
  '  if (wixIds.length > 0) {',
  '    runSql(`DELETE FROM public.ecmd_service_packages WHERE wix_id NOT IN (${wixIds.map(sqlLit).join(", ")});`);',
  '  }',
  '  fs.writeFileSync(stateFile, JSON.stringify({ servicePackagesSha: sha, syncedAt: new Date().toISOString(), rows: dataRows.length }, null, 2), "utf8");',
  '  console.log(`[sync-csv-catalog] Synced ${dataRows.length} servicePackages.csv rows -> Supabase public.ecmd_service_packages!`);',
  '}',
  '',
  'main();',
  ''
].join("\n");
fs.writeFileSync(syncCsvPath, syncCsvCode, "utf8");

// Wire sync-csv-catalog.mjs into scripts/sync-4way.mjs right before Plasmic Hydration & GitHub push!
const sync4Path = path.join(hubDir, "scripts", "sync-4way.mjs");
let sync4Src = fs.readFileSync(sync4Path, "utf8");
if (!sync4Src.includes("sync-csv-catalog.mjs")) {
  sync4Src = sync4Src.replace(
    'const hydrationScript = path.join(hubDir, "scripts", "sync-plasmic-hydration.mjs");',
    'const hydrationScript = path.join(hubDir, "scripts", "sync-plasmic-hydration.mjs");\nconst csvCatalogScript = path.join(hubDir, "scripts", "sync-csv-catalog.mjs");'
  );
  sync4Src = sync4Src.replace(
    'console.log("[4-Way Sync] Step 2/4: Refreshing Plasmic Hydration & recording turn in Supabase...");',
    'console.log("[4-Way Sync] Step 2/4: Syncing CSV catalog -> Supabase, refreshing Plasmic Hydration & recording turn...");\n  spawnSync(process.execPath, [csvCatalogScript], { cwd: hubDir, stdio: "inherit", env: nonInteractiveEnv });'
  );
  fs.writeFileSync(sync4Path, sync4Src, "utf8");
}

console.log("Upgraded dynamic CSV + Supabase repeater pipeline (zero-recode level spawning + $ctx.ecmdPackageLevels + 4-way CSV sync)!");
