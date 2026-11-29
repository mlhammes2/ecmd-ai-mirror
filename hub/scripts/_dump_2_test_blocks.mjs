import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";

function dumpAround(relFile, needle, before = 6, after = 6) {
  const full = path.join(hubRoot, relFile);
  const lines = fs.readFileSync(full, "utf8").split(/\r?\n/);
  const idx = lines.findIndex((l) => l.includes(needle));
  console.log(`\n=== ${relFile} ("${needle}" at line ${idx + 1}) ===`);
  if (idx === -1) return;
  for (let i = Math.max(0, idx - before); i < Math.min(lines.length, idx + after + 1); i++) {
    console.log(`${i === idx ? ">>" : "  "} L${i + 1}: ${lines[i]}`);
  }
}

dumpAround("src/test/theme-live-state-preview.test.tsx", "Showing", 4, 14);
dumpAround("src/test/plasmic-controllers.test.tsx", "Attribute Profiles popup", 0, 28);
