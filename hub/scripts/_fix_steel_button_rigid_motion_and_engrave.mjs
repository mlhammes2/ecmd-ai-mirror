import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Fix src/styles/ecmd-brushed-steel-button.css:
//    - Remove CPU box-shadow transition when Alloy motion is active so the
//      3D bottom rim & text stay 100% locked to the GPU transform layer.
//    - Ensure crisp anti-aliased text rendering with zero subpixel drift.
// ============================================================================
const cssPath = path.join(srcDir, "styles", "ecmd-brushed-steel-button.css");
let css = fs.readFileSync(cssPath, "utf8").replace(/\r\n/g, "\n");

if (!css.includes("ECMD_RIGID_BODY_LOCK")) {
  css += `

/* ECMD_RIGID_BODY_LOCK */
.ecmd-steel-button-root[data-ecmd-alloy-motion="true"] .steel-button {
  transition: transform var(--ecmd-motion-ms, 220ms) cubic-bezier(0.22, 1, 0.36, 1) !important;
  will-change: transform;
  backface-visibility: hidden;
  -webkit-font-smoothing: antialiased;
}
.ecmd-steel-button-root[data-ecmd-alloy-motion="true"] .steel-face,
.ecmd-steel-button-root[data-ecmd-alloy-motion="true"] .alloy-content,
.ecmd-steel-button-root[data-ecmd-alloy-motion="true"] .button-label {
  transition: none !important;
  transform: none !important;
  text-rendering: geometricPrecision;
  -webkit-font-smoothing: antialiased;
}
`;
  fs.writeFileSync(cssPath, css, "utf8");
  console.log("1. Added ECMD_RIGID_BODY_LOCK to src/styles/ecmd-brushed-steel-button.css");
}

// ============================================================================
// 2. Update src/components/EcmdBrushedSteelButton.tsx:
//    - Lock button boxShadow to resting rig (no per-frame box-shadow repaint!)
//    - Animate ONLY translate3d(0, offset, 0) on the GPU for rigid-body motion
//    - Add a GPU opacity-only hover lift shadow behind the button
//    - Default engraveDepth to 0.75px so text looks CNC-engraved by default
// ============================================================================
const btnPath = path.join(srcDir, "components", "EcmdBrushedSteelButton.tsx");
let btn = fs.readFileSync(btnPath, "utf8").replace(/\r\n/g, "\n");

// 2a. Default engraveDepth from 0 -> 0.75px so text looks genuinely engraved out of the box
btn = btn.replace(
  /const resolvedEngraveDepth = clampNum\(lblCfg\.engraveDepth \?\? props\.engraveDepth \?\? grpAny\["engraveDepth"\],\s*0,\s*0,\s*3\);/,
  'const resolvedEngraveDepth = clampNum(lblCfg.engraveDepth ?? props.engraveDepth ?? grpAny["engraveDepth"], 0.75, 0, 3);'
);

// 2b. Make engraved text look even crisper (deeper recessed cavity + sharper top cut & bottom specular lip)
btn = btn.replace(
  /const engraveCutColor = resolvedEngraveDepth > 0 \? "rgb\(0 0 0 \/ \.34\)" : "transparent";/,
  'const engraveCutColor = resolvedEngraveDepth > 0 ? "rgb(0 0 0 / .48)" : "transparent";'
);
btn = btn.replace(
  /const engraveLipColor = resolvedEngraveDepth > 0 \? "rgb\(255 255 255 \/ \.46\)" : "transparent";/,
  'const engraveLipColor = resolvedEngraveDepth > 0 ? "rgb(255 255 255 / .62)" : "transparent";'
);

// 2c. Compute static resting rig shadow (so the 3D rim never repaints/stretches during hover lift!)
if (!btn.includes("const restRig = computeAlloyRigShadows")) {
  btn = btn.replace(
    /const rig = computeAlloyRigShadows\(\{([\s\S]*?)offset: motionOffset,\s*\}\);/,
    `const restRig = computeAlloyRigShadows({$1offset: 0,
  });
  const rig = motionOffset > 0
    ? computeAlloyRigShadows({$1offset: motionOffset,
      })
    : restRig;`
  );
}

// 2d. Switch transform to translate3d and transition ONLY transform (no box-shadow lag!)
btn = btn.replace(
  /transform: resolvedLockPosition \? "none" : `translateY\(\$\{fmtPx\(motionOffset\)\}\) translateZ\(0\)`,/,
  'transform: resolvedLockPosition ? "none" : `translate3d(0, ${fmtPx(motionOffset)}, 0)`,'
);
btn = btn.replace(
  /transition: `transform \$\{activeTransitionMs\}ms cubic-bezier\(\.22,1,\.36,1\), box-shadow \$\{activeTransitionMs\}ms cubic-bezier\(\.22,1,\.36,1\)`,/,
  'transition: `transform ${activeTransitionMs}ms cubic-bezier(.22,1,.36,1)`,'
);
btn = btn.replace(
  /transition: `box-shadow \$\{activeTransitionMs\}ms cubic-bezier\(\.22,1,\.36,1\)`,/,
  'transition: "none",'
);

// Pass --ecmd-motion-ms into rootVars
if (!btn.includes("--ecmd-motion-ms")) {
  btn = btn.replace(
    /"--button-height": outerHeight,/,
    '"--button-height": outerHeight,\n    "--ecmd-motion-ms": `${activeTransitionMs}ms`,'
  );
}

// Move activeTransitionMs declaration above rootVars if needed
if (btn.indexOf("const activeTransitionMs") > btn.indexOf("const rootVars")) {
  btn = btn.replace(
    /const activeTransitionMs = active \? resolvedSelectSpeed : hovered \? resolvedHoverSpeed : resolvedSelectSpeed;\n/,
    ""
  );
  btn = btn.replace(
    /const rootVars:/,
    "const activeTransitionMs = active ? resolvedSelectSpeed : hovered ? resolvedHoverSpeed : resolvedSelectSpeed;\n  const rootVars:"
  );
}

// Add GPU-composited hover lift shadow layer right before <button className="steel-button"
if (!btn.includes("data-ecmd-hover-shadow")) {
  btn = btn.replace(
    /(<button\s*\n\s*className="steel-button")/,
    `{isRaised && !isSeamless && !resolvedLockPosition && (
        <span
          aria-hidden="true"
          data-ecmd-hover-shadow="true"
          style={{
            position: "absolute",
            inset: "4px 6px 0px 6px",
            borderRadius: "var(--button-radius)",
            boxShadow: \`\${fmtPx(resolvedShadowX)} \${fmtPx(resolvedShadowY + 6)} \${fmtPx(resolvedShadowBlur + 8)} \${fmtPx(resolvedShadowSpread)} \${resolvedShadowColor}\`,
            opacity: motionOffset < 0 ? 0.55 : 0,
            transition: \`opacity \${activeTransitionMs}ms cubic-bezier(.22,1,.36,1)\`,
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
      )}
      $1`
  );
}

fs.writeFileSync(btnPath, btn, "utf8");
console.log("2. Locked Button: Brushed Steel to rigid-body GPU transform + default 0.75px CNC engraving");
