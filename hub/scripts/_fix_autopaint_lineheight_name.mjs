import fs from "node:fs";
import path from "node:path";

const surfPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdAutomotivePaintSurface.tsx");
let surf = fs.readFileSync(surfPath, "utf8").replace(/\r\n/g, "\n");

surf = surf.replace(/\bresolvedFontLineHeight\b/g, "resolvedLineHeightVal");

fs.writeFileSync(surfPath, surf, "utf8");
console.log("Replaced resolvedFontLineHeight -> resolvedLineHeightVal in EcmdAutomotivePaintSurface.tsx");
