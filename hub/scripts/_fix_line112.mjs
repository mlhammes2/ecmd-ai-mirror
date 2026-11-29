import fs from "node:fs";
import path from "node:path";

const pkgPath = path.join(
  "C:\\ECMD\\emerald-coast-detailing-hub",
  "src",
  "pages",
  "PackagesPage.tsx"
);

let code = fs.readFileSync(pkgPath, "utf8");
code = code.replace(
  /const withoutPrefix = trimmed\.replace\([^\n]*\);/,
  'const withoutPrefix = trimmed.toLowerCase().startsWith("wix:image://v1/") ? trimmed.slice("wix:image://v1/".length) : trimmed;'
);
fs.writeFileSync(pkgPath, code, "utf8");
console.log("Replaced line 112 with slash-free prefix check");
