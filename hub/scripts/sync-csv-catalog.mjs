#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";

const rootDir = "C:\\ECMD";
const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";
const ecmdSqlScript = path.join(hubDir, "scripts", "ecmd-sql.mjs");
const stateFile = path.join(hubDir, "scripts", "_csv_sync_state.json");

const csvCopies = [path.join(hubDir, "public", "data", "wix-cms-exports", "servicePackages.csv")];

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

function runSql(sql) {
  const out = execFileSync(process.execPath, [ecmdSqlScript, sql], {
    cwd: hubDir,
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
    timeout: 25000,
  });
  const parsed = JSON.parse(out.trim());
  if (!parsed.ok) throw new Error(parsed.error || "SQL failed");
  return parsed.rows || [];
}

function main() {
  const existing = csvCopies.filter((p) => fs.existsSync(p));
  if (existing.length === 0) return;

  // Pick newest modified servicePackages.csv across all 3 locations and unify them
  let newestPath = existing[0];
  let newestMtime = fs.statSync(newestPath).mtimeMs;
  for (const p of existing.slice(1)) {
    const m = fs.statSync(p).mtimeMs;
    if (m > newestMtime) { newestMtime = m; newestPath = p; }
  }
  const content = fs.readFileSync(newestPath, "utf8");
  for (const p of csvCopies) {
    fs.mkdirSync(path.dirname(p), { recursive: true });
    if (!fs.existsSync(p) || fs.readFileSync(p, "utf8") !== content) {
      fs.writeFileSync(p, content, "utf8");
    }
  }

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

  const wixIds = [];
  const tuples = dataRows.map((r, i) => {
    const g = (col) => { const k = idx(col); return k >= 0 ? (r[k] ?? "") : ""; };
    const wid = g("ID").trim() || `csv-svc-${i + 1}`;
    wixIds.push(wid);
    const rawObj = {};
    headers.forEach((h, hi) => { rawObj[h] = r[hi] ?? ""; });
    const sortNum = parseInt(g("sort").trim(), 10);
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
      "TRUE",
      `${sqlLit(JSON.stringify(rawObj))}::jsonb`,
      "NOW()"
    ].join(", ")})`;
  });

  const upsertSql = `
    INSERT INTO public.ecmd_service_packages (
      wix_id, title, sub_title, package_level, detail_type, sub_category, service_category,
      price, sale_price, discount_percent, sale_title, mobile_fee, duration, description,
      main_display_image, bi_weekly_percent, monthly_percent, quarterly_percent, sort_order,
      enabled, raw_wix_data, updated_at
    ) VALUES ${tuples.join(",\n")}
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
      enabled = EXCLUDED.enabled,
      raw_wix_data = EXCLUDED.raw_wix_data,
      updated_at = NOW();
  `;
  runSql(upsertSql);
  if (wixIds.length > 0) {
    runSql(`DELETE FROM public.ecmd_service_packages WHERE wix_id NOT IN (${wixIds.map(sqlLit).join(", ")});`);
  }
  fs.writeFileSync(stateFile, JSON.stringify({ servicePackagesSha: sha, syncedAt: new Date().toISOString(), rows: dataRows.length }, null, 2), "utf8");
  console.log(`[sync-csv-catalog] Synced ${dataRows.length} servicePackages.csv rows -> Supabase public.ecmd_service_packages!`);
}

main();
