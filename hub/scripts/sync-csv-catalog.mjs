#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";
const ecmdSqlScript = path.join(hubDir, "scripts", "ecmd-sql.mjs");
const stateFile = path.join(hubDir, "scripts", "_csv_sync_state.json");
const canonicalCsv = path.join(hubDir, "public", "data", "wix-cms-exports", "servicePackages.csv");
const BRIDGE_URL = "https://lvynkeuceiqxafgpgdvs.supabase.co/functions/v1/ecmd-carbon-bridge";

function extractBridgeKey() {
  if (process.env.ECMD_BRIDGE_KEY) return process.env.ECMD_BRIDGE_KEY;
  const src = fs.readFileSync(ecmdSqlScript, "utf8");
  const m = src.match(/["']x-bridge-key["']\s*:\s*["']([^"']+)["']/i);
  if (!m || !m[1]) throw new Error("Could not extract x-bridge-key from ecmd-sql.mjs");
  return m[1];
}

async function runSqlHttp(sql) {
  const res = await fetch(BRIDGE_URL, {
    method: "POST",
    headers: {
      "x-bridge-key": extractBridgeKey(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ action: "run_sql", sql }),
    signal: AbortSignal.timeout(30000),
  });
  const parsed = await res.json();
  if (!res.ok || !parsed.ok) {
    throw new Error(parsed?.error || `HTTP ${res.status}`);
  }
  return parsed.rows || [];
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let field = "";
  let inQuotes = false;
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else { inQuotes = false; }
      } else { field += ch; }
    } else if (ch === '"') { inQuotes = true; }
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\r") { if (text[i + 1] === "\n") i++; row.push(field); rows.push(row); row = []; field = ""; }
    else if (ch === "\n") { row.push(field); rows.push(row); row = []; field = ""; }
    else { field += ch; }
  }
  if (field.length > 0 || row.length > 0) { row.push(field); rows.push(row); }
  return rows.filter((r) => !(r.length === 1 && r[0] === ""));
}

function sqlLit(val) {
  if (val === null || val === undefined) return "NULL";
  if (typeof val === "boolean") return val ? "TRUE" : "FALSE";
  if (typeof val === "number") return Number.isFinite(val) ? String(val) : "NULL";
  const str = String(val);
  if (!str) return "''";
  const b64 = Buffer.from(str, "utf8").toString("base64");
  return `convert_from(decode('${b64}','base64'),'UTF8')`;
}

