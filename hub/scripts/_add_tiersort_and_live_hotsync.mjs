import fs from "node:fs";
import path from "node:path";

const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";
const csvPath = path.join(hubDir, "public", "data", "wix-cms-exports", "servicePackages.csv");

function parseRfc4180(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  const clean = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') { field += '"'; i++; } else { inQuotes = false; }
      } else { field += ch; }
    } else if (ch === '"') { inQuotes = true; }
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\r") { if (clean[i + 1] === "\n") i++; row.push(field); rows.push(row); row = []; field = ""; }
    else if (ch === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else { field += ch; }
  }
  if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }
  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}

function serializeRfc4180(headers, rows) {
  const esc = (val) => {
    const s = val == null ? "" : String(val);
    return s.length > 0 ? `"${s.replace(/"/g, '""')}"` : "";
  };
  const headerLine = headers.map((h) => `"${String(h).replace(/"/g, '""')}"`).join(",");
  const bodyLines = rows.map((r) => headers.map((_, idx) => esc(r[idx] ?? "")).join(","));
  return [headerLine, ...bodyLines].join("\r\n") + "\r\n";
}

// ---------------------------------------------------------------------------
// 1. Add `tierSort` column right after `packageLevel` in servicePackages.csv
//    Classic = 1, Premium = 2, Luxury = 3 (any other existing tier = 4+)
// ---------------------------------------------------------------------------
const parsedCsv = parseRfc4180(fs.readFileSync(csvPath, "utf8"));
let csvHeaders = parsedCsv[0];
let csvRows = parsedCsv.slice(1);

const pkgLvlIdx = csvHeaders.findIndex((h) => h.toLowerCase() === "packagelevel");
let tierSortIdx = csvHeaders.findIndex((h) => h.toLowerCase() === "tiersort");

const defaultTierRank = (lvl) => {
  const k = String(lvl || "").trim().toLowerCase();
  if (k === "classic") return "1";
  if (k === "premium") return "2";
  if (k === "luxury") return "3";
  return "4";
};

if (tierSortIdx === -1) {
  const insertAt = pkgLvlIdx >= 0 ? pkgLvlIdx + 1 : csvHeaders.length;
  csvHeaders = [...csvHeaders.slice(0, insertAt), "tierSort", ...csvHeaders.slice(insertAt)];
  csvRows = csvRows.map((r) => {
    const lvl = pkgLvlIdx >= 0 ? r[pkgLvlIdx] : "";
    return [...r.slice(0, insertAt), defaultTierRank(lvl), ...r.slice(insertAt)];
  });
  fs.writeFileSync(csvPath, serializeRfc4180(csvHeaders, csvRows), "utf8");
  console.log("Added tierSort column (Classic=1, Premium=2, Luxury=3) to servicePackages.csv!");
} else {
  csvRows = csvRows.map((r) => {
    const copy = [...r];
    if (!String(copy[tierSortIdx] || "").trim()) {
      copy[tierSortIdx] = defaultTierRank(pkgLvlIdx >= 0 ? copy[pkgLvlIdx] : "");
    }
    return copy;
  });
  fs.writeFileSync(csvPath, serializeRfc4180(csvHeaders, csvRows), "utf8");
}

