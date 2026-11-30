import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const mirrorRoot = "C:\\ECMD\\.ai-mirror";
const archIndexPath = path.join(hubRoot, "public", "architecture-index.json");

const driveCandidates = ["G", "H", "I", "J", "K"]
  .map((letter) => `${letter}:\\My Drive`)
  .filter((p) => fs.existsSync(p));

if (driveCandidates.length === 0) {
  console.log("WARNING: No mounted 'My Drive' folder found on G:..K:!");
  process.exit(0);
}

const arch = JSON.parse(fs.readFileSync(archIndexPath, "utf8"));

for (const myDriveRoot of driveCandidates) {
  const targetDir = path.join(myDriveRoot, "ECMD AI Reference");
  const brainsDir = path.join(targetDir, "Domain_Code_Bundles");
  fs.mkdirSync(brainsDir, { recursive: true });

  // Write .txt copies alongside .md because Google Drive indexes plain .txt immediately!
  const archText = [
    "ECMD MASTER ARCHITECTURE & DOMAIN BRAIN INDEX",
    `Generated: ${new Date().toISOString()}`,
    "",
    JSON.stringify(arch, null, 2),
  ].join("\n");
  fs.writeFileSync(path.join(targetDir, "ECMD_MASTER_ARCHITECTURE_INDEX.txt"), archText, "utf8");

  let bundleCount = 0;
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
      lines.push(`==================== FILE: ${fileEntry.path} ====================`);
      lines.push(fs.readFileSync(readTarget, "utf8"));
      lines.push("");
    }

    fs.writeFileSync(path.join(brainsDir, `ECMD_BRAIN_${domKey}.txt`), lines.join("\n"), "utf8");
    bundleCount++;
  }

  // Supabase Schema + Safe Table Snapshots bundle (.txt)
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
  fs.writeFileSync(path.join(brainsDir, "ECMD_BRAIN_SUPABASE_MIRROR.txt"), supaLines.join("\n"), "utf8");

  console.log(`[Drive Full Mirror] Wrote Master Index + ${bundleCount} searchable .txt Domain Bundles + Supabase Mirror -> ${targetDir}`);
}
