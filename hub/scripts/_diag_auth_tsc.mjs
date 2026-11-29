import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const hub = "C:\\ECMD\\emerald-coast-detailing-hub";
const authPath = path.join(hub, "src", "components", "EcmdAuthModalController.tsx");

const lines = fs.readFileSync(authPath, "utf8").split(/\r?\n/);
console.log("=== Lines 255-285 of EcmdAuthModalController.tsx ===");
for (let i = 254; i < Math.min(lines.length, 285); i++) {
  console.log(`${i + 1}: ${lines[i]}`);
}

const res = spawnSync("npx", ["tsc", "--noEmit"], {
  cwd: hub,
  encoding: "utf8",
  shell: true,
});
console.log("\n=== npx tsc --noEmit output ===");
console.log(res.stdout || "");
console.log(res.stderr || "");
console.log("Exit status:", res.status);
