import fs from "node:fs";
import path from "node:path";

const compPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdMsbContainer.tsx");
let src = fs.readFileSync(compPath, "utf8").replace(/\r\n/g, "\n");

src = src
  .replace(/p\?\.msbState/g, 'p?.["msbState"]')
  .replace(/p\?\.id/g, 'p?.["id"]')
  .replace(/p\?\.name/g, 'p?.["name"]');

fs.writeFileSync(compPath, src, "utf8");
console.log("Fixed TS4111 bracket notation in src/components/EcmdMsbContainer.tsx");
