import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// 1. Add CSS rule in src/styles/ecmd-brushed-steel-button.css for [data-ecmd-lock-selected="true"]
const cssPath = path.join(srcDir, "styles", "ecmd-brushed-steel-button.css");
if (fs.existsSync(cssPath)) {
  let css = fs.readFileSync(cssPath, "utf8");
  const lockBlock = `
/* Lock movement/position when selected & lockPositionWhenSelected is enabled */
[data-ecmd-lock-selected="true"][data-ecmd-selected="true"],
[data-ecmd-lock-selected="true"][aria-pressed="true"],
[data-ecmd-lock-selected="true"][data-ecmd-selected="true"]:hover,
[data-ecmd-lock-selected="true"][data-ecmd-selected="true"]:active,
[data-ecmd-lock-selected="true"][data-ecmd-selected="true"]:focus-visible {
  transform: none !important;
  translate: none !important;
  scale: 1 !important;
  left: auto !important;
  top: auto !important;
  right: auto !important;
  bottom: auto !important;
}
`;
  if (!css.includes("data-ecmd-lock-selected")) {
    css = css.trimEnd() + "\n" + lockBlock.trimStart();
    fs.writeFileSync(cssPath, css, "utf8");
    console.log("Updated src/styles/ecmd-brushed-steel-button.css");
  }
}

// 2. Helper to wire lockPositionWhenSelected into brushed steel & brushed metal button components
function patchButtonComponent(filePath, componentName) {
  if (!fs.existsSync(filePath)) return;
  let code = fs.readFileSync(filePath, "utf8");
  if (code.includes("lockPositionWhenSelected")) {
    console.log(`Already has lockPositionWhenSelected: ${path.relative(hubRoot, filePath)}`);
    return;
  }

  // Add prop to props type/interface if present
  code = code.replace(
    /(interface\s+\w*Props[^{]*\{)/,
    "$1\n  lockPositionWhenSelected?: boolean;"
  );
  code = code.replace(
    /(type\s+\w*Props\s*=\s*\{)/,
    "$1\n  lockPositionWhenSelected?: boolean;"
  );

  // Destructure lockPositionWhenSelected = false in function signature
  code = code.replace(
    new RegExp(`(function\\s+${componentName}\\s*\\(\\s*\\{)`),
    "$1\n  lockPositionWhenSelected = false,"
  );

  // Attach data-ecmd-lock-selected attribute on the root rendered element if not already present
  code = code.replace(
    /(<button\b|<div\b|<a\b)/,
    '$1 data-ecmd-lock-selected={lockPositionWhenSelected ? "true" : undefined}'
  );

  fs.writeFileSync(filePath, code, "utf8");
  console.log(`Patched ${path.relative(hubRoot, filePath)}`);
}

patchButtonComponent(path.join(srcDir, "components", "EcmdBrushedSteelButton.tsx"), "EcmdBrushedSteelButton");
patchButtonComponent(path.join(srcDir, "components", "EcmdBrushedMetalButton.tsx"), "EcmdBrushedMetalButton");
patchButtonComponent(path.join(srcDir, "components", "EcmdBrushedMetalSurface.tsx"), "EcmdBrushedMetalSurface");

// 3. Expose lockPositionWhenSelected in src/plasmic-init.ts for registered metal/steel button components
const plasmicInitPath = path.join(srcDir, "plasmic-init.ts");
if (fs.existsSync(plasmicInitPath)) {
  let pInit = fs.readFileSync(plasmicInitPath, "utf8");
  for (const sym of ["EcmdBrushedSteelButton", "EcmdBrushedMetalButton", "BrushedMetalButton"]) {
    const marker = `component: ${sym}`;
    const idx = pInit.indexOf(marker);
    if (idx !== -1) {
      const propsIdx = pInit.indexOf("props:", idx);
      if (propsIdx !== -1 && propsIdx - idx < 600) {
        const braceIdx = pInit.indexOf("{", propsIdx);
        if (braceIdx !== -1 && !pInit.slice(braceIdx, braceIdx + 250).includes("lockPositionWhenSelected")) {
          pInit =
            pInit.slice(0, braceIdx + 1) +
            `\n      lockPositionWhenSelected: { type: "boolean", defaultValue: false },` +
            pInit.slice(braceIdx + 1);
        }
      }
    }
  }
  fs.writeFileSync(plasmicInitPath, pInit, "utf8");
  console.log("Updated src/plasmic-init.ts prop definitions where applicable.");
}
