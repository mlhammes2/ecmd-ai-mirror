import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";

const res = spawnSync(
  "npx",
  [
    "vitest",
    "run",
    "src/test/theme-live-state-preview.test.tsx",
    "src/test/plasmic-controllers.test.tsx",
    "--no-color",
  ],
  { cwd: hubRoot, encoding: "utf8", shell: true }
);

const out = ((res.stdout || "") + "\n" + (res.stderr || "")).replace(/\x1B\[[0-9;]*[A-Za-z]/g, "");
console.log(out);

// Also print lines around the last 25 lines of each of the 2 failing test blocks
for (const [rel, needle] of [
  ["src/test/theme-live-state-preview.test.tsx", "wires automatic live canvas preview"],
  ["src/test/plasmic-controllers.test.tsx", "Attribute Profiles popup"],
]) {
  const full = path.join(hubRoot, rel);
  const lines = fs.readFileSync(full, "utf8").split(/\r?\n/);
  const start = Math.max(0, lines.findIndex((l) => l.includes(needle)));
  const end = Math.min(lines.length, start + 55);
  console.log(`\n=== ${rel} (${start + 1}..${end}) ===`);
  for (let i = start; i < end; i++) {
    console.log(`L${i + 1}: ${lines[i]}`);
  }
}
