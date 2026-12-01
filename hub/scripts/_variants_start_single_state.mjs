import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// 1. Default parseVariantsConfig() in EcmdMsbContainer.tsx to start with 1 state only
const compPath = path.join(srcDir, "components", "EcmdMsbContainer.tsx");
let compSrc = fs.readFileSync(compPath, "utf8").replace(/\r\n/g, "\n");

const oldDefaultRe = /return\s*\{\s*\n\s*activeId:\s*"state1",\s*\n\s*states:\s*\[\s*\n\s*\{\s*id:\s*"state1",\s*label:\s*"State 1"\s*\},\s*\n\s*\{\s*id:\s*"state2",\s*label:\s*"State 2"\s*\},\s*\n\s*\],\s*\n\s*\};/;
if (oldDefaultRe.test(compSrc)) {
  compSrc = compSrc.replace(
    oldDefaultRe,
    `return {\n    activeId: "state1",\n    states: [{ id: "state1", label: "State 1" }],\n  };`
  );
  fs.writeFileSync(compPath, compSrc, "utf8");
  console.log("1. Updated EcmdMsbContainer.tsx: new Container: Variants now start with 1 state (State 1)");
} else {
  console.log("1. Note: EcmdMsbContainer.tsx default states already updated.");
}

// 2. Hide state2..state8 in src/plasmic-init.ts until added via "+ Add"
const initPath = path.join(srcDir, "plasmic-init.ts");
let initSrc = fs.readFileSync(initPath, "utf8").replace(/\r\n/g, "\n");

if (!initSrc.includes("parseVariantsConfig")) {
  initSrc = initSrc.replace(
    /import\s*\{\s*EcmdMsbContainer,\s*EcmdVariantsManagerControl\s*\}\s*from\s*"\.\/components\/EcmdMsbContainer";/,
    `import { EcmdMsbContainer, EcmdVariantsManagerControl, parseVariantsConfig } from "./components/EcmdMsbContainer";`
  );
}

for (let n = 2; n <= 8; n++) {
  const slotRe = new RegExp(`state${n}:\\s*\\{\\s*type:\\s*"slot",\\s*displayName:\\s*"State ${n}"\\s*\\},`);
  if (slotRe.test(initSrc)) {
    initSrc = initSrc.replace(
      slotRe,
      `state${n}: { type: "slot", displayName: "State ${n}", hidden: (ps: any) => !parseVariantsConfig(ps?.variantsConfigJson).states.some((s) => s.id === "state${n}") },`
    );
  }
}

fs.writeFileSync(initPath, initSrc, "utf8");
console.log("2. Updated src/plasmic-init.ts: state2..state8 stay hidden until added with + Add");