// ---------------------------------------------------------------------------
// 2. Update scripts/sync-csv-catalog.mjs to create & sync `tier_sort` in Supabase
// ---------------------------------------------------------------------------
const syncCsvPath = path.join(hubDir, "scripts", "sync-csv-catalog.mjs");
let syncCsvCode = fs.readFileSync(syncCsvPath, "utf8");
if (!syncCsvCode.includes("tier_sort")) {
  syncCsvCode = syncCsvCode.replace(
    "const wixIds = [];",
    `await runSqlHttp("ALTER TABLE public.ecmd_service_packages ADD COLUMN IF NOT EXISTS tier_sort INTEGER;");\n  const wixIds = [];`
  );
  syncCsvCode = syncCsvCode.replace(
    'const sortNum = parseInt(g("sort").trim(), 10);',
    `const sortNum = parseInt(g("sort").trim(), 10);\n    const rawTierSort = parseInt(g("tierSort").trim(), 10);\n    const lvlLower = g("packageLevel").trim().toLowerCase();\n    const fallbackTier = lvlLower === "classic" ? 1 : lvlLower === "premium" ? 2 : lvlLower === "luxury" ? 3 : 4;\n    const tierSortNum = Number.isFinite(rawTierSort) ? rawTierSort : fallbackTier;`
  );
  syncCsvCode = syncCsvCode.replace(
    "Number.isFinite(sortNum) ? sortNum : 100 + i,",
    "Number.isFinite(sortNum) ? sortNum : 100 + i,\n      tierSortNum,"
  );
  syncCsvCode = syncCsvCode.replace(
    "main_display_image, bi_weekly_percent, monthly_percent, quarterly_percent, sort_order,",
    "main_display_image, bi_weekly_percent, monthly_percent, quarterly_percent, sort_order, tier_sort,"
  );
  syncCsvCode = syncCsvCode.replace(
    "sort_order = EXCLUDED.sort_order,",
    "sort_order = EXCLUDED.sort_order,\n        tier_sort = EXCLUDED.tier_sort,"
  );
  fs.writeFileSync(syncCsvPath, syncCsvCode, "utf8");
}

// ---------------------------------------------------------------------------
// 3. Update scripts/cms-dev-api.mjs + cms-dev-api.d.mts to broadcast Vite WebSocket
//    `ecmd:cms-updated` to ALL open tabs & cross-port Studio iframes on every save!
// ---------------------------------------------------------------------------
const cmsApiPath = path.join(hubDir, "scripts", "cms-dev-api.mjs");
let cmsApiSrc = fs.readFileSync(cmsApiPath, "utf8");
cmsApiSrc = cmsApiSrc.replace(
  "export function attachEcmdCmsMiddleware(middlewares) {",
  "export function attachEcmdCmsMiddleware(middlewares, viteServer) {"
);
if (!cmsApiSrc.includes("ecmd:cms-updated")) {
  cmsApiSrc = cmsApiSrc.replace(
    "res.end(JSON.stringify({\n              ok: true,",
    `try { viteServer?.ws?.send({ type: "custom", event: "ecmd:cms-updated", data: { file: safeName, ts: Date.now() } }); } catch {}\n            res.end(JSON.stringify({\n              ok: true,`
  );
}
fs.writeFileSync(cmsApiPath, cmsApiSrc, "utf8");

fs.writeFileSync(
  path.join(hubDir, "scripts", "cms-dev-api.d.mts"),
  'export function parseRfc4180(text: string): string[][];\nexport function serializeRfc4180(headers: string[], rows: string[][]): string;\nexport function attachEcmdCmsMiddleware(middlewares: { use: (route: string, fn: (req: any, res: any, next?: any) => void) => void }, viteServer?: any): void;\n',
  "utf8"
);
fs.writeFileSync(
  path.join(hubDir, "src", "cms-dev-api.d.ts"),
  'declare module "*/scripts/cms-dev-api.mjs" {\n  export function attachEcmdCmsMiddleware(middlewares: any, viteServer?: any): void;\n}\ndeclare module "./scripts/cms-dev-api.mjs" {\n  export function attachEcmdCmsMiddleware(middlewares: any, viteServer?: any): void;\n}\n',
  "utf8"
);

const viteCfgPath = path.join(hubDir, "vite.config.ts");
let viteCfgSrc = fs.readFileSync(viteCfgPath, "utf8");
viteCfgSrc = viteCfgSrc.replace(
  "attachEcmdCmsMiddleware(server.middlewares);",
  "attachEcmdCmsMiddleware(server.middlewares, server);"
);
fs.writeFileSync(viteCfgPath, viteCfgSrc, "utf8");

