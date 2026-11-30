import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const mirrorRoot = "C:\\ECMD\\.ai-mirror";
const archIndexPath = path.join(hubRoot, "public", "architecture-index.json");
const publicBundlesDir = path.join(hubRoot, "public", "domain-bundles");

if (!fs.existsSync(archIndexPath)) {
  throw new Error("Missing public/architecture-index.json — run generate-architecture-index.mjs first.");
}

const arch = JSON.parse(fs.readFileSync(archIndexPath, "utf8"));
fs.mkdirSync(publicBundlesDir, { recursive: true });

// Build clean plain-text code bundles (readable both on localhost /domain-bundles/*.txt in 0ms AND in G:\My Drive)
const generatedBundles = [];

for (const [domKey, domData] of Object.entries(arch.domains || {})) {
  const lines = [
    `ECMD DOMAIN BRAIN BUNDLE: ${domKey} — ${domData.title}`,
    `Updated: ${new Date().toISOString()}`,
    `Mapped Supabase Tables: ${(domData.supabaseTables || []).join(", ") || "None"}`,
    "",
  ];

  for (const fileEntry of domData.hubFiles || []) {
    const scrubbedPath = path.join(mirrorRoot, "hub", fileEntry.path);
    const fallbackHubPath = path.join(hubRoot, fileEntry.path);
    const readTarget = fs.existsSync(scrubbedPath) ? scrubbedPath : fallbackHubPath;
    if (!fs.existsSync(readTarget)) continue;
    lines.push(`==================== FILE: ${fileEntry.path} (${fileEntry.lines}L) ====================`);
    lines.push(fs.readFileSync(readTarget, "utf8"));
    lines.push("");
  }

  const bundleText = lines.join("\n");
  const fileName = `ECMD_BRAIN_${domKey}.txt`;
  fs.writeFileSync(path.join(publicBundlesDir, fileName), bundleText, "utf8");
  generatedBundles.push({ fileName, bundleText });
}

// Supabase Schema + Safe Table Snapshots bundle
const supaSchemaDir = path.join(mirrorRoot, "supabase-mirror", "schema");
const supaTablesDir = path.join(mirrorRoot, "supabase-mirror", "tables");
const supaLines = [`ECMD SUPABASE SCHEMA & MIRRORED TABLE SNAPSHOTS (${new Date().toISOString()})`, ""];
if (fs.existsSync(supaSchemaDir)) {
  for (const f of fs.readdirSync(supaSchemaDir)) {
    const full = path.join(supaSchemaDir, f);
    if (fs.statSync(full).isFile()) {
      supaLines.push(`=== SCHEMA: ${f} ===`, fs.readFileSync(full, "utf8").slice(0, 60000), "");
    }
  }
}
if (fs.existsSync(supaTablesDir)) {
  for (const f of fs.readdirSync(supaTablesDir)) {
    if (!f.endsWith(".json")) continue;
    const full = path.join(supaTablesDir, f);
    supaLines.push(`=== TABLE: ${f.replace(/\.json$/, "")} ===`, fs.readFileSync(full, "utf8").slice(0, 25000), "");
  }
}
const supaText = supaLines.join("\n");
fs.writeFileSync(path.join(publicBundlesDir, "ECMD_BRAIN_SUPABASE_MIRROR.txt"), supaText, "utf8");
generatedBundles.push({ fileName: "ECMD_BRAIN_SUPABASE_MIRROR.txt", bundleText: supaText });

console.log(`[Local Bundles] Wrote ${generatedBundles.length} instant 0ms bundles -> public/domain-bundles/`);

// Mirror the exact same .txt bundles + Master Index to any mounted Google Drive (G:..K:)
const driveCandidates = ["G", "H", "I", "J", "K"]
  .map((letter) => `${letter}:\\My Drive`)
  .filter((p) => fs.existsSync(p));

const archText = [
  "ECMD MASTER ARCHITECTURE & DOMAIN BRAIN INDEX",
  `Generated: ${new Date().toISOString()}`,
  "",
  JSON.stringify(arch, null, 2),
].join("\n");

for (const myDriveRoot of driveCandidates) {
  const targetDir = path.join(myDriveRoot, "ECMD AI Reference");
  const brainsDir = path.join(targetDir, "Domain_Code_Bundles");
  fs.mkdirSync(brainsDir, { recursive: true });
  fs.writeFileSync(path.join(targetDir, "ECMD_MASTER_ARCHITECTURE_INDEX.txt"), archText, "utf8");
  for (const b of generatedBundles) {
    fs.writeFileSync(path.join(brainsDir, b.fileName), b.bundleText, "utf8");
  }
  console.log(`[Drive Full Mirror] Synced Master Index + ${generatedBundles.length} .txt bundles -> ${targetDir}`);
}
