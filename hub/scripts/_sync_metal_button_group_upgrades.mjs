import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

const groupFiles = [
  path.join(srcDir, "components", "EcmdMetalButtonThemeGroupSection.tsx"),
  path.join(srcDir, "components", "EcmdMetalButtonPopupControls.tsx"),
  path.join(srcDir, "components", "EcmdBrushedSteelButton.tsx"),
  path.join(srcDir, "components", "EcmdBrushedMetalButton.tsx"),
  path.join(srcDir, "components", "EcmdBrushedMetalSurface.tsx"),
];

let updatedCount = 0;

for (const file of groupFiles) {
  if (!fs.existsSync(file)) continue;
  let src = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  const before = src;

  // 1. Raise any radius/corner max or Math.min cap of 5 to 300
  src = src.replace(
    /([^\n]*(?:radius|Radius|corner|Corner)[^\n]*\bmax\s*[=:]\s*\{?\s*)5(\s*\}?)/g,
    "$1300$2"
  );
  src = src.replace(
    /([^\n]*(?:radius|Radius|corner|Corner)[^\n]*\bMath\.min\([^,)]+,\s*)5(\s*\))/g,
    "$1300$2"
  );

  // 2. Ensure lockPositionWhenSelected is recognized in component/group state or prop definitions if typed
  if (file.endsWith("EcmdMetalButtonThemeGroupSection.tsx") && !src.includes("lockPositionWhenSelected")) {
    src = src.replace(
      /(interface\s+\w*MetalButton\w*Props[^{]*\{)/,
      "$1\n  lockPositionWhenSelected?: boolean;"
    );
  }

  if (src !== before) {
    fs.writeFileSync(file, src, "utf8");
    updatedCount += 1;
    console.log("Updated:", path.relative(hubRoot, file));
  }
}

// 3. Ensure hover lift lock applies to elements carrying data-ecmd-lock-selected="true"
const cssFile = path.join(srcDir, "styles", "ecmd-brushed-steel-button.css");
if (fs.existsSync(cssFile)) {
  let css = fs.readFileSync(cssFile, "utf8").replace(/\r\n/g, "\n");
  if (!css.includes('[data-ecmd-lock-selected="true"]:hover')) {
    css += `\n[data-ecmd-lock-selected="true"]:hover,\n[data-ecmd-lock-selected="true"] :hover {\n  transform: none !important;\n  translate: 0 0 !important;\n  scale: 1 !important;\n}\n`;
    fs.writeFileSync(cssFile, css, "utf8");
    updatedCount += 1;
    console.log("Updated: src/styles/ecmd-brushed-steel-button.css");
  }
}

console.log("Metal button group files updated:", updatedCount);
