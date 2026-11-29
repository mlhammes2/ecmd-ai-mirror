import fs from "node:fs";
import path from "node:path";

const ecmdRoot = "C:\\ECMD";
const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const rawBase = "https://raw.githubusercontent.com/mlhammes2/ecmd-ai-mirror/main";

function scrubSecrets(text) {
  if (typeof text !== "string") return "";
  return text
    .replace(/sbp_[A-Za-z0-9]{20,}/g, "[REDACTED_SECRET]")
    .replace(/eyJ[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}\.[A-Za-z0-9_-]{20,}/g, "[REDACTED_JWT]")
    .replace(/(["']x-bridge-key["']\s*:\s*["'])[^"'\r\n]+(["'])/gi, "$1[REDACTED_SECRET]$2")
    .replace(/(BRIDGE_KEY\s*=\s*["'])[^"'\r\n]+(["'])/g, "$1[REDACTED_SECRET]$2");
}

function findDriveRoot() {
  const userProfile = process.env.USERPROFILE || "";
  const candidates = [
    "G:\\My Drive",
    path.join(userProfile, "Google Drive", "My Drive"),
    path.join(userProfile, "Google Drive")
  ];
  for (const c of candidates) {
    if (c && fs.existsSync(c)) return c;
  }
  return null;
}

async function fetchRemoteText(relUrl) {
  try {
    const res = await fetch(`${rawBase}/${relUrl}?_=${Date.now()}`, {
      signal: AbortSignal.timeout(10000)
    });
    if (res.ok) return await res.text();
  } catch {}
  return null;
}

async function main() {
  const driveRoot = findDriveRoot();

  // Fix extensionless zip file in G:\My Drive if present
  if (driveRoot) {
    const bareZip = path.join(driveRoot, "mlhammes2 ecmd-ai-mirror");
    const namedZip = path.join(driveRoot, "mlhammes2 ecmd-ai-mirror.zip");
    if (fs.existsSync(bareZip) && !fs.existsSync(namedZip)) {
      try {
        fs.renameSync(bareZip, namedZip);
        console.log("[Drive Sync] Renamed 'mlhammes2 ecmd-ai-mirror' -> 'mlhammes2 ecmd-ai-mirror.zip'");
      } catch {}
    }
  }

  const manifestMd = await fetchRemoteText("SITE_MANIFEST.md");
  const manifestJsonRaw = await fetchRemoteText("SITE_MANIFEST.json");
  const schemaSql = await fetchRemoteText("supabase-mirror/schema/schema_overview.sql");
  const tablesColsRaw = await fetchRemoteText("supabase-mirror/schema/tables_and_columns.json");

  // Build local fallback public/supabase-live-snapshot.json for 0ms localhost visuals
  try {
    let parsedTables = [];
    if (tablesColsRaw) {
      const parsed = JSON.parse(tablesColsRaw);
      if (Array.isArray(parsed)) {
        parsedTables = parsed.slice(0, 80);
      } else if (parsed && typeof parsed === "object") {
        parsedTables = Object.keys(parsed).map((k) => ({
          table_name: k,
          columns_count: Array.isArray(parsed[k]) ? parsed[k].length : undefined
        }));
      }
    }
    const snapPath = path.join(hubRoot, "public", "supabase-live-snapshot.json");
    fs.mkdirSync(path.dirname(snapPath), { recursive: true });
    fs.writeFileSync(
      snapPath,
      JSON.stringify(
        {
          projectRef: "lvynkeuceiqxafgpgdvs",
          source: "supabase-mirror-snapshot",
          syncedAt: new Date().toISOString(),
          tablesCount: parsedTables.length,
          tablesPreview: parsedTables.slice(0, 60)
        },
        null,
        2
      ) + "\n",
      "utf8"
    );
  } catch {}

  if (!driveRoot) {
    console.log("[Drive Sync] Google Drive for Desktop (G:\\My Drive) not mounted; skipped Drive copy.");
    return;
  }

  const outDir = path.join(driveRoot, "ECMD AI Reference");
  fs.mkdirSync(outDir, { recursive: true });

  const localPairs = [
    { src: path.join(hubRoot, "AGENTS.md"), dest: "HUB_AGENTS.md" },
    { src: path.join(hubRoot, "GEMINI.md"), dest: "HUB_GEMINI.md" },
    { src: path.join(hubRoot, "src", "lib", "ecmdBootPrompt.ts"), dest: "ecmdBootPrompt.txt" },
    { src: path.join(ecmdRoot, "GEMINI.md"), dest: "RUNNER_GEMINI.md" },
    { src: path.join(ecmdRoot, "ECMD_CARBON4_SKILL.txt"), dest: "ECMD_CARBON4_SKILL.txt" },
    { src: path.join(hubRoot, "public", "wix-vault-index.json"), dest: "WIX_LEGACY_VAULT_INDEX.json" }
  ];

  let count = 0;
  for (const item of localPairs) {
    if (fs.existsSync(item.src)) {
      const cleaned = scrubSecrets(fs.readFileSync(item.src, "utf8"));
      fs.writeFileSync(path.join(outDir, item.dest), cleaned, "utf8");
      count++;
    }
  }

  const remotePairs = [
    { content: manifestMd, dest: "SITE_MANIFEST.md" },
    { content: manifestJsonRaw, dest: "SITE_MANIFEST.json" },
    { content: schemaSql, dest: "schema_overview.txt" },
    { content: tablesColsRaw, dest: "tables_and_columns.json" }
  ];

  for (const r of remotePairs) {
    if (r.content) {
      fs.writeFileSync(path.join(outDir, r.dest), scrubSecrets(r.content), "utf8");
      count++;
    }
  }

  console.log(`[Drive Sync] Synced ${count} reference files to ${outDir}`);
}

main().catch((err) => {
  console.warn("[Drive Sync] Non-fatal notice:", err?.message || err);
});
