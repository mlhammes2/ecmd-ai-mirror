import fs from "node:fs";
import path from "node:path";

const hub = "C:\\ECMD\\emerald-coast-detailing-hub";
const files = [
  "src/components/EcmdPackagesRepeater.tsx",
  "src/lib/ecmdPackagesEngineDom.ts",
  "src/plasmic-init.ts",
  "public/data/wix-cms-exports/servicePackages.csv",
];

for (const rel of files) {
  const full = path.join(hub, rel);
  console.log(`\n================ ${rel} ================`);
  if (!fs.existsSync(full)) {
    console.log("(NOT FOUND)");
    continue;
  }
  const txt = fs.readFileSync(full, "utf8");
  console.log(rel.endsWith(".csv") ? txt.split(/\r?\n/).slice(0, 8).join("\n") : txt);
}
