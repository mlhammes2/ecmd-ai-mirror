import fs from "node:fs";
import path from "node:path";

const filePath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdMetalButtonPopupControls.tsx");
let code = fs.readFileSync(filePath, "utf8").replace(/\r\n/g, "\n");

code = code.replace('.replace(/+/g, " ")', '.replace(/\\+/g, " ")');

fs.writeFileSync(filePath, code, "utf8");
console.log("Fixed /+/g -> /\\+/g regex in EcmdMetalButtonPopupControls.tsx");
