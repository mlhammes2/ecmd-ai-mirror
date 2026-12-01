import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// 1. Re-register `children` slot in src/plasmic-init.ts so Plasmic restores all existing elements
const initPath = path.join(srcDir, "plasmic-init.ts");
let initSrc = fs.readFileSync(initPath, "utf8").replace(/\r\n/g, "\n");

if (!initSrc.slice(initSrc.indexOf("EcmdMsbContainer")).includes('children: { type: "slot"')) {
  initSrc = initSrc.replace(
    /(state1:\s*\{\s*type:\s*"slot",\s*displayName:\s*"State 1"\s*\},)/,
    `children: { type: "slot", displayName: "Recovered Content (Drag to States)" },\n    $1`
  );
  fs.writeFileSync(initPath, initSrc, "utf8");
  console.log("1. Re-registered `children` slot on Container: Variants in src/plasmic-init.ts");
} else {
  console.log("1. `children` slot is already registered.");
}

// 2. Ensure EcmdMsbContainer.tsx renders both `children` and `state1` when on state1 so nothing is masked
const compPath = path.join(srcDir, "components", "EcmdMsbContainer.tsx");
let compSrc = fs.readFileSync(compPath, "utf8").replace(/\r\n/g, "\n");

compSrc = compSrc.replace(
  /state1:\s*state1 \?\? children \?\? null,/,
  `state1: <>{children}{state1}</>,`
);

fs.writeFileSync(compPath, compSrc, "utf8");
console.log("2. Updated state1 in EcmdMsbContainer.tsx to render both recovered children and state1");
