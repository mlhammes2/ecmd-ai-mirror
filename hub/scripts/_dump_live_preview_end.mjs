import fs from "node:fs";
import path from "node:path";

const full = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "test", "theme-live-state-preview.test.tsx");
const lines = fs.readFileSync(full, "utf8").split(/\r?\n/);
const start = Math.max(0, lines.findIndex((l) => l.includes("wires automatic live canvas preview")));
for (let i = start; i < lines.length; i++) {
  console.log(`L${i + 1}: ${lines[i]}`);
}
