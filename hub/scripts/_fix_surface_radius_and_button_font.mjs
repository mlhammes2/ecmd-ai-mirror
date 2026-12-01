import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Fix EcmdBrushedMetalSurface.tsx so BOTH Settings Corner Radius AND
//    Plasmic Design-tab Border Radius work immediately!
// ============================================================================
const surfPath = path.join(srcDir, "components", "EcmdBrushedMetalSurface.tsx");
let surf = fs.readFileSync(surfPath, "utf8").replace(/\r\n/g, "\n");

// 1a. Add low-specificity default border-radius: 12px in CSS so Design-tab classes win when no explicit prop is set
if (!surf.includes(":where([data-ecmd-metal-id=")) {
  surf = surf.replace(
    /\[data-ecmd-metal-id="\$\{uid\}"\] \{/,
    `:where([data-ecmd-metal-id="\${uid}"]) {\n  border-radius: 12px;\n}\n[data-ecmd-metal-id="\${uid}"] {`
  );
}

// 1b. Prioritize explicit top-level borderRadius prop over popup/group, and omit inline borderRadius when left at default
const oldRadiusBlock = /const rawRadiusVal =[\s\S]*?\(borderRadius \?\? 12\);/;
const newRadiusBlock = `const hasExplicitBorderRadius =
    borderRadius !== undefined &&
    String(borderRadius).trim() !== "" &&
    String(borderRadius).trim() !== "12px" &&
    borderRadius !== 12;

  const rawRadiusVal = hasExplicitBorderRadius
    ? borderRadius
    : props.radius !== undefined
      ? props.radius
      : geoCfg.radius !== undefined
        ? geoCfg.radius
        : grpCfg?.radius !== undefined
          ? grpCfg.radius
          : undefined;`;

if (oldRadiusBlock.test(surf)) {
  surf = surf.replace(oldRadiusBlock, newRadiusBlock);
}

surf = surf.replace(
  /borderRadius: toCssSize\(rawRadiusVal, "12px"\),/,
  `...(rawRadiusVal !== undefined ? { borderRadius: toCssSize(rawRadiusVal, "12px") } : {}),`
);

fs.writeFileSync(surfPath, surf, "utf8");
console.log("1. Fixed corner radius priority & Design-tab support in src/components/EcmdBrushedMetalSurface.tsx");

// ============================================================================
// 2. Prioritize top-level `font` prop in EcmdBrushedSteelButton.tsx
// ============================================================================
const btnPath = path.join(srcDir, "components", "EcmdBrushedSteelButton.tsx");
let btn = fs.readFileSync(btnPath, "utf8").replace(/\r\n/g, "\n");

btn = btn.replace(
  /const rawFont = lblCfg\.font \?\? props\.font \?\? grpCfg\?\.font \?\? \(isLinearGrain \? '"DM Sans", sans-serif' : undefined\);/,
  `const topFont = typeof props.font === "string" && props.font.trim() ? props.font.trim() : undefined;\n  const rawFont = topFont ?? lblCfg.font ?? grpCfg?.font ?? (isLinearGrain ? '"DM Sans", sans-serif' : undefined);`
);

fs.writeFileSync(btnPath, btn, "utf8");
console.log("2. Prioritized top-level font prop in src/components/EcmdBrushedSteelButton.tsx");

// ============================================================================
// 3. Add top-level Font Family prompt to EcmdBrushedSteelButton in src/plasmic-init.ts
// ============================================================================
const initPath = path.join(srcDir, "plasmic-init.ts");
let initSrc = fs.readFileSync(initPath, "utf8").replace(/\r\n/g, "\n");

const btnStart = initSrc.indexOf("ECMD_BRUSHED_STEEL_BUTTON_START");
const btnEnd = initSrc.indexOf("ECMD_BRUSHED_STEEL_BUTTON_END");
if (btnStart !== -1 && btnEnd !== -1) {
  const section = initSrc.slice(btnStart, btnEnd);
  if (!section.includes("font:")) {
    const updatedSection = section.replace(
      /(label:\s*\{\s*\n\s*type:\s*"string",\s*\n\s*defaultValue:\s*"Exterior",\s*\n\s*displayName:\s*"Button Label",\s*\n\s*\},)/,
      `$1
    font: {
      type: "string",
      displayName: "Font Family",
      placeholder: 'e.g. "DM Sans", sans-serif or inherit',
    },`
    );
    initSrc = initSrc.slice(0, btnStart) + updatedSection + initSrc.slice(btnEnd);
    fs.writeFileSync(initPath, initSrc, "utf8");
    console.log("3. Added top-level Font Family prompt to Button: Brushed Steel in src/plasmic-init.ts");
  }
}
