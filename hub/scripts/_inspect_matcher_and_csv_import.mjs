import fs from "node:fs";
import path from "node:path";

const hub = "C:\\ECMD\\emerald-coast-detailing-hub";
for (const rel of [
  "src/lib/ecmdPackageMatcher.ts",
  "src/components/EcmdDeviceGlobalContext.tsx",
  "C:\\ECMD\\scripts\\import-wix-csvs.mjs",
]) {
  const full = rel.includes(":\\") ? rel : path.join(hub, rel);
  console.log(`\n================ ${rel} ================`);
  console.log(fs.existsSync(full) ? fs.readFileSync(full, "utf8") : "(NOT FOUND)");
}
