import type { EcmdServicePackageRow } from "./ecmdPackageMatcher";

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
        if (clean[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\r") {
      if (clean[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else if (ch === "\n") {
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}

export async function fetchLocalServicePackagesCsv(): Promise<EcmdServicePackageRow[]> {
  if (typeof window === "undefined" || typeof fetch !== "function") return [];
  try {
    const res = await fetch("/data/wix-cms-exports/servicePackages.csv", {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const text = await res.text();
    if (!text || text.trim().startsWith("<")) return [];
    const parsed = parseRfc4180Csv(text);
    if (parsed.length < 2) return [];
    const headers = parsed[0]!.map((h) => h.trim());
    const idxOf = (name: string) =>
      headers.findIndex((h) => h.toLowerCase() === name.toLowerCase());

    const iId = idxOf("ID");
    const iTitle = idxOf("title");
    const iSubTitle = idxOf("subTitle");
    const iLevel = idxOf("packageLevel");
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
      out.push({
        wix_id: get(iId).trim() || `csv-pkg-${r}`,
        title: get(iTitle).trim() || `${level} Detail`,
        sub_title: get(iSubTitle).trim(),
        package_level: level,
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
 * Merges Supabase rows with local CSV rows so any newly added CSV rows/levels
 * show up immediately on localhost/Studio even before the next CLI sync,
 * while preserving full 4-way parity once synced.
 */
export function mergeSupabaseAndCsvPackages(
  dbRows: EcmdServicePackageRow[],
  csvRows: EcmdServicePackageRow[]
): EcmdServicePackageRow[] {
  if (csvRows.length === 0) return dbRows;
  if (dbRows.length === 0) return csvRows;
  // CSV is treated as authoritative when row counts or level sets differ (e.g. user just added/edited CSV rows)
  const byKey = new Map<string, EcmdServicePackageRow>();
  const makeKey = (r: EcmdServicePackageRow, idx: number) => {
    const wid = String(r.wix_id ?? r._id ?? "").trim();
    if (wid) return `id:${wid}`;
    const lvl = String(r.package_level ?? r.packageLevel ?? "").trim().toLowerCase();
    const dt = String(r.detail_type ?? r.detailType ?? "").trim().toLowerCase();
    const sub = String(r.sub_category ?? r.subCategory ?? "").trim().toLowerCase();
    return lvl ? `combo:${lvl}|${dt}|${sub}` : `idx:${idx}`;
  };
  dbRows.forEach((r, i) => byKey.set(makeKey(r, i), r));
  csvRows.forEach((r, i) => {
    const k = makeKey(r, i);
    const existing = byKey.get(k);
    byKey.set(k, existing ? { ...existing, ...r } : r);
  });
  return Array.from(byKey.values()).sort((a, b) => {
    const sa = Number(a.sort_order ?? a.sort ?? 999);
    const sb = Number(b.sort_order ?? b.sort ?? 999);
    return sa - sb;
  });
}
