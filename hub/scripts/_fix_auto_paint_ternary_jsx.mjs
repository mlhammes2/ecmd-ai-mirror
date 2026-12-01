import fs from "node:fs";
import path from "node:path";

const mgrPath = path.join("C:\\ECMD\\emerald-coast-detailing-hub", "src", "components", "EcmdDynamicGroupManager.tsx");
let src = fs.readFileSync(mgrPath, "utf8").replace(/\r\n/g, "\n");

// 1. Remove the extra opening `(` before the chained Automotive Paint ternaries
src = src.replace(
  /\) : \(multiTargetGroups\.length > 0 && multiTargetGroups\.every\(\(g\) => g\.attributeProfileId === AUTO_PAINT_PROFILE_ID\) \? \(/,
  ") : multiTargetGroups.length > 0 && multiTargetGroups.every((g) => g.attributeProfileId === AUTO_PAINT_PROFILE_ID) ? ("
);
src = src.replace(
  /\) : \(singleGroup\.attributeProfileId === AUTO_PAINT_PROFILE_ID \? \(/,
  ") : singleGroup.attributeProfileId === AUTO_PAINT_PROFILE_ID ? ("
);

// 2. Remove the duplicate closing `)}` after each `</>`
src = src.replace(
  /(<\/>\s*\n\s*\)\})\s*\n\s*\)\}(\s*\n\s*<\/div>\s*\n\s*\)\s*\n\s*\) : enabledGroups\.length > 0)/,
  "$1$2"
);
src = src.replace(
  /(<\/>\s*\n\s*\)\})\s*\n\s*\)\}(\s*\n\s*<\/div>\s*\n\s*\)\}\s*\n\s*<\/div>\s*\n\s*\);\s*\n\s*\}\)\}\s*\n\s*<\/div>)/,
  "$1$2"
);

fs.writeFileSync(mgrPath, src, "utf8");
console.log("Fixed chained Automotive Paint ternary syntax in src/components/EcmdDynamicGroupManager.tsx");
