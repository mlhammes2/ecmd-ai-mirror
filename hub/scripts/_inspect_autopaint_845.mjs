import fs from "node:fs";
import path from "node:path";

const surfPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdAutomotivePaintSurface.tsx");
const lines = fs.readFileSync(surfPath, "utf8").replace(/\r\n/g, "\n").split("\n");

console.log("--- EcmdAutomotivePaintSurface.tsx lines 825..875 ---");
for (let i = 824; i < Math.min(lines.length, 875); i++) {
  console.log(`${String(i + 1).padStart(4, " ")}: ${lines[i]}`);
}
console.log("--- End of file lines 995..end ---");
for (let i = Math.max(0, 994); i < lines.length; i++) {
  console.log(`${String(i + 1).padStart(4, " ")}: ${lines[i]}`);
}
