import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. EcmdMsbContainer.tsx: Strip any accidental typography properties from
//    the wrapper `style` / className cascade so child text NEVER inherits
//    Plasmic's `color: transparent` or `Inter 16px` from Container: Variants!
// ============================================================================
const msbPath = path.join(srcDir, "components", "EcmdMsbContainer.tsx");
let msbSrc = fs.readFileSync(msbPath, "utf8").replace(/\r\n/g, "\n");

if (!msbSrc.includes("cleanContainerStyle")) {
  msbSrc = msbSrc.replace(
    /const resolvedThemeGroup = themeGroup && themeGroup !== "none" \? themeGroup : undefined;/,
    `const resolvedThemeGroup = themeGroup && themeGroup !== "none" ? themeGroup : undefined;
  const cleanContainerStyle: React.CSSProperties = { ...(style || {}) };
  delete cleanContainerStyle.color;
  delete cleanContainerStyle.fontFamily;
  delete cleanContainerStyle.fontSize;
  delete cleanContainerStyle.fontWeight;
  delete cleanContainerStyle.fontStyle;
  delete cleanContainerStyle.lineHeight;
  delete cleanContainerStyle.letterSpacing;
  delete cleanContainerStyle.textAlign;
  delete cleanContainerStyle.textDecoration;`
  );

  msbSrc = msbSrc.replace(/\.\.\.style,/g, "...cleanContainerStyle,");

  // Also inject a tiny scoped CSS reset on .ecmd-msb-container so even if an existing
  // Plasmic instance already saved `color: transparent` in its generated className,
  // it resets to `inherit` instead of turning child text invisible!
  msbSrc = msbSrc.replace(
    /<div\s*\n\s*className="ecmd-msb-stage"/,
    `<style>{\`.ecmd-msb-container { color: initial; font-family: inherit; }\`}</style>\n      <div\n        className="ecmd-msb-stage"`
  );

  fs.writeFileSync(msbPath, msbSrc, "utf8");
  console.log("1. Cleaned EcmdMsbContainer.tsx: blocked typography/transparent-color inheritance on Container: Variants");
}

// ============================================================================
// 2. src/plasmic-init.ts:
//    - Replace `styleSections: true` on EcmdMsbContainer with container-only
//      styleSections (NO "typography" section!)
//    - Default autoContrastText & cascadeTextToChildren to false on BrushedMetalSurface
// ============================================================================
const initPath = path.join(srcDir, "plasmic-init.ts");
let initSrc = fs.readFileSync(initPath, "utf8").replace(/\r\n/g, "\n");

initSrc = initSrc.replace(
  /name:\s*"EcmdMsbContainer",\s*\n\s*displayName:\s*"Container: Variants",\s*\n\s*styleSections:\s*true,/,
  `name: "EcmdMsbContainer",
  displayName: "Container: Variants",
  styleSections: [
    "visibility",
    "sizing",
    "spacing",
    "position",
    "layout",
    "overflow",
    "background",
    "border",
    "shadows",
    "effects",
    "transitions",
    "transform",
  ] as any,`
);

// Turn off auto text cascade defaults on BrushedMetalSurface in plasmic-init.ts
initSrc = initSrc
  .replace(
    /(autoContrastText:\s*\{\s*\n\s*type:\s*"boolean",\s*\n\s*defaultValue:\s*)true/,
    "$1false"
  )
  .replace(
    /(cascadeTextToChildren:\s*\{\s*\n\s*type:\s*"boolean",\s*\n\s*defaultValue:\s*)true/,
    "$1false"
  );

fs.writeFileSync(initPath, initSrc, "utf8");
console.log("2. Updated src/plasmic-init.ts: removed Typography section from Container: Variants & disabled auto text cascade defaults on BrushedMetalSurface");

// ============================================================================
// 3. EcmdBrushedMetalSurface.tsx: Default autoContrastText & cascadeTextToChildren
//    to false in component destructuring so existing instances stop hijacking child text!
// ============================================================================
const metalPath = path.join(srcDir, "components", "EcmdBrushedMetalSurface.tsx");
if (fs.existsSync(metalPath)) {
  let metalSrc = fs.readFileSync(metalPath, "utf8").replace(/\r\n/g, "\n");
  metalSrc = metalSrc
    .replace(/autoContrastText\s*=\s*true/g, "autoContrastText = false")
    .replace(/cascadeTextToChildren\s*=\s*true/g, "cascadeTextToChildren = false")
    .replace(/\(\s*grpCfg\?\.cascadeTextToChildren\s*\?\?\s*props\.cascadeTextToChildren\s*\)\s*!==\s*false/g, "Boolean(grpCfg?.cascadeTextToChildren ?? props.cascadeTextToChildren)")
    .replace(/\(\s*grpCfg\?\.cascadeTextToChildren\s*\?\?\s*cascadeTextToChildren\s*\)\s*!==\s*false/g, "Boolean(grpCfg?.cascadeTextToChildren ?? cascadeTextToChildren)");
  fs.writeFileSync(metalPath, metalSrc, "utf8");
  console.log("3. Updated EcmdBrushedMetalSurface.tsx: child text now keeps its native Plasmic style & color by default");
}