// ---------------------------------------------------------------------------
// 4. Update src/lib/ecmdPackageMatcher.ts & src/lib/ecmdServicePackagesCsvLoader.ts:
//    - Add `tier_sort` / `tierSort` to EcmdServicePackageRow
//    - Sort package levels STRICTLY by `tier_sort` / `tierSort` ASC first!
//    - Add shared live-sync event bus (`subscribeToEcmdCmsUpdates` + `broadcastEcmdCmsUpdate`)
// ---------------------------------------------------------------------------
const matcherPath = path.join(hubDir, "src", "lib", "ecmdPackageMatcher.ts");
let matcherSrc = fs.readFileSync(matcherPath, "utf8");
if (!matcherSrc.includes("tier_sort?:")) {
  matcherSrc = matcherSrc.replace(
    "sort_order?: number | string | null;",
    "tier_sort?: number | string | null;\n  tierSort?: number | string | null;\n  sort_order?: number | string | null;"
  );
}

// Replace extractOrderedPackageLevels so `tier_sort` / `tierSort` (1, 2, 3, 4...) is the primary sort key!
const oldExtractFn = /export function extractOrderedPackageLevels\([\s\S]*?\n\}/;
const newExtractFn = [
  "export function extractOrderedPackageLevels(",
  "  packages: EcmdServicePackageRow[],",
  '  levelOrder = "Classic,Premium,Luxury"',
  "): string[] {",
  "  if (!Array.isArray(packages) || packages.length === 0) return [];",
  "  const preferredOrder = parsePackageLevelOrder(levelOrder);",
  "  const preferredMap = new Map<string, number>();",
  "  preferredOrder.forEach((lvl, idx) => preferredMap.set(lvl.toLowerCase(), idx + 1));",
  "  const seen = new Map<string, { label: string; minTierSort: number; minRowSort: number }>();",
  "  for (const row of packages) {",
  '    const rawLevel = String(row.package_level ?? row.packageLevel ?? "").trim();',
  "    if (!rawLevel) continue;",
  "    const key = rawLevel.toLowerCase();",
  "    const rawTier = row.tier_sort ?? row.tierSort;",
  '    const parsedTier = rawTier !== null && rawTier !== undefined && String(rawTier).trim() !== "" ? Number(rawTier) : NaN;',
  "    const rowSort = Number(row.sort_order ?? row.sort ?? 999);",
  "    const effectiveTier = Number.isFinite(parsedTier)",
  "      ? parsedTier",
  "      : (preferredMap.get(key) ?? 999);",
  "    const existing = seen.get(key);",
  "    if (!existing) {",
  "      seen.set(key, {",
  "        label: rawLevel,",
  "        minTierSort: effectiveTier,",
  "        minRowSort: Number.isFinite(rowSort) ? rowSort : 999,",
  "      });",
  "    } else {",
  "      if (effectiveTier < existing.minTierSort) existing.minTierSort = effectiveTier;",
  "      if (Number.isFinite(rowSort) && rowSort < existing.minRowSort) existing.minRowSort = rowSort;",
  "    }",
  "  }",
  "  return Array.from(seen.values())",
  "    .sort((a, b) => {",
  "      if (a.minTierSort !== b.minTierSort) return a.minTierSort - b.minTierSort;",
  "      if (a.minRowSort !== b.minRowSort) return a.minRowSort - b.minRowSort;",
  "      return a.label.localeCompare(b.label);",
  "    })",
  "    .map((val) => val.label);",
  "}",
].join("\n");
matcherSrc = matcherSrc.replace(oldExtractFn, newExtractFn);
fs.writeFileSync(matcherPath, matcherSrc, "utf8");

