import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Add a live opacity slider to Backdrop & Close in EcmdModalShellPopupControls.tsx
// ============================================================================
const popupPath = path.join(srcDir, "components", "EcmdModalShellPopupControls.tsx");
let popupSrc = fs.readFileSync(popupPath, "utf8").replace(/\r\n/g, "\n");

if (!popupSrc.includes('type="range" min="0" max="1" step="0.05" value={cur.dimOpacity')) {
  popupSrc = popupSrc.replace(
    /<label style=\{fieldLabelStyle\}>Dim Opacity \(0 to 1\)<input type="number" step="0\.05" min="0" max="1" value=\{cur\.dimOpacity \?\? 0\.65\} onChange=\{\(e\) => update\(\{ dimOpacity: Number\(e\.target\.value\) \}\)\} style=\{inputStyle\} \/><\/label>/,
    `<label style={fieldLabelStyle}>
              <span>Dim Opacity ({Math.round((cur.dimOpacity ?? 0.65) * 100)}%)</span>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <input type="range" min="0" max="1" step="0.05" value={cur.dimOpacity ?? 0.65} onChange={(e) => update({ dimOpacity: Number(e.target.value) })} style={{ flex: 1, accentColor: "#0D9488", cursor: "pointer", margin: 0 }} />
                <input type="number" step="0.05" min="0" max="1" value={cur.dimOpacity ?? 0.65} onChange={(e) => update({ dimOpacity: Math.max(0, Math.min(1, Number(e.target.value) || 0)) })} style={{ ...inputStyle, width: 58 }} />
              </div>
            </label>`
  );
  fs.writeFileSync(popupPath, popupSrc, "utf8");
  console.log("1. Upgraded Dim Opacity in EcmdModalShellPopupControls.tsx with a live slider");
}

// ============================================================================
// 2. Ensure top-level dimBackdrop & dimOpacity props are wired in EcmdModalShell.tsx
// ============================================================================
const shellPath = path.join(srcDir, "components", "EcmdModalShell.tsx");
let shellSrc = fs.readFileSync(shellPath, "utf8").replace(/\r\n/g, "\n");

if (!shellSrc.includes("dimBackdrop?:")) {
  shellSrc = shellSrc.replace(
    /(cardMaxHeight\?:[^;]+;)/,
    `$1\n  dimBackdrop?: boolean | undefined;\n  dimOpacity?: number | undefined;`
  );
}

// If component destructures props in signature, add dimBackdrop & dimOpacity
const usesPropsObj = /\(props:\s*EcmdModalShellProps\)/.test(shellSrc);
if (!usesPropsObj && !/\bdimBackdrop\b/.test(shellSrc.slice(0, shellSrc.indexOf("return (")))) {
  shellSrc = shellSrc.replace(
    /(cardMaxHeight(?:\s*=\s*[^,\n]+)?,)/,
    `$1\n  dimBackdrop,\n  dimOpacity,`
  );
}

// Prioritize explicit top-level dimBackdrop / dimOpacity over popup defaults
const pPrefix = usesPropsObj ? "props." : "";
if (!shellSrc.includes(`${pPrefix}dimBackdrop ??`)) {
  shellSrc = shellSrc.replace(
    /(\b\w+\.dimBackdrop\s*\?\?\s*true\b)/,
    `(${pPrefix}dimBackdrop ?? $1)`
  );
}
if (!shellSrc.includes(`${pPrefix}dimOpacity ??`)) {
  shellSrc = shellSrc.replace(
    /(\b\w+\.dimOpacity\s*\?\?\s*0\.65\b)/,
    `(${pPrefix}dimOpacity ?? $1)`
  );
}

fs.writeFileSync(shellPath, shellSrc, "utf8");
console.log("2. Wired top-level dimBackdrop & dimOpacity into EcmdModalShell.tsx");

// ============================================================================
// 3. Register dimBackdrop & dimOpacity at top level of EcmdModalShell in src/plasmic-init.ts
// ============================================================================
const initPath = path.join(srcDir, "plasmic-init.ts");
let initSrc = fs.readFileSync(initPath, "utf8").replace(/\r\n/g, "\n");

if (!initSrc.includes("dimBackdrop:")) {
  initSrc = initSrc.replace(
    /(cardMaxHeight:\s*\{[^\n]+\},)/,
    `$1
    dimBackdrop: { type: "boolean", defaultValue: true, displayName: "Dim Background Behind Modal" },
    dimOpacity: { type: "number", control: "slider", min: 0, max: 1, step: 0.05, defaultValue: 0.65, displayName: "Background Dim Opacity" },`
  );
  fs.writeFileSync(initPath, initSrc, "utf8");
  console.log("3. Registered dimBackdrop & dimOpacity on Modal: Shell in src/plasmic-init.ts");
}
