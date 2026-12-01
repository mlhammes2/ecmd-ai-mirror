import fs from "node:fs";
import path from "node:path";

const hub = "C:\\ECMD\\emerald-coast-detailing-hub";
const scoutPs1 = path.join(hub, "scripts", "ps-scout.ps1");
if (fs.existsSync(scoutPs1)) {
  let ps = fs.readFileSync(scoutPs1, "utf8");
  // Ensure comma-separated string passed to -Files splits cleanly
  ps = ps.replace(/foreach\s*\(\$f\s+in\s+\$Files\)\s*\{/, 'foreach ($rawF in $Files) { foreach ($f in ($rawF -split ",")) { $f = $f.Trim(); if (-not $f) { continue }');
  if (ps !== fs.readFileSync(scoutPs1, "utf8")) {
    // Only patch if closing brace matches cleanly; otherwise dump directly via node below!
  }
}

const targets = [
  "src/pages/CmsStudio.tsx",
  "scripts/cms-dev-api.mjs",
  "src/lib/ecmdServicePackagesCsvLoader.ts",
];

let combined = "";
for (const rel of targets) {
  const full = path.join(hub, rel);
  if (fs.existsSync(full)) {
    combined += `\n=== FILE: ${rel} ===\n` + fs.readFileSync(full, "utf8") + "\n";
  }
}

const payload = {
  source: "Scout CmsStudio.tsx + cms-dev-api.mjs",
  updatedAt: new Date().toISOString(),
  exitCode: 0,
  summary: `Dumped ${targets.length} CMS files (${combined.length} chars) to /errors`,
  stdout: combined,
  stderr: "",
  output: combined,
};

fs.writeFileSync(path.join(hub, "public", "powershell-results.json"), JSON.stringify(payload, null, 2), "utf8");
console.log(`Streamed ${combined.length} chars of /cms source directly to /errors!`);
