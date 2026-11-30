import fs from "node:fs";
import path from "node:path";

const initPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "plasmic-init.ts");
let src = fs.readFileSync(initPath, "utf8");

src = src
  .replaceAll('name: "Brushed Metal Surface",', 'name: "BrushedMetalSurface",')
  .replaceAll('displayName: "Brushed Metal Surface",', 'displayName: "Brushed Metal Surface",');

fs.writeFileSync(initPath, src, "utf8");
console.log("Updated Brushed Metal Surface registration name to BrushedMetalSurface!");
