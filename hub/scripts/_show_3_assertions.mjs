import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";

function showRange(relFile, startLine, endLine) {
  const full = path.join(hubRoot, relFile);
  const lines = fs.readFileSync(full, "utf8").split(/\r?\n/);
  console.log(`\n=== ${relFile} (lines ${startLine}-${Math.min(lines.length, endLine)}) ===`);
  for (let i = startLine - 1; i < Math.min(lines.length, endLine); i++) {
    console.log(`  L${i + 1}: ${lines[i]}`);
  }
}

showRange("src/test/theme-copy-attributes.test.tsx", 450, 480);
showRange("src/test/theme-live-state-preview.test.tsx", 265, 290);
showRange("src/test/plasmic-controllers.test.tsx", 598, 622);
