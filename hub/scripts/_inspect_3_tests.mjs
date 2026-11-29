import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";

function showContext(relFile, needle, radius = 10) {
  const full = path.join(hubRoot, relFile);
  if (!fs.existsSync(full)) {
    console.log(`[MISSING] ${relFile}`);
    return;
  }
  const lines = fs.readFileSync(full, "utf8").split(/\r?\n/);
  const idx = lines.findIndex((l) => l.includes(needle));
  console.log(`\n=== ${relFile} (match "${needle}" at line ${idx + 1}) ===`);
  if (idx === -1) return;
  const start = Math.max(0, idx - radius);
  const end = Math.min(lines.length, idx + radius + 1);
  for (let i = start; i < end; i++) {
    console.log(`${i + 1 === idx + 1 ? ">>" : "  "} L${i + 1}: ${lines[i]}`);
  }
}

showContext("src/test/theme-copy-attributes.test.tsx", "Copy Attributes From", 12);
showContext("src/test/theme-live-state-preview.test.tsx", "Showing", 12);
showContext("src/test/plasmic-controllers.test.tsx", "Attribute Profiles popup", 12);
