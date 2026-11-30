import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// 1. Fix src/styles/ecmd-brushed-steel-button.css:
//    Use var(--ecmd-custom-radius, clamp(...)) so custom radius (0px-300px) works 100% on both .steel-button and .steel-face!
//    Also lock hover shadow + active press movement when data-ecmd-lock-selected="true".
const cssPath = path.join(srcDir, "styles", "ecmd-brushed-steel-button.css");
let css = fs.readFileSync(cssPath, "utf8").replace(/\r\n/g, "\n");

css = css.replace(
  /--button-radius:\s*clamp\([^;]+\);/,
  "--button-radius: var(--ecmd-custom-radius, clamp(4px, calc(var(--button-height, 35px) * 0.11), 11px));"
);

// Replace hover rule so it never lifts or expands shadow when data-ecmd-lock-selected="true"
css = css.replace(
  /\.ecmd-steel-button-root\.button-mount:hover\s+\.steel-button:not\(:active\)\s*\{/,
  '.ecmd-steel-button-root.button-mount:not([data-ecmd-lock-selected="true"]):hover .steel-button:not(:active) {'
);

// Also prevent :active downward press shift when locked
css = css.replace(
  /\.ecmd-steel-button-root\s+\.steel-button:active\s*\{/,
  '.ecmd-steel-button-root:not([data-ecmd-lock-selected="true"]) .steel-button:active {'
);

fs.writeFileSync(cssPath, css, "utf8");
console.log("1. Fixed --button-radius inheritance & hover/active lock in ecmd-brushed-steel-button.css");

// 2. Update src/components/EcmdBrushedSteelButton.tsx:
//    - Clean out temporary __ecmdRadiusRaw snippet
//    - Support grpCfg?.lockPositionWhenSelected from Site Themes Metal Button Groups
//    - Set --ecmd-custom-radius and --button-radius up to 300px (and directly on .steel-button too)
const btnPath = path.join(srcDir, "components", "EcmdBrushedSteelButton.tsx");
let btn = fs.readFileSync(btnPath, "utf8").replace(/\r\n/g, "\n");

btn = btn.replace(/^\s*const __ecmdRadiusRaw[\s\S]*?ECMD_RADIUS_SYNC_MARKER\n/m, "");

btn = btn.replace(
  /const lockPositionWhenSelected = Boolean\([^;]+\);/,
  "const rawPropLock = (props as { lockPositionWhenSelected?: boolean } | undefined)?.lockPositionWhenSelected;"
);

if (!btn.includes("const resolvedLockPosition =")) {
  btn = btn.replace(
    /const resolvedRadius = geoCfg\.radius \?\? props\.radius \?\? grpCfg\?\.radius;/,
    `const resolvedLockPosition = Boolean(rawPropLock ?? (behCfg as { lockPositionWhenSelected?: boolean }).lockPositionWhenSelected ?? (grpCfg as { lockPositionWhenSelected?: boolean } | null)?.lockPositionWhenSelected ?? false);\n  const resolvedRadius = geoCfg.radius ?? props.radius ?? grpCfg?.radius;`
  );
}

btn = btn.replace(
  /data-ecmd-lock-selected=\{lockPositionWhenSelected \? "true" : undefined\}/g,
  'data-ecmd-lock-selected={resolvedLockPosition ? "true" : undefined}'
);

// Update rootVars clamp from 180 to 300 and emit --ecmd-custom-radius
btn = btn.replace(
  /\?\s*\{\s*"--button-radius":\s*`\$\{clampNum\(resolvedRadius,\s*4,\s*0,\s*180\)\}px`\s*\}/,
  '? { "--ecmd-custom-radius": `${clampNum(resolvedRadius, 4, 0, 300)}px`, "--button-radius": `${clampNum(resolvedRadius, 4, 0, 300)}px` }'
);

fs.writeFileSync(btnPath, btn, "utf8");
console.log("2. Updated EcmdBrushedSteelButton.tsx (0-300px radius + group lockPositionWhenSelected)");

// 3. Update src/components/EcmdMetalButtonPopupControls.tsx:
//    - Raise Corner Radius slider max from 100 -> 300px
//    - Add Lock Hover / Click Movement checkbox inside Click Mode & Glow Lighting popup too
const popupPath = path.join(srcDir, "components", "EcmdMetalButtonPopupControls.tsx");
let popup = fs.readFileSync(popupPath, "utf8").replace(/\r\n/g, "\n");

if (!popup.includes("lockPositionWhenSelected?: boolean;")) {
  popup = popup.replace(
    /export interface MetalButtonBehaviorGlowPopupConfig \{/,
    "export interface MetalButtonBehaviorGlowPopupConfig {\n  lockPositionWhenSelected?: boolean;"
  );
}

popup = popup.replace(
  /(label="Corner Radius"[\s\S]{0,120}?max=\{)100(\})/,
  "$1300$2"
);

if (!popup.includes("Prevent Hover Lift & Click Movement")) {
  popup = popup.replace(
    /(Start Enabled \/ Selected By Default\s*<\/label>)/,
    `$1
              <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11.5, fontWeight: 600, cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={Boolean(cur.lockPositionWhenSelected)}
                  onChange={(e) => update({ lockPositionWhenSelected: e.target.checked })}
                />
                Prevent Hover Lift &amp; Click Movement
              </label>`
  );
}

fs.writeFileSync(popupPath, popup, "utf8");
console.log("3. Updated EcmdMetalButtonPopupControls.tsx (Corner Radius max 300px + Hover Lock toggle)");

// 4. Sync both upgrades into Site Themes -> Metal Button Group (EcmdMetalButtonThemeGroupSection.tsx)
const grpPath = path.join(srcDir, "components", "EcmdMetalButtonThemeGroupSection.tsx");
if (fs.existsSync(grpPath)) {
  let grp = fs.readFileSync(grpPath, "utf8").replace(/\r\n/g, "\n");

  // Raise any Corner Radius max 100 -> 300 inside Metal Button Theme Group Section
  grp = grp.replace(
    /(Corner Radius[\s\S]{0,160}?max[=:]\s*\{?\s*)100(\s*\}?)/g,
    "$1300$2"
  );
  grp = grp.replace(
    /(radius[\s\S]{0,80}?Math\.min\([^,]+,\s*)100(\))/g,
    "$1300$2"
  );

  // Add lockPositionWhenSelected to ResolvedMetalGroupProps / state if not already present
  if (!grp.includes("lockPositionWhenSelected")) {
    grp = grp.replace(
      /(export interface ResolvedMetalGroupProps\s*\{)/,
      "$1\n  lockPositionWhenSelected?: boolean;"
    );
    grp = grp.replace(
      /(radius\?:\s*number;)/,
      "$1\n  lockPositionWhenSelected?: boolean;"
    );
  }

  fs.writeFileSync(grpPath, grp, "utf8");
  console.log("4. Synced 300px Corner Radius & lockPositionWhenSelected into EcmdMetalButtonThemeGroupSection.tsx");
}