// Update src/lib/ecmdServicePackagesCsvLoader.ts with `tierSort`, cache-busted fetch, and live BroadcastChannel + Vite HMR listener
const loaderPath = path.join(hubDir, "src", "lib", "ecmdServicePackagesCsvLoader.ts");
const loaderCode = [
  'import type { EcmdServicePackageRow } from "./ecmdPackageMatcher";',
  '',
  'export const ECMD_CMS_SYNC_CHANNEL = "ecmd-cms-live-sync";',
  'export const ECMD_CMS_STORAGE_PING = "ecmd_cms_last_sync_ts";',
  '',
  'export function broadcastEcmdCmsUpdate(file = "servicePackages.csv"): void {',
  '  if (typeof window === "undefined") return;',
  '  const payload = { file, ts: Date.now() };',
  '  try {',
  '    if (typeof BroadcastChannel !== "undefined") {',
  '      const bc = new BroadcastChannel(ECMD_CMS_SYNC_CHANNEL);',
  '      bc.postMessage(payload);',
  '      bc.close();',
  '    }',
  '  } catch {}',
  '  try {',
  '    window.localStorage.setItem(ECMD_CMS_STORAGE_PING, JSON.stringify(payload));',
  '  } catch {}',
  '  window.dispatchEvent(new CustomEvent("ecmd-cms-updated", { detail: payload }));',
  '}',
  '',
  'export function subscribeToEcmdCmsUpdates(onUpdate: () => void): () => void {',
  '  if (typeof window === "undefined") return () => {};',
  '  let bc: BroadcastChannel | null = null;',
  '  try {',
  '    if (typeof BroadcastChannel !== "undefined") {',
  '      bc = new BroadcastChannel(ECMD_CMS_SYNC_CHANNEL);',
  '      bc.onmessage = () => onUpdate();',
  '    }',
  '  } catch {}',
  '  const onStorage = (e: StorageEvent) => {',
  '    if (e.key === ECMD_CMS_STORAGE_PING) onUpdate();',
  '  };',
  '  const onDomEvent = () => onUpdate();',
  '  window.addEventListener("storage", onStorage);',
  '  window.addEventListener("ecmd-cms-updated", onDomEvent);',
  '  // Also hook Vite dev WebSocket custom event so cross-origin Studio iframes hot-reload without F5!',
  '  const hot = (import.meta as any).hot;',
  '  if (hot && typeof hot.on === "function") {',
  '    hot.on("ecmd:cms-updated", onDomEvent);',
  '  }',
  '  return () => {',
  '    try { bc?.close(); } catch {}',
  '    window.removeEventListener("storage", onStorage);',
  '    window.removeEventListener("ecmd-cms-updated", onDomEvent);',
  '    if (hot && typeof hot.off === "function") {',
  '      hot.off("ecmd:cms-updated", onDomEvent);',
  '    }',
  '  };',
  '}',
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
  'export async function fetchLocalServicePackagesCsv(): Promise<EcmdServicePackageRow[]> {',
  '  if (typeof window === "undefined" || typeof fetch !== "function") return [];',
  '  try {',
  '    const res = await fetch(`/data/wix-cms-exports/servicePackages.csv?_=${Date.now()}`, {',
  '      cache: "no-store",',
  '    });',
  '    if (!res.ok) return [];',
  '    const text = await res.text();',
  '    if (!text || text.trim().startsWith("<")) return [];',
  '    const parsed = parseRfc4180Csv(text);',
  '    if (parsed.length < 2) return [];',
  '    const headers = parsed[0]!.map((h) => h.trim());',
  '    const idxOf = (name: string) => headers.findIndex((h) => h.toLowerCase() === name.toLowerCase());',
  '',
  '    const iId = idxOf("ID");',
  '    const iTitle = idxOf("title");',
  '    const iSubTitle = idxOf("subTitle");',
  '    const iLevel = idxOf("packageLevel");',
  '    const iTierSort = idxOf("tierSort");',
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
  '      const tierNum = parseInt(get(iTierSort).trim(), 10);',
  '      const lvlKey = level.toLowerCase();',
  '      const defaultTier = lvlKey === "classic" ? 1 : lvlKey === "premium" ? 2 : lvlKey === "luxury" ? 3 : 4;',
  '      out.push({',
  '        wix_id: get(iId).trim() || `csv-pkg-${r}`,',
  '        title: get(iTitle).trim() || `${level} Detail`,',
  '        sub_title: get(iSubTitle).trim(),',
  '        package_level: level,',
  '        tier_sort: Number.isFinite(tierNum) ? tierNum : defaultTier,',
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
  ' * When local CSV rows are available, treat CSV as the authoritative active row set',
  ' * (so deleted rows in /cms disappear immediately and edited tierSort/prices win immediately),',
  ' * while enriching any DB-only fields when IDs match.',
  ' */',
  'export function mergeSupabaseAndCsvPackages(',
  '  dbRows: EcmdServicePackageRow[],',
  '  csvRows: EcmdServicePackageRow[]',
  '): EcmdServicePackageRow[] {',
  '  if (csvRows.length === 0) return dbRows;',
  '  const dbMap = new Map<string, EcmdServicePackageRow>();',
  '  dbRows.forEach((r) => {',
  '    const wid = String(r.wix_id ?? r._id ?? "").trim();',
  '    if (wid) dbMap.set(wid, r);',
  '  });',
  '  return csvRows',
  '    .map((r) => {',
  '      const wid = String(r.wix_id ?? "").trim();',
  '      const dbMatch = wid ? dbMap.get(wid) : undefined;',
  '      return dbMatch ? { ...dbMatch, ...r } : r;',
  '    })',
  '    .sort((a, b) => {',
  '      const ta = Number(a.tier_sort ?? a.tierSort ?? 999);',
  '      const tb = Number(b.tier_sort ?? b.tierSort ?? 999);',
  '      if (ta !== tb) return ta - tb;',
  '      const sa = Number(a.sort_order ?? a.sort ?? 999);',
  '      const sb = Number(b.sort_order ?? b.sort ?? 999);',
  '      return sa - sb;',
  '    });',
  '}',
  ''
].join("\n");
fs.writeFileSync(loaderPath, loaderCode, "utf8");

