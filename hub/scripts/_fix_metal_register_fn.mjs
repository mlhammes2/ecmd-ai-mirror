import fs from "node:fs";
import path from "node:path";

const initPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "plasmic-init.ts");
let src = fs.readFileSync(initPath, "utf8");

if (!src.includes("registerComponent(")) {
  throw new Error("Could not find registerComponent( in src/plasmic-init.ts");
}

src = src.replaceAll("registerComponent(", "registerEcmdComponent(");
fs.writeFileSync(initPath, src, "utf8");
console.log("Updated src/plasmic-init.ts to use registerEcmdComponent!");
