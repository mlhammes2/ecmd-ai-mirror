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
  /const parts = withoutHash\.split\([^\n]*\);/,
  'const safeHash = typeof withoutHash === "string" ? withoutHash : "";\n  const parts = safeHash.split("/");'
);
fs.writeFileSync(pkgPath, code, "utf8");
console.log("Guarded withoutHash in src/pages/PackagesPage.tsx");
