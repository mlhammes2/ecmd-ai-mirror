import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// 1. Update displayName & prop labels in src/plasmic-init.ts
const initPath = path.join(srcDir, "plasmic-init.ts");
let initSrc = fs.readFileSync(initPath, "utf8").replace(/\r\n/g, "\n");

initSrc = initSrc
  .replace(/displayName:\s*"Container: MSB"/g, 'displayName: "Container: Variants"')
  .replace(
    /description:\s*"Multi-State Box container with built-in 3D Coverflow, Inner-Slide, and Fade state transitions \+ MSB Site Theme Group\."/g,
    'description: "Animated Variants container with built-in 3D Coverflow, Inner-Slide, and Fade transitions + Variants Site Theme Group."'
  )
  .replace(/displayName:\s*"MSB ID"/g, 'displayName: "Container ID"')
  .replace(/displayName:\s*"Active State"/g, 'displayName: "Active Variant"')
  .replace(/displayName:\s*"Studio: Show All States"/g, 'displayName: "Studio: Show All Variants"')
  .replace(/options:\s*\["msb",\s*"none"\],\s*\n\s*defaultValue:\s*"msb"/g, 'options: ["variants", "none"],\n      defaultValue: "variants"');

fs.writeFileSync(initPath, initSrc, "utf8");
console.log("1. Renamed Container: MSB -> Container: Variants in src/plasmic-init.ts");

// 2. Update default themeGroup in src/components/EcmdMsbContainer.tsx
const compPath = path.join(srcDir, "components", "EcmdMsbContainer.tsx");
if (fs.existsSync(compPath)) {
  let compSrc = fs.readFileSync(compPath, "utf8").replace(/\r\n/g, "\n");
  compSrc = compSrc.replace(/themeGroup = "msb"/g, 'themeGroup = "variants"');
  fs.writeFileSync(compPath, compSrc, "utf8");
  console.log("2. Updated default themeGroup -> 'variants' in EcmdMsbContainer.tsx");
}
