import fs from "node:fs";
import path from "node:path";

const filePath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdSupabaseMicroBoxes.tsx");
let src = fs.readFileSync(filePath, "utf8");

// Replace broken unescaped regex `/^(wix/|hub:src/)/` with safe string replace
src = src.replace(
  /ref\.replace\(\/\^\(wix\||ref\.replace\(\/\^\(wix\/\|hub:src\/\)\/,\s*""\)/g,
  'ref.replace("wix/", "").replace("hub:src/", "")'
);

// Fallback exact line replacement in case partial match differed
src = src.replace(
  /o\.label\.toLowerCase\(\)\.includes\(ref\.replace\([^)]+\)\.toLowerCase\(\)\)/g,
  'o.label.toLowerCase().includes(ref.replace("wix/", "").replace("hub:src/", "").toLowerCase())'
);

fs.writeFileSync(filePath, src, "utf8");
console.log("Fixed regex syntax on line 130 of src/components/EcmdSupabaseMicroBoxes.tsx");
