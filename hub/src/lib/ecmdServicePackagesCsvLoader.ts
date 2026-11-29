import type { EcmdServicePackageRow } from "./ecmdPackageMatcher";

export const ECMD_CMS_SYNC_CHANNEL = "ecmd-cms-live-sync";
export const ECMD_CMS_STORAGE_PING = "ecmd_cms_last_sync_ts";

export function broadcastEcmdCmsUpdate(file = "servicePackages.csv"): void {
  if (typeof window === "undefined") return;
  const payload = { file, ts: Date.now() };
  try {
    if (typeof BroadcastChannel !== "undefined") {
      const bc = new BroadcastChannel(ECMD_CMS_SYNC_CHANNEL);
      bc.postMessage(payload);
      bc.close();
    }
  } catch {}
  try {
    window.localStorage.setItem(ECMD_CMS_STORAGE_PING, JSON.stringify(payload));
  } catch {}
  window.dispatchEvent(new CustomEvent("ecmd-cms-updated", { detail: payload }));
}

export function subscribeToEcmdCmsUpdates(onUpdate: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  let bc: BroadcastChannel | null = null;
  try {
    if (typeof BroadcastChannel !== "undefined") {
      bc = new BroadcastChannel(ECMD_CMS_SYNC_CHANNEL);
      bc.onmessage = () => onUpdate();
    }
  } catch {}
  const onStorage = (e: StorageEvent) => {
    if (e.key === ECMD_CMS_STORAGE_PING) onUpdate();
  };
  const onDomEvent = () => onUpdate();
  window.addEventListener("storage", onStorage);
  window.addEventListener("ecmd-cms-updated", onDomEvent);
  // Also hook Vite dev WebSocket custom event so cross-origin Studio iframes hot-reload without F5!
  const hot = (import.meta as any).hot;
  if (hot && typeof hot.on === "function") {
    hot.on("ecmd:cms-updated", onDomEvent);
  }
  return () => {
    try { bc?.close(); } catch {}
    window.removeEventListener("storage", onStorage);
    window.removeEventListener("ecmd-cms-updated", onDomEvent);
    if (hot && typeof hot.off === "function") {
      hot.off("ecmd:cms-updated", onDomEvent);
    }
  };
}

export function parseRfc4180Csv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const clean = text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i]!;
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

export async function fetchLocalServicePackagesCsv(): Promise<EcmdServicePackageRow[]> {
  if (typeof window === "undefined" || typeof fetch !== "function") return [];
  try {
    const res = await fetch(`/data/wix-cms-exports/servicePackages.csv?_=${Date.now()}`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const text = await res.text();
    if (!text || text.trim().startsWith("<")) return [];
    const parsed = parseRfc4180Csv(text);
    if (parsed.length < 2) return [];
    const headers = parsed[0]!.map((h) => h.trim());
    const idxOf = (name: string) => headers.findIndex((h) => h.toLowerCase() === name.toLowerCase());

    const iId = idxOf("ID");
    const iTitle = idxOf("title");
    const iSubTitle = idxOf("subTitle");
    const iLevel = idxOf("packageLevel");
    const iTierSort = idxOf("tierSort");
    const iDetailType = idxOf("detailType");
    const iSubCat = idxOf("subCategory");
    const iCat = idxOf("Category");
    const iPrice = idxOf("price");
    const iSalePrice = idxOf("salePrice");
    const iSaleTitle = idxOf("saleTitle");
    const iDesc = idxOf("description");
    const iDur = idxOf("duration");
    const iDisc = idxOf("discountPercent");
    const iMobFee = idxOf("mobileFee");
    const iBiW = idxOf("biWeeklyPercent");
    const iMon = idxOf("monthlyPercent");
    const iQtr = idxOf("quarterlyPercent");
    const iSort = idxOf("sort");
    const iImg = idxOf("Image");
    const iEnabled = idxOf("enabled");

    const out: EcmdServicePackageRow[] = [];
    for (let r = 1; r < parsed.length; r++) {
      const row = parsed[r]!;
      const get = (idx: number) => (idx >= 0 && idx < row.length ? row[idx] ?? "" : "");
      const rawEnabled = get(iEnabled).trim().toLowerCase();
      if (rawEnabled === "false" || rawEnabled === "0" || rawEnabled === "no") continue;
      const level = get(iLevel).trim();
      if (!level) continue;
      const sortNum = parseInt(get(iSort).trim(), 10);
      const tierNum = parseInt(get(iTierSort).trim(), 10);
      const lvlKey = level.toLowerCase();
      const defaultTier = lvlKey === "classic" ? 1 : lvlKey === "premium" ? 2 : lvlKey === "luxury" ? 3 : 4;
      out.push({
        wix_id: get(iId).trim() || `csv-pkg-${r}`,
        title: get(iTitle).trim() || `${level} Detail`,
        sub_title: get(iSubTitle).trim(),
        package_level: level,
        tier_sort: Number.isFinite(tierNum) ? tierNum : defaultTier,
        detail_type: get(iDetailType).trim() || "Full",
        sub_category: get(iSubCat).trim() || "Sedan",
        service_category: get(iCat).trim() || "Auto",
        price: Number(get(iPrice)) || 0,
        sale_price: Number(get(iSalePrice)) || 0,
        sale_title: get(iSaleTitle),
        description: get(iDesc),
        duration: Number(get(iDur)) || 2,
        discount_percent: Number(get(iDisc)) || 0,
        mobile_fee: Number(get(iMobFee)) || 0,
        bi_weekly_percent: Number(get(iBiW)) || 15,
        monthly_percent: Number(get(iMon)) || 10,
        quarterly_percent: Number(get(iQtr)) || 5,
        sort_order: Number.isFinite(sortNum) ? sortNum : 100 + r,
        main_display_image: get(iImg).trim(),
        enabled: true,
      });
    }
    return out;
  } catch {
    return [];
  }
}

/**
 * When local CSV rows are available, treat CSV as the authoritative active row set
 * (so deleted rows in /cms disappear immediately and edited tierSort/prices win immediately),
 * while enriching any DB-only fields when IDs match.
 */
export function mergeSupabaseAndCsvPackages(
  dbRows: EcmdServicePackageRow[],
  csvRows: EcmdServicePackageRow[]
): EcmdServicePackageRow[] {
  if (csvRows.length === 0) return dbRows;
  const dbMap = new Map<string, EcmdServicePackageRow>();
  dbRows.forEach((r) => {
    const wid = String(r.wix_id ?? r._id ?? "").trim();
    if (wid) dbMap.set(wid, r);
  });
  return csvRows
    .map((r) => {
      const wid = String(r.wix_id ?? "").trim();
      const dbMatch = wid ? dbMap.get(wid) : undefined;
      return dbMatch ? { ...dbMatch, ...r } : r;
    })
    .sort((a, b) => {
      const ta = Number(a.tier_sort ?? a.tierSort ?? 999);
      const tb = Number(b.tier_sort ?? b.tierSort ?? 999);
      if (ta !== tb) return ta - tb;
      const sa = Number(a.sort_order ?? a.sort ?? 999);
      const sb = Number(b.sort_order ?? b.sort ?? 999);
      return sa - sb;
    });
}
