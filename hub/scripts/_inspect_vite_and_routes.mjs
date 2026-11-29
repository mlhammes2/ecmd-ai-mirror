import fs from "node:fs";
import path from "node:path";

const hub = "C:\\ECMD\\emerald-coast-detailing-hub";
for (const rel of ["vite.config.ts", "src/App.tsx"]) {
  const full = path.join(hub, rel);
  console.log(`\n================ ${rel} ================`);
  console.log(fs.existsSync(full) ? fs.readFileSync(full, "utf8") : "(NOT FOUND)");
}

const pagesDir = path.join(hub, "src", "pages");
if (fs.existsSync(pagesDir)) {
  console.log("\n=== src/pages ===");
  console.log(fs.readdirSync(pagesDir).join(", "));
}
const compsDir = path.join(hub, "src", "components");
if (fs.existsSync(compsDir)) {
  const navFiles = fs.readdirSync(compsDir).filter((f) => /nav|header|console|layout/i.test(f));
  console.log("\n=== Matching Console/Nav Components ===");
  console.log(navFiles.join(", "));
  for (const nf of navFiles) {
    console.log(`\n--- src/components/${nf} ---`);
    console.log(fs.readFileSync(path.join(compsDir, nf), "utf8").slice(0, 3500));
  }
}
