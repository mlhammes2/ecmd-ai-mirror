import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const surfPath = path.join(hubRoot, "src", "components", "EcmdAutomotivePaintSurface.tsx");

if (!fs.existsSync(surfPath)) {
  throw new Error("Missing src/components/EcmdAutomotivePaintSurface.tsx");
}

const raw = fs.readFileSync(surfPath, "utf8").replace(/\r\n/g, "\n");
const lines = raw.split("\n");

const startIdx = Math.max(0, 895);
const endIdx = Math.min(lines.length, 970);
console.log(`--- Inspecting EcmdAutomotivePaintSurface.tsx lines ${startIdx + 1}..${endIdx} ---`);
for (let i = startIdx; i < endIdx; i++) {
  console.log(`${String(i + 1).padStart(4, " ")}: ${lines[i]}`);
}

// Fix stray `)}}` or `)}` right before `{showFloorGlow` or `return (` end
let fixed = raw;
fixed = fixed.replace(
  /(\}\s*\)\s*\n\s*)(\)\}\s*\n)/,
  "$1"
);
fixed = fixed.replace(
  /(\{!resolvedTransparent && \([\s\S]*?webglTubeCanvasRef[\s\S]*?\)\s*\}\s*)\)\}/m,
  "$1}"
);
// Remove any orphan `)}}` or `)}` immediately preceding `{showFloorGlow &&`
fixed = fixed.replace(
  /\n\s*\)\}\}\s*\n(\s*\{showFloorGlow)/m,
  "\n$1"
);
fixed = fixed.replace(
  /\n\s*\)\}\s*\n(\s*\{showFloorGlow)/m,
  "\n$1"
);

if (fixed !== raw) {
  fs.writeFileSync(surfPath, fixed, "utf8");
  console.log("Wrote JSX brace cleanup to src/components/EcmdAutomotivePaintSurface.tsx");
}