async function main() {
  if (!fs.existsSync(canonicalCsv)) return;
  const content = fs.readFileSync(canonicalCsv, "utf8");
  const sha = crypto.createHash("sha256").update(content).digest("hex");
  let prevSha = "";
  try { prevSha = JSON.parse(fs.readFileSync(stateFile, "utf8")).servicePackagesSha || ""; } catch {}
  if (sha === prevSha && !process.argv.includes("--force")) {
    return;
  }

  const parsed = parseCsv(content);
  if (parsed.length < 2) return;
  const headers = parsed[0].map((h) => h.trim());
  const dataRows = parsed.slice(1);
  const idx = (n) => headers.findIndex((h) => h.toLowerCase() === n.toLowerCase());

  await runSqlHttp("ALTER TABLE public.ecmd_service_packages ADD COLUMN IF NOT EXISTS tier_sort INTEGER;");
  const wixIds = [];
  const tuples = dataRows.map((r, i) => {
    const g = (col) => { const k = idx(col); return k >= 0 ? (r[k] ?? "") : ""; };
    const wid = g("ID").trim() || `csv-svc-${i + 1}`;
    wixIds.push(wid);
    const rawObj = {};
    headers.forEach((h, hi) => { rawObj[h] = r[hi] ?? ""; });
    const sortNum = parseInt(g("sort").trim(), 10);
    const rawTierSort = parseInt(g("tierSort").trim(), 10);
    const lvlLower = g("packageLevel").trim().toLowerCase();
    const fallbackTier = lvlLower === "classic" ? 1 : lvlLower === "premium" ? 2 : lvlLower === "luxury" ? 3 : 4;
    const tierSortNum = Number.isFinite(rawTierSort) ? rawTierSort : fallbackTier;
    return `(${[
      sqlLit(wid),
      sqlLit(g("title").trim() || "Service Package"),
      sqlLit(g("subTitle").trim()),
      sqlLit(g("packageLevel").trim() || "Classic"),
      sqlLit(g("detailType").trim() || "Full"),
      sqlLit(g("subCategory").trim() || "Sedan"),
      sqlLit(g("Category").trim() || "Auto"),
      Number(g("price")) || 0,
      Number(g("salePrice")) || 0,
      Number(g("discountPercent")) || 0,
      sqlLit(g("saleTitle")),
      Number(g("mobileFee")) || 0,
      Number(g("duration")) || 2,
      sqlLit(g("description")),
      sqlLit(g("Image").trim()),
      Number(g("biWeeklyPercent")) || 15,
      Number(g("monthlyPercent")) || 10,
      Number(g("quarterlyPercent")) || 5,
      Number.isFinite(sortNum) ? sortNum : 100 + i,
      tierSortNum,
      "TRUE",
      `${sqlLit(JSON.stringify(rawObj))}::jsonb`,
      "NOW()"
    ].join(", ")})`;
  });

  // Upsert in safe 15-row HTTP batches
  const chunkSize = 15;
  for (let start = 0; start < tuples.length; start += chunkSize) {
    const slice = tuples.slice(start, start + chunkSize);
    const upsertSql = `
      INSERT INTO public.ecmd_service_packages (
        wix_id, title, sub_title, package_level, detail_type, sub_category, service_category,
        price, sale_price, discount_percent, sale_title, mobile_fee, duration, description,
        main_display_image, bi_weekly_percent, monthly_percent, quarterly_percent, sort_order, tier_sort,
        enabled, raw_wix_data, updated_at
      ) VALUES ${slice.join(",\n")}
      ON CONFLICT (wix_id) DO UPDATE SET
        title = EXCLUDED.title,
        sub_title = EXCLUDED.sub_title,
        package_level = EXCLUDED.package_level,
        detail_type = EXCLUDED.detail_type,
        sub_category = EXCLUDED.sub_category,
        service_category = EXCLUDED.service_category,
        price = EXCLUDED.price,
        sale_price = EXCLUDED.sale_price,
        discount_percent = EXCLUDED.discount_percent,
        sale_title = EXCLUDED.sale_title,
        mobile_fee = EXCLUDED.mobile_fee,
        duration = EXCLUDED.duration,
        description = EXCLUDED.description,
        main_display_image = EXCLUDED.main_display_image,
        bi_weekly_percent = EXCLUDED.bi_weekly_percent,
        monthly_percent = EXCLUDED.monthly_percent,
        quarterly_percent = EXCLUDED.quarterly_percent,
        sort_order = EXCLUDED.sort_order,
        tier_sort = EXCLUDED.tier_sort,
        enabled = EXCLUDED.enabled,
        raw_wix_data = EXCLUDED.raw_wix_data,
        updated_at = NOW();
    `;
    await runSqlHttp(upsertSql);
  }

  if (wixIds.length > 0) {
    await runSqlHttp(`DELETE FROM public.ecmd_service_packages WHERE wix_id NOT IN (${wixIds.map(sqlLit).join(", ")});`);
  }
  fs.writeFileSync(stateFile, JSON.stringify({ servicePackagesSha: sha, syncedAt: new Date().toISOString(), rows: dataRows.length }, null, 2), "utf8");
  console.log(`[sync-csv-catalog] Synced ${dataRows.length} servicePackages.csv rows -> Supabase public.ecmd_service_packages over HTTP!`);
}

main().catch((err) => {
  console.error("[sync-csv-catalog] ERROR:", err?.message || err);
  process.exit(1);
});
