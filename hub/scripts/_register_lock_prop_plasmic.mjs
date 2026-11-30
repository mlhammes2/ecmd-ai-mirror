import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// 1. Ensure EcmdBrushedSteelButton.tsx accepts & applies lockPositionWhenSelected
const btnPath = path.join(srcDir, "components", "EcmdBrushedSteelButton.tsx");
if (!fs.existsSync(btnPath)) {
  throw new Error("Missing src/components/EcmdBrushedSteelButton.tsx");
}

let btnCode = fs.readFileSync(btnPath, "utf8").replace(/\r\n/g, "\n");
if (!btnCode.includes("lockPositionWhenSelected")) {
  btnCode = btnCode.replace(
    /(function\s+EcmdBrushedSteelButton\s*\(\s*\{)/,
    "$1\n  lockPositionWhenSelected = false,"
  );
  btnCode = btnCode.replace(
    /(<button\b)/,
    '$1 data-ecmd-lock-selected={lockPositionWhenSelected ? "true" : undefined}'
  );
  fs.writeFileSync(btnPath, btnCode, "utf8");
  console.log("Updated EcmdBrushedSteelButton.tsx");
}

// 2. Explicitly register lockPositionWhenSelected inside EcmdBrushedSteelButton's props object in src/plasmic-init.ts
const initPath = path.join(srcDir, "plasmic-init.ts");
if (!fs.existsSync(initPath)) {
  throw new Error("Missing src/plasmic-init.ts");
}

let initCode = fs.readFileSync(initPath, "utf8").replace(/\r\n/g, "\n");
const regIdx = initCode.indexOf("EcmdBrushedSteelButton");
if (regIdx !== -1) {
  const propsStart = initCode.indexOf("props:", regIdx);
  const propsBraceStart = propsStart !== -1 ? initCode.indexOf("{", propsStart) : -1;
  if (propsBraceStart !== -1 && propsBraceStart - regIdx < 1200) {
    const sliceAfterBrace = initCode.slice(propsBraceStart + 1, propsBraceStart + 600);
    if (!sliceAfterBrace.includes("lockPositionWhenSelected")) {
      const propEntry = `\n      lockPositionWhenSelected: {\n        type: "boolean",\n        displayName: "Lock Position When Selected",\n        defaultValue: false,\n      },`;
      initCode =
        initCode.slice(0, propsBraceStart + 1) +
        propEntry +
        initCode.slice(propsBraceStart + 1);
      fs.writeFileSync(initPath, initCode, "utf8");
      console.log("Registered lockPositionWhenSelected on EcmdBrushedSteelButton in src/plasmic-init.ts");
    } else {
      console.log("lockPositionWhenSelected already registered in src/plasmic-init.ts");
    }
  }
}