// ---------------------------------------------------------------------------
// 5. Upgrade src/lib/ecmdPackagesEngineDom.ts:
//    - Hot-reload without F5 whenever /cms saves (`subscribeToEcmdCmsUpdates`)
//    - Fix per-artboard card grouping (exclude outer wrapper boxes that contain nested #packageRep cards
//      and assign index 0..N-1 per parent stack so Classic=1 is ALWAYS card 1 on every artboard!)
// ---------------------------------------------------------------------------
const domPath = path.join(hubDir, "src", "lib", "ecmdPackagesEngineDom.ts");
let domSrc = fs.readFileSync(domPath, "utf8");

domSrc = domSrc.replace(
  `import {
  fetchLocalServicePackagesCsv,
  mergeSupabaseAndCsvPackages,
} from "./ecmdServicePackagesCsvLoader";`,
  `import {
  fetchLocalServicePackagesCsv,
  mergeSupabaseAndCsvPackages,
  subscribeToEcmdCmsUpdates,
} from "./ecmdServicePackagesCsvLoader";`
);

// Replace findRepeatedCardElements with findRepeatedCardGroups (returns HTMLElement[][] — one ordered card list per artboard/repeater stack!)
domSrc = domSrc.replace(
  /function findRepeatedCardElements\([\s\S]*?\n\}/,
  [
    "function findRepeatedCardGroups(doc: Document, desiredCount?: number): HTMLElement[][] {",
    '  // Exclude any outer wrapper [id="packageRep"] that itself contains inner [id="packageRep"] cards!',
    '  const allPkgRepNodes = Array.from(doc.querySelectorAll<HTMLElement>(\'[id="packageRep"]\')).filter(',
    '    (el) => !el.classList.contains("ecmd-packages-repeater-root") && !el.querySelector(\'[id="packageRep"]\')',
    "  );",
    "  if (allPkgRepNodes.length >= 1) {",
    "    const byParent = new Map<HTMLElement, HTMLElement[]>();",
    "    for (const card of allPkgRepNodes) {",
    "      const parent = card.parentElement;",
    "      if (!parent) continue;",
    "      const list = byParent.get(parent) || [];",
    "      list.push(card);",
    "      byParent.set(parent, list);",
    "    }",
    "    const groups: HTMLElement[][] = [];",
    "    for (const [parent, cardsInGroup] of byParent.entries()) {",
    '      if (typeof desiredCount === "number" && desiredCount > 0) {',
    '        const existingClones = cardsInGroup.filter((el) => el.getAttribute("data-ecmd-dynamic-clone") === "true");',
    '        const nativeCards = cardsInGroup.filter((el) => el.getAttribute("data-ecmd-dynamic-clone") !== "true");',
    "        const neededClones = Math.max(0, desiredCount - nativeCards.length);",
    "        while (existingClones.length > neededClones) {",
    "          existingClones.pop()?.remove();",
    "        }",
    "        const templateCard = nativeCards[nativeCards.length - 1] || nativeCards[0];",
    "        if (templateCard) {",
    "          while (existingClones.length < neededClones) {",
    "            const clone = templateCard.cloneNode(true) as HTMLElement;",
    '            clone.setAttribute("data-ecmd-dynamic-clone", "true");',
    "            const afterNode = existingClones[existingClones.length - 1] || templateCard;",
    '            afterNode.insertAdjacentElement("afterend", clone);',
    "            existingClones.push(clone);",
    "          }",
    "        }",
    "        const combined = [...nativeCards, ...existingClones];",
    "        combined.forEach((c, idx) => {",
    "          if (idx >= desiredCount) c.style.display = \"none\";",
    '          else if (c.style.display === "none") c.style.display = "";',
    "        });",
    "        groups.push(combined.slice(0, desiredCount));",
    "      } else {",
    "        void parent;",
    "        groups.push(cardsInGroup);",
    "      }",
    "    }",
    "    if (groups.length > 0) return groups;",
    "  }",
    '  const fallbackCards = Array.from(doc.querySelectorAll<HTMLElement>(".ecmd-package-card"));',
    "  return fallbackCards.length > 0 ? [fallbackCards] : [];",
    "}",
  ].join("\n")
);

