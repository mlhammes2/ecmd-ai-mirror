import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Add Min Width & Min Height inputs to EcmdShellCardFramePopupControl
// ============================================================================
const popupPath = path.join(srcDir, "components", "EcmdModalShellPopupControls.tsx");
let popupSrc = fs.readFileSync(popupPath, "utf8").replace(/\r\n/g, "\n");

if (!popupSrc.includes("Min Width")) {
  popupSrc = popupSrc.replace(
    /(<div style=\{\{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 \}\}>\s*\n\s*<label style=\{fieldLabelStyle\}>Max Width)/,
    `<div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <label style={fieldLabelStyle}>Min Width<input type="text" value={String(cur.minWidth ?? "")} placeholder="e.g. 280px" onChange={(e) => update({ minWidth: e.target.value })} style={inputStyle} /></label>
              <label style={fieldLabelStyle}>Min Height<input type="text" value={String(cur.minHeight ?? "")} placeholder="e.g. 160px" onChange={(e) => update({ minHeight: e.target.value })} style={inputStyle} /></label>
            </div>
            $1`
  );
  fs.writeFileSync(popupPath, popupSrc, "utf8");
  console.log("1. Added Min Width & Min Height to EcmdModalShellPopupControls.tsx");
}

// ============================================================================
// 2. Wire cardMinWidth, cardMaxWidth, cardMinHeight, cardMaxHeight into EcmdModalShell.tsx
// ============================================================================
const shellPath = path.join(srcDir, "components", "EcmdModalShell.tsx");
let shellSrc = fs.readFileSync(shellPath, "utf8").replace(/\r\n/g, "\n");

// 2a. Add minWidth & minHeight to ShellCardFrameConfig
if (!shellSrc.includes("minWidth?:")) {
  shellSrc = shellSrc.replace(
    /(export interface ShellCardFrameConfig \{)/,
    `$1\n  minWidth?: string | number | undefined;\n  minHeight?: string | number | undefined;`
  );
}

// 2b. Add top-level props to EcmdModalShellProps
if (!shellSrc.includes("cardMinWidth?:")) {
  shellSrc = shellSrc.replace(
    /(cardHeight\?:[^;]+;)/,
    `$1\n  cardMinWidth?: string | number | undefined;\n  cardMaxWidth?: string | number | undefined;\n  cardMinHeight?: string | number | undefined;\n  cardMaxHeight?: string | number | undefined;`
  );
}

// 2c. Apply resolved minWidth / maxWidth / minHeight / maxHeight on the card style
if (!shellSrc.includes("resolvedCardMinWidth")) {
  // Replace existing maxWidth / maxHeight resolution or inject cleanly right before cardStyle / return
  const hasMaxW = /maxWidth:\s*normalizeModalCssSize\([^)]+\)/.test(shellSrc);
  const hasMaxH = /maxHeight:\s*normalizeModalCssSize\([^)]+\)/.test(shellSrc);

  if (hasMaxW) {
    shellSrc = shellSrc.replace(
      /maxWidth:\s*normalizeModalCssSize\(([^)]+)\)/,
      `minWidth: normalizeModalCssSize(props.cardMinWidth ?? cardFrameCfg.minWidth, undefined),\n    maxWidth: normalizeModalCssSize(props.cardMaxWidth ?? $1)`
    );
  }
  if (hasMaxH) {
    shellSrc = shellSrc.replace(
      /maxHeight:\s*normalizeModalCssSize\(([^)]+)\)/,
      `minHeight: normalizeModalCssSize(props.cardMinHeight ?? cardFrameCfg.minHeight, undefined),\n    maxHeight: normalizeModalCssSize(props.cardMaxHeight ?? $1)`
    );
  }

  // Fallback if destructured props (not `props.card...`) or different variable name for frameCfg
  if (shellSrc.includes("props.cardMinWidth") && !/\(props:\s*EcmdModalShellProps\)/.test(shellSrc)) {
    // Component destructures props in signature: add cardMinWidth, cardMaxWidth, cardMinHeight, cardMaxHeight to destructuring
    shellSrc = shellSrc.replace(
      /(cardHeight(?:\s*=\s*[^,\n]+)?,)/,
      `$1\n  cardMinWidth,\n  cardMaxWidth,\n  cardMinHeight,\n  cardMaxHeight,`
    );
    shellSrc = shellSrc
      .replace(/props\.cardMinWidth/g, "cardMinWidth")
      .replace(/props\.cardMaxWidth/g, "cardMaxWidth")
      .replace(/props\.cardMinHeight/g, "cardMinHeight")
      .replace(/props\.cardMaxHeight/g, "cardMaxHeight");
  }

  // Detect actual frame config variable name (frameCfg vs cardFrameCfg vs cf)
  const frameVarMatch = shellSrc.match(/const\s+(\w+)\s*=\s*(?:useMemo\([^)]*=>\s*)?parse\w*<ShellCardFrameConfig>/);
  const frameVar = frameVarMatch ? frameVarMatch[1] : null;
  if (frameVar && frameVar !== "cardFrameCfg") {
    shellSrc = shellSrc.replace(/cardFrameCfg\./g, `${frameVar}.`);
  }

  // Ensure normalizeModalCssSize accepts undefined fallback cleanly if it expects string
  shellSrc = shellSrc.replace(
    /normalizeModalCssSize\(([^,]+),\s*undefined\)/g,
    '($1 !== undefined && String($1).trim() !== "" ? normalizeModalCssSize($1, "") : undefined)'
  );
}

fs.writeFileSync(shellPath, shellSrc, "utf8");
console.log("2. Wired cardMinWidth, cardMaxWidth, cardMinHeight, cardMaxHeight into EcmdModalShell.tsx");

// ============================================================================
// 3. Register the 4 props on EcmdModalShell in src/plasmic-init.ts
// ============================================================================
const initPath = path.join(srcDir, "plasmic-init.ts");
let initSrc = fs.readFileSync(initPath, "utf8").replace(/\r\n/g, "\n");

if (!initSrc.includes("cardMinWidth:")) {
  initSrc = initSrc.replace(
    /(cardHeight:\s*\{[^\n]+\},)/,
    `$1
    cardMinWidth: { type: "string", defaultValue: "", displayName: "Card Min Width (px, %, vw, rem)" },
    cardMaxWidth: { type: "string", defaultValue: "", displayName: "Card Max Width (px, %, vw, rem)" },
    cardMinHeight: { type: "string", defaultValue: "", displayName: "Card Min Height (px, %, vh, dvh)" },
    cardMaxHeight: { type: "string", defaultValue: "", displayName: "Card Max Height (px, %, vh, dvh)" },`
  );
  fs.writeFileSync(initPath, initSrc, "utf8");
  console.log("3. Registered cardMinWidth, cardMaxWidth, cardMinHeight, cardMaxHeight in src/plasmic-init.ts");
}
