import fs from "node:fs";
import path from "node:path";

const scoutPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "scripts", "ps-scout.ps1");
if (!fs.existsSync(scoutPath)) {
  throw new Error("Could not find scripts/ps-scout.ps1");
}

let raw = fs.readFileSync(scoutPath, "utf8");
const updated = raw.replace(/\b450\b/g, "4000");

if (updated === raw) {
  console.log("No literal 450 found in scripts/ps-scout.ps1 — inspect lines around line limit to confirm.");
} else {
  fs.writeFileSync(scoutPath, updated, "utf8");
  console.log("Updated scripts/ps-scout.ps1 line limit from 450 to 4000.");
}