// Allow force-refreshing fetchCatalogOnce when /cms saves
domSrc = domSrc.replace(
  "function fetchCatalogOnce() {\n  if (!cachedCatalogPromise) {",
  "function fetchCatalogOnce(forceRefresh = false) {\n  if (forceRefresh) cachedCatalogPromise = null;\n  if (!cachedCatalogPromise) {"
);

// Subscribe to live /cms saves inside useEcmdPackagesEngineDom so tabs & Studio iframes hot-update without F5!
domSrc = domSrc.replace(
  `  useEffect(() => {
    let alive = true;
    fetchCatalogOnce().then(({ packages: pkgs, whatsIncluded: wi }) => {
      if (!alive) return;
      if (pkgs.length > 0) setPackages(pkgs);
      if (wi.length > 0) setWhatsIncluded(wi);
    });
    return () => {
      alive = false;
    };
  }, []);`,
  `  useEffect(() => {
    let alive = true;
    const load = (force = false) => {
      fetchCatalogOnce(force).then(({ packages: pkgs, whatsIncluded: wi }) => {
        if (!alive) return;
        setPackages(pkgs);
        if (wi.length > 0) setWhatsIncluded(wi);
      });
    };
    load(false);
    const unsub = subscribeToEcmdCmsUpdates(() => load(true));
    return () => {
      alive = false;
      unsub();
    };
  }, []);`
);

// Update paintAllCards to iterate over each artboard's card group cleanly (idx 0 = tierSort 1 = Classic!)
domSrc = domSrc.replace(
  `    const paintAllCards = () => {
      const cardEls = findRepeatedCardElements(doc, levels.length);
      cardEls.forEach((cardEl, idx) => {`,
  `    const paintAllCards = () => {
      const cardGroups = findRepeatedCardGroups(doc, levels.length);
      cardGroups.forEach((cardEls) => {
        cardEls.forEach((cardEl, idx) => {`
);

