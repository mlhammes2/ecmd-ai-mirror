import fs from "node:fs";
import path from "node:path";

const engPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "lib", "ecmdWhatsIncludedEngine.ts");
let src = fs.readFileSync(engPath, "utf8").replace(/\r\n/g, "\n");

// Remove any leftover `&& !noticeEl` or `|| noticeEl` in paintWhatsIncludedDom
src = src
  .replace(/\s*&&\s*!noticeEl\b/g, "")
  .replace(/\s*\|\|\s*noticeEl\b/g, "")
  .replace(/!noticeEl\s*&&\s*/g, "")
  .replace(/noticeEl\s*\|\|\s*/g, "");

fs.writeFileSync(engPath, src, "utf8");
console.log("Removed leftover noticeEl reference in src/lib/ecmdWhatsIncludedEngine.ts");
