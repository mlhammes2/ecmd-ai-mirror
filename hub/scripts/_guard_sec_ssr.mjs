import fs from "node:fs";
import path from "node:path";

const secPath = path.join(
  "C:\\ECMD\\emerald-coast-detailing-hub",
  "src",
  "pages",
  "SecurityPage.tsx"
);

let secCode = fs.readFileSync(secPath, "utf8");
secCode = secCode.replace(
  "function readSupabaseSnapshot(): LiveTableItem[] {\n  const hostEl = document.getElementById(",
  'function readSupabaseSnapshot(): LiveTableItem[] {\n  if (typeof document === "undefined") return FULL_57_TABLES;\n  const hostEl = document.getElementById('
);
fs.writeFileSync(secPath, secCode, "utf8");
console.log("Updated readSupabaseSnapshot SSR guard in SecurityPage.tsx");
