import fs from "node:fs";
import path from "node:path";

const shellPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdModalShell.tsx");
const lines = fs.readFileSync(shellPath, "utf8").replace(/\r\n/g, "\n").split("\n");

console.log("--- EcmdModalShell.tsx lines 190..315 ---");
for (let i = 189; i < Math.min(lines.length, 315); i++) {
  console.log(`${String(i + 1).padStart(4, " ")}: ${lines[i]}`);
}
