import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const secPath = path.join(hubRoot, "src", "pages", "SecurityPage.tsx");

let secCode = fs.readFileSync(secPath, "utf8");
secCode = secCode.replace(
  /\.join\(["']\s*\r?\n\s*["']\)/g,
  '.join("\\n")'
);
fs.writeFileSync(secPath, secCode, "utf8");
console.log("Fixed \\n join in src/pages/SecurityPage.tsx");

for (const rel of ["src/routes/errors.tsx", "src/components/layout/nav-links.ts"]) {
  const full = path.join(hubRoot, rel);
  if (fs.existsSync(full)) {
    console.log(`\n=== ${rel} ===`);
    console.log(fs.readFileSync(full, "utf8"));
  }
}
