import fs from "node:fs";
import path from "node:path";

const modalPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdAttributeProfilesModal.tsx");
let src = fs.readFileSync(modalPath, "utf8").replace(/\r\n/g, "\n");

// Extract the exact Metal Surfaces profile object so we match AttributeProfile's exact keys
const metalMatch = src.match(/\{[^{}]*id:\s*(?:["']metal[^"']*["']|METAL_BUTTON_PROFILE_ID)[\s\S]*?\}/);
if (!metalMatch) {
  throw new Error("Could not locate Metal Surfaces profile literal in EcmdAttributeProfilesModal.tsx");
}

const clonedAutoPaintLiteral = metalMatch[0]
  .replace(/id:\s*(?:["']metal[^"']*["']|METAL_BUTTON_PROFILE_ID)/, 'id: "automotive-paint-surface"')
  .replace(/name:\s*["'][^"']*["']/, 'name: "Automotive Paint Surface"');

// Replace both Automotive Paint Surface literals (built-in array + loadAttributeProfilesStore merge)
const autoPaintRe = /\{[^{}]*id:\s*["']automotive-paint-surface["'][\s\S]*?\}/g;
const count = (src.match(autoPaintRe) || []).length;
src = src.replace(autoPaintRe, clonedAutoPaintLiteral);

fs.writeFileSync(modalPath, src, "utf8");
console.log(`Updated ${count} Automotive Paint Surface literal(s) to match exact AttributeProfile shape`);
