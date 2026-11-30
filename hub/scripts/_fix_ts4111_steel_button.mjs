import fs from "node:fs";
import path from "node:path";

const filePath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdBrushedSteelButton.tsx");
let code = fs.readFileSync(filePath, "utf8").replace(/\r\n/g, "\n");

// Convert grpAny.<prop> and BUILTIN_ICON_PATHS.<prop> to bracket notation for strict TS4111
code = code.replace(/\bgrpAny\.([a-zA-Z0-9_]+)\b/g, 'grpAny["$1"]');
code = code.replace(/\bBUILTIN_ICON_PATHS\.([a-zA-Z0-9_]+)\b/g, 'BUILTIN_ICON_PATHS["$1"]');

fs.writeFileSync(filePath, code, "utf8");
console.log("Converted index-signature accesses to bracket notation in EcmdBrushedSteelButton.tsx");
