import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Update src/components/EcmdMsbContainer.tsx so Plasmic Design tab styles
//    (Sizing, Layout, Spacing, Background, Border, Shadow) are never overridden
// ============================================================================
const compPath = path.join(srcDir, "components", "EcmdMsbContainer.tsx");
let compSrc = fs.readFileSync(compPath, "utf8").replace(/\r\n/g, "\n");

// Replace root div inline style so it doesn't clobber Plasmic's className styles
const oldRootStyleRe = /style=\{\{\s*\n\s*position:\s*"relative",\s*\n\s*width:\s*"100%",\s*\n\s*height:\s*fixedHeight \|\| "auto",\s*\n\s*overflow:\s*clipOverflow \? "hidden" : "visible",\s*\n\s*perspective:\s*transitionType === "coverflow-3d" \? "1100px" : undefined,\s*\n\s*\.\.\.style,\s*\n\s*\}\}/;

if (!oldRootStyleRe.test(compSrc)) {
  throw new Error("Could not locate root style block in EcmdMsbContainer.tsx");
}

compSrc = compSrc.replace(
  oldRootStyleRe,
  `style={{
        ...(fixedHeight && fixedHeight !== "auto" ? { height: fixedHeight } : {}),
        ...(clipOverflow ? { overflow: "hidden" } : {}),
        ...(transitionType === "coverflow-3d" ? { perspective: "1100px" } : {}),
        ...style,
      }}`
);

// Make inner .ecmd-msb-stage inherit Plasmic's flex layout (direction, gap, align, justify)
const oldStageStyleRe = /style=\{\{\s*\n\s*width:\s*"100%",\s*\n\s*height:\s*fixedHeight && fixedHeight !== "auto" \? "100%" : "auto",\s*\n\s*transformStyle:\s*transitionType === "coverflow-3d" \? "preserve-3d" : undefined,\s*\n\s*willChange:\s*"transform, opacity",\s*\n\s*\.\.\.stageTransform\(\),\s*\n\s*\}\}/;

if (oldStageStyleRe.test(compSrc)) {
  compSrc = compSrc.replace(
    oldStageStyleRe,
    `style={{
            display: "flex",
            flexDirection: "inherit" as any,
            alignItems: "inherit" as any,
            justifyContent: "inherit" as any,
            gap: "inherit" as any,
            width: "100%",
            flex: "1 1 auto",
            transformStyle: transitionType === "coverflow-3d" ? "preserve-3d" : undefined,
            willChange: "transform, opacity",
            ...stageTransform(),
          }}`
  );
}

fs.writeFileSync(compPath, compSrc, "utf8");
console.log("1. Updated EcmdMsbContainer.tsx: removed clobbering inline styles & inherited flex layout");

// ============================================================================
// 2. Unlock all native Design panel sections + defaultStyles in src/plasmic-init.ts
// ============================================================================
const initPath = path.join(srcDir, "plasmic-init.ts");
let initSrc = fs.readFileSync(initPath, "utf8").replace(/\r\n/g, "\n");

if (!initSrc.includes('styleSections: true') || !initSrc.slice(initSrc.indexOf("EcmdMsbContainer")).includes("defaultStyles")) {
  initSrc = initSrc.replace(
    /(registerEcmdComponent\(EcmdMsbContainer,\s*\{\s*\n\s*name:\s*"EcmdMsbContainer",\s*\n\s*displayName:\s*"Container: Variants",)/,
    `$1\n  styleSections: true,\n  defaultStyles: {\n    display: "flex",\n    flexDirection: "column",\n    position: "relative",\n    width: "stretch",\n    maxWidth: "100%",\n  },`
  );
  fs.writeFileSync(initPath, initSrc, "utf8");
  console.log("2. Added styleSections: true & defaultStyles to Container: Variants in src/plasmic-init.ts");
}
