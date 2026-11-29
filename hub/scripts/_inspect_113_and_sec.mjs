import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const pkgPath = path.join(hubRoot, "src", "pages", "PackagesPage.tsx");
const secPath = path.join(hubRoot, "src", "pages", "SecurityPage.tsx");

const lines = fs.readFileSync(pkgPath, "utf8").split(/\r?\n/);
console.log("=== PackagesPage.tsx lines 95-125 ===");
for (let idx = 94; idx < Math.min(lines.length, 125); idx++) {
  console.log(String(idx + 1) + ": " + lines[idx]);
}

let secCode = fs.readFileSync(secPath, "utf8");
secCode = secCode.replace(
  /const hostEl = document\.getElementById\("ecmd-supabase-live-json"\);/,
  'if (typeof document === "undefined") return FULL_57_TABLES;\n  const hostEl = document.getElementById("ecmd-supabase-live-json");'
);
fs.writeFileSync(secPath, secCode, "utf8");
console.log("Updated SecurityPage.tsx SSR guard");