// Close the extra cardGroups.forEach brace right before `};` of paintAllCards
domSrc = domSrc.replace(
  `        queryCardNodes(cardEl, ["packageRepCartButton", "addToCartBtn"]).forEach((el) =>
          syncSteelButtonVisual(el, { fallbackLabel: "Add to Cart" })
        );
      });
    };`,
  `        queryCardNodes(cardEl, ["packageRepCartButton", "addToCartBtn"]).forEach((el) =>
          syncSteelButtonVisual(el, { fallbackLabel: "Add to Cart" })
        );
        });
      });
    };`
);

fs.writeFileSync(domPath, domSrc, "utf8");

// ---------------------------------------------------------------------------
// 6. Wire zero-F5 subscription into EcmdPackagesRepeater.tsx + broadcast from CmsStudio.tsx
//    + auto-fill `tierSort` (max + 1, e.g. 4) when scaffolding a new tier in CmsStudio.tsx!
// ---------------------------------------------------------------------------
const repPath = path.join(hubDir, "src", "components", "EcmdPackagesRepeater.tsx");
let repSrc = fs.readFileSync(repPath, "utf8");
if (!repSrc.includes("subscribeToEcmdCmsUpdates")) {
  repSrc = repSrc.replace(
    'import { fetchLocalServicePackagesCsv, mergeSupabaseAndCsvPackages } from "../lib/ecmdServicePackagesCsvLoader";',
    'import { fetchLocalServicePackagesCsv, mergeSupabaseAndCsvPackages, subscribeToEcmdCmsUpdates } from "../lib/ecmdServicePackagesCsvLoader";'
  );
  repSrc = repSrc.replace(
    "fetchPackages();\n    setAddOnsMap(loadSavedAddOnsMap());",
    "fetchPackages();\n    const unsubCms = subscribeToEcmdCmsUpdates(() => fetchPackages());\n    setAddOnsMap(loadSavedAddOnsMap());"
  );
  repSrc = repSrc.replace(
    "return () => {\n      cancelled = true;",
    "return () => {\n      cancelled = true;\n      unsubCms();"
  );
  fs.writeFileSync(repPath, repSrc, "utf8");
}

const cmsStudioPath = path.join(hubDir, "src", "pages", "CmsStudio.tsx");
let cmsStudioSrc = fs.readFileSync(cmsStudioPath, "utf8");
if (!cmsStudioSrc.includes("broadcastEcmdCmsUpdate")) {
  cmsStudioSrc =
    'import { broadcastEcmdCmsUpdate } from "../lib/ecmdServicePackagesCsvLoader";\n' +
    cmsStudioSrc;
}
if (!cmsStudioSrc.includes('setCol("tierSort"')) {
  cmsStudioSrc = cmsStudioSrc.replace(
    "const baseSort = rows.length + 40;",
    `const tierSortCol = colIdx("tierSort");\n    const maxExistingTierSort = tierSortCol >= 0 ? rows.reduce((mx, r) => Math.max(mx, Number(r[tierSortCol]) || 0), 0) : uniqueLevels.length;\n    const nextTierSortVal = String(maxExistingTierSort + 1);\n    const baseSort = rows.length + 40;`
  );
  cmsStudioSrc = cmsStudioSrc.replace(
    'setCol("packageLevel", tier);',
    'setCol("packageLevel", tier);\n        setCol("tierSort", nextTierSortVal);'
  );
}
if (!cmsStudioSrc.includes("broadcastEcmdCmsUpdate(activeFile)")) {
  cmsStudioSrc = cmsStudioSrc.replace(
    "setDirty(false);",
    "setDirty(false);\n        broadcastEcmdCmsUpdate(activeFile);"
  );
}
fs.writeFileSync(cmsStudioPath, cmsStudioSrc, "utf8");

console.log("Installed tierSort (1, 2, 3, 4...), per-artboard card order fix, and zero-F5 live BroadcastChannel + Vite WS hot-sync!");
