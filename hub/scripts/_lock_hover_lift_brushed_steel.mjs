import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// 1. Ensure EcmdBrushedSteelButton.tsx passes data-ecmd-lock-selected on its root & inner button elements
const btnPath = path.join(srcDir, "components", "EcmdBrushedSteelButton.tsx");
if (fs.existsSync(btnPath)) {
  let btnCode = fs.readFileSync(btnPath, "utf8").replace(/\r\n/g, "\n");
  if (!btnCode.includes("lockPositionWhenSelected")) {
    btnCode = btnCode.replace(
      /(function\s+EcmdBrushedSteelButton\s*\(\s*\{)/,
      "$1\n  lockPositionWhenSelected = false,"
    );
  }
  if (!btnCode.includes("data-ecmd-lock-selected")) {
    btnCode = btnCode.replace(
      /(<button\b)/,
      '$1 data-ecmd-lock-selected={lockPositionWhenSelected ? "true" : undefined}'
    );
  }
  fs.writeFileSync(btnPath, btnCode, "utf8");
  console.log("Verified lockPosition attribute in EcmdBrushedSteelButton.tsx");
}

// 2. Lock hover movement/lift when data-ecmd-lock-selected="true" is active
const cssPath = path.join(srcDir, "styles", "ecmd-brushed-steel-button.css");
if (fs.existsSync(cssPath)) {
  let css = fs.readFileSync(cssPath, "utf8").replace(/\r\n/g, "\n");
  css = css.replace(/\/\* ECMD_HOVER_LOCK_START \*\/[\s\S]*?\/\* ECMD_HOVER_LOCK_END \*\/\n?/g, "");

  const hoverLockBlock = `/* ECMD_HOVER_LOCK_START */
[data-ecmd-lock-selected="true"],
[data-ecmd-lock-selected="true"]:hover,
[data-ecmd-lock-selected="true"]:focus-visible,
[data-ecmd-lock-selected="true"]:active,
[data-ecmd-lock-selected="true"] :hover,
[data-ecmd-lock-selected="true"] :focus-visible,
[data-ecmd-lock-selected="true"] :active {
  transform: none !important;
  translate: 0 0 !important;
  scale: 1 !important;
  top: auto !important;
  left: auto !important;
  right: auto !important;
  bottom: auto !important;
}
/* ECMD_HOVER_LOCK_END */
`;

  css = css.trimEnd() + "\n\n" + hoverLockBlock;
  fs.writeFileSync(cssPath, css, "utf8");
  console.log("Updated src/styles/ecmd-brushed-steel-button.css with hover lift lock");
}
