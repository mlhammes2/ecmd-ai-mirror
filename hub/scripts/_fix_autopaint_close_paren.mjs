import fs from "node:fs";
import path from "node:path";

const surfPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdAutomotivePaintSurface.tsx");
let surf = fs.readFileSync(surfPath, "utf8").replace(/\r\n/g, "\n");

// Ensure the `</>` closing the canvas fragment is followed by exactly `      )}`
surf = surf.replace(
  /(\s*<\/>\s*\n)(?:\s*\)\}+?\s*\n)?(\s*\{showFloorGlow && \()/m,
  "$1      )}\n\n$2"
);

fs.writeFileSync(surfPath, surf, "utf8");
console.log("Fixed closing `)}` after `</>` in src/components/EcmdAutomotivePaintSurface.tsx");
