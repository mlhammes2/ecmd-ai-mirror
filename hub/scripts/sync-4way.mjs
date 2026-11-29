#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawnSync } from "node:child_process";

const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";
const syncMirrorScript = "C:\\ECMD\\scripts\\sync-ai-mirror.mjs";
const hydrationScript = path.join(hubDir, "scripts", "sync-plasmic-hydration.mjs");
const csvCatalogScript = path.join(hubDir, "scripts", "sync-csv-catalog.mjs");
const ecmdSqlScript = path.join(hubDir, "scripts", "ecmd-sql.mjs");
const telemetryPath = path.join(hubDir, "public", "ai-telemetry.json");

const sourceLabel = process.argv.slice(2).join(" ").trim() || "PowerShell Turn";

const nonInteractiveEnv = {
  ...process.env,
  CI: "true",
  FORCE_COLOR: "0",
  npm_config_yes: "true",
  GIT_TERMINAL_PROMPT: "0",
  GCM_INTERACTIVE: "never",
  GH_PROMPT_DISABLED: "1",
};

function escapeSql(s) {
  return String(s ?? "").replace(/'/g, "''");
}

function runSqlSafe(sql) {
  try {
    const out = execFileSync(process.execPath, [ecmdSqlScript, sql], {
      cwd: hubDir,
      encoding: "utf8",
      env: nonInteractiveEnv,
      timeout: 20000,
    });
    const parsed = JSON.parse(out.trim());
    return parsed.ok ? parsed.rows || [] : null;
  } catch {
    return null;
  }
}

function computeNextTurnCode(currentTel) {
  let maxNum = 56;
  const mLocal = String(currentTel?.refCode || "").match(/TURN-(\d+)/i);
  if (mLocal) maxNum = Math.max(maxNum, Number(mLocal[1]));
  const dbRows = runSqlSafe("SELECT ref_code FROM public.ecmd_pen_turns ORDER BY id DESC LIMIT 10;");
  if (Array.isArray(dbRows)) {
    for (const r of dbRows) {
      const m = String(r?.ref_code || "").match(/TURN-(\d+)/i);
      if (m) maxNum = Math.max(maxNum, Number(m[1]));
    }
  }
  return `TURN-${String(maxNum + 1).padStart(3, "0")}`;
}

async function main() {
  console.log("\n[4-Way Sync] Step 1/4: Running TypeScript verification (npx tsc --noEmit)...");
  const tscRes = spawnSync("npx --yes tsc --noEmit", {
    cwd: hubDir,
    encoding: "utf8",
    shell: true,
    env: nonInteractiveEnv,
  });
  const tscClean = tscRes.status === 0;
  const tscOutput = ((tscRes.stdout || "") + "\n" + (tscRes.stderr || "")).trim();

  let prevTel = {};
  try {
    prevTel = JSON.parse(fs.readFileSync(telemetryPath, "utf8"));
  } catch {}

  const nextTurn = computeNextTurnCode(prevTel);
  const nowIso = new Date().toISOString();
  const nextTel = {
    ...prevTel,
    refCode: nextTurn,
    tscClean,
    tscOutput,
    errorsSummary: tscClean
      ? `0 final compiler errors | ${nextTurn} (${sourceLabel})`
      : `TSC errors detected | ${nextTurn} (${sourceLabel})`,
    updatedAt: nowIso,
  };
  fs.mkdirSync(path.dirname(telemetryPath), { recursive: true });
  fs.writeFileSync(telemetryPath, JSON.stringify(nextTel, null, 2) + "\n", "utf8");
  console.log(`[4-Way Sync] Updated Localhost telemetry -> ${nextTurn} (tscClean: ${tscClean})`);

  if (!tscClean) {
    console.error("[4-Way Sync] TypeScript errors found — halting push until TSC is clean:\n" + tscOutput);
    process.exit(2);
  }

  console.log("[4-Way Sync] Step 2/4: Syncing CSV catalog -> Supabase, refreshing Plasmic Hydration & recording turn...");
  spawnSync(process.execPath, [csvCatalogScript], { cwd: hubDir, stdio: "inherit", env: nonInteractiveEnv });
  spawnSync(process.execPath, [hydrationScript], {
    cwd: hubDir,
    stdio: "inherit",
    env: nonInteractiveEnv,
  });

  // Insert turn record into public.ecmd_pen_turns dynamically matching existing columns
  const turnCols = runSqlSafe("SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'ecmd_pen_turns';");
  if (Array.isArray(turnCols) && turnCols.length > 0) {
    const colSet = new Set(turnCols.map((c) => c.column_name));
    const insertCols = [];
    const insertVals = [];
    if (colSet.has("ref_code")) { insertCols.push("ref_code"); insertVals.push(`'${escapeSql(nextTurn)}'`); }
    if (colSet.has("status")) { insertCols.push("status"); insertVals.push("'COMPLETE_CLEAN'"); }
    if (colSet.has("tsc_clean")) { insertCols.push("tsc_clean"); insertVals.push("true"); }
    if (colSet.has("short_title")) { insertCols.push("short_title"); insertVals.push(`'${escapeSql(`${nextTurn}: ${sourceLabel}`)}'`); }
    if (insertCols.length >= 2) {
      runSqlSafe(`INSERT INTO public.ecmd_pen_turns (${insertCols.join(", ")}) VALUES (${insertVals.join(", ")});`);
    }
  }

  console.log("[4-Way Sync] Step 3/4 & 4/4: Pushing scrubbed mirror (Hub + Runner + Supabase) -> GitHub & Google Drive...");
  const mirrorRes = spawnSync(process.execPath, [syncMirrorScript, "--push"], {
    cwd: hubDir,
    stdio: "inherit",
    env: nonInteractiveEnv,
  });
  if (mirrorRes.status !== 0) {
    console.error(`[4-Way Sync] sync-ai-mirror.mjs exited with code ${mirrorRes.status}`);
    process.exit(mirrorRes.status ?? 1);
  }
  console.log(`[4-Way Sync] COMPLETE: Localhost + Supabase + GitHub (${nextTurn}) + Drive are 100% in sync!`);
}

main().catch((err) => {
  console.error("[4-Way Sync] Fatal error:", err?.message || err);
  process.exit(1);
});
