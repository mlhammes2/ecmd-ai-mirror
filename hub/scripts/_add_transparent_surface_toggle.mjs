import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. EcmdMetalButtonPopupControls.tsx: add transparentSurface to Finish popup
// ============================================================================
const popupPath = path.join(srcDir, "components", "EcmdMetalButtonPopupControls.tsx");
let popupSrc = fs.readFileSync(popupPath, "utf8").replace(/\r\n/g, "\n");

if (!popupSrc.includes("transparentSurface?:")) {
  popupSrc = popupSrc.replace(
    /export interface MetalButtonFinishPopupConfig \{/,
    "export interface MetalButtonFinishPopupConfig {\n  transparentSurface?: boolean | undefined;"
  );

  popupSrc = popupSrc.replace(
    /(<span style=\{sectionTitleStyle\}>Surface Mounting Profile<\/span>)/,
    `$1
              <label style={{ display: "flex", alignItems: "center", gap: 7, fontSize: 11.5, fontWeight: 700, color: "#0F766E", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={Boolean(cur.transparentSurface)}
                  onChange={(e) => update({ transparentSurface: e.target.checked })}
                />
                Transparent Surface (Hide Metal Fill, Grain &amp; Rim)
              </label>`
  );

  fs.writeFileSync(popupPath, popupSrc, "utf8");
  console.log("1. Added transparentSurface toggle to EcmdMetalButtonPopupControls.tsx");
}

// ============================================================================
// 2. EcmdMetalButtonThemeGroupSection.tsx: add transparentSurface to Metal Surfaces Group
//    (both shared config and per-theme Light/Dark palette override)
// ============================================================================
const grpPath = path.join(srcDir, "components", "EcmdMetalButtonThemeGroupSection.tsx");
let grpSrc = fs.readFileSync(grpPath, "utf8").replace(/\r\n/g, "\n");

if (!grpSrc.includes("transparentSurface?:")) {
  grpSrc = grpSrc.replace(
    /export interface MetalButtonPaletteSlice \{/,
    "export interface MetalButtonPaletteSlice {\n  transparentSurface?: boolean | undefined;"
  );
  grpSrc = grpSrc.replace(
    /export interface MetalButtonGroupConfig \{/,
    "export interface MetalButtonGroupConfig {\n  transparentSurface?: boolean | undefined;"
  );
  grpSrc = grpSrc.replace(
    /export interface ResolvedMetalGroupProps \{/,
    "export interface ResolvedMetalGroupProps {\n  transparentSurface?: boolean | undefined;"
  );

  grpSrc = grpSrc.replace(
    /const resolvedMatchSides = pickPal\("matchSides"\) !== undefined \? pickPal\("matchSides"\) : cfg\.matchSides;/,
    `const resolvedMatchSides = pickPal("matchSides") !== undefined ? pickPal("matchSides") : cfg.matchSides;\n    const resolvedTransparent = pickPal("transparentSurface") !== undefined ? pickPal("transparentSurface") : cfg.transparentSurface;`
  );

  grpSrc = grpSrc.replace(
    /\.\.\.\(cfg\.mounting !== undefined \? \{ mounting: cfg\.mounting \} : \{\}\),/,
    `...(resolvedTransparent !== undefined ? { transparentSurface: resolvedTransparent } : {}),\n      ...(cfg.mounting !== undefined ? { mounting: cfg.mounting } : {}),`
  );

  grpSrc = grpSrc.replace(
    /(<span style=\{secTitle\}>Surface Mounting &amp; Rim Sync<\/span>)/,
    `$1
            <label style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 700, color: "#0F766E", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={Boolean(pal.transparentSurface ?? cfg.transparentSurface)}
                onChange={(e) => {
                  patchShared({ transparentSurface: e.target.checked });
                  patchPalette({ transparentSurface: e.target.checked });
                }}
                style={{ accentColor: "#0D9488" }}
              />
              Transparent Surface (Hide Metal Fill, Grain &amp; Rim)
            </label>`
  );

  fs.writeFileSync(grpPath, grpSrc, "utf8");
  console.log("2. Added transparentSurface toggle & live sync to EcmdMetalButtonThemeGroupSection.tsx");
}

// ============================================================================
// 3. EcmdBrushedMetalSurface.tsx: apply transparentSurface cleanly
// ============================================================================
const surfPath = path.join(srcDir, "components", "EcmdBrushedMetalSurface.tsx");
let surfSrc = fs.readFileSync(surfPath, "utf8").replace(/\r\n/g, "\n");

if (!surfSrc.includes("transparentSurface?:")) {
  surfSrc = surfSrc.replace(
    /allowOverflow\?: boolean \| undefined;/,
    "allowOverflow?: boolean | undefined;\n  transparentSurface?: boolean | undefined;"
  );

  surfSrc = surfSrc.replace(
    /const isSeamless = resolvedMounting === "Flush seamless";/,
    `const resolvedTransparent = Boolean(props.transparentSurface ?? finCfg.transparentSurface ?? grpCfg?.transparentSurface ?? false);\n  const isSeamless = resolvedMounting === "Flush seamless" || resolvedTransparent;`
  );

  surfSrc = surfSrc.replace(
    /background-color: var\(--metal-tint\);\n\s*background-image: \$\{bgImageCss\};/,
    `background-color: \${resolvedTransparent ? "transparent" : "var(--metal-tint)"};\n  background-image: \${resolvedTransparent ? "none" : bgImageCss};`
  );

  surfSrc = surfSrc.replace(
    /\[data-ecmd-metal-id="\$\{uid\}"\]::before \{\n\s*background: \$\{sheenBgCss\};\n\s*opacity: var\(--highlight-intensity\);\n\}/,
    `[data-ecmd-metal-id="\${uid}"]::before {\n  background: \${resolvedTransparent ? "none" : sheenBgCss};\n  opacity: \${resolvedTransparent ? 0 : "var(--highlight-intensity)"};\n}`
  );

  surfSrc = surfSrc.replace(
    /\[data-ecmd-metal-id="\$\{uid\}"\]::after \{\n\s*background-image: \$\{grainUri\};\n\s*background-repeat: repeat;\n\s*background-size: \$\{grainSize\};\n\s*mix-blend-mode: multiply;\n\s*opacity: var\(--grain-opacity\);\n\}/,
    `[data-ecmd-metal-id="\${uid}"]::after {\n  background-image: \${resolvedTransparent ? "none" : grainUri};\n  background-repeat: repeat;\n  background-size: \${grainSize};\n  mix-blend-mode: multiply;\n  opacity: \${resolvedTransparent ? 0 : "var(--grain-opacity)"};\n}`
  );

  surfSrc = surfSrc.replace(
    /isRadialGrain,\n\s*\];/,
    `isRadialGrain,\n    resolvedTransparent,\n  ];`
  );

  surfSrc = surfSrc.replace(
    /data-ecmd-mounting=\{resolvedMounting\}/,
    `data-ecmd-mounting={resolvedMounting}\n      data-ecmd-transparent={resolvedTransparent ? "true" : "false"}`
  );

  fs.writeFileSync(surfPath, surfSrc, "utf8");
  console.log("3. Wired transparentSurface into EcmdBrushedMetalSurface.tsx");
}

// ============================================================================
// 4. EcmdBrushedSteelButton.tsx: also honor transparentSurface from prop/popup/group
// ============================================================================
const btnPath = path.join(srcDir, "components", "EcmdBrushedSteelButton.tsx");
let btnSrc = fs.readFileSync(btnPath, "utf8").replace(/\r\n/g, "\n");

if (!btnSrc.includes("transparentSurface?:")) {
  btnSrc = btnSrc.replace(
    /lockPositionWhenSelected\?: boolean \| undefined;/,
    "transparentSurface?: boolean | undefined;\n  lockPositionWhenSelected?: boolean | undefined;"
  );

  btnSrc = btnSrc.replace(
    /const isSeamless = resolvedMounting === "Flush seamless";/,
    `const resolvedTransparent = Boolean(props.transparentSurface ?? finCfg.transparentSurface ?? grpAny["transparentSurface"] ?? false);\n  const isSeamless = resolvedMounting === "Flush seamless" || resolvedTransparent;`
  );

  btnSrc = btnSrc.replace(
    /const hasCustomRadialOverlay =\n\s*!isLinearGrain && \(hasCustomTint \|\| resolvedHighlight !== 65 \|\| resolvedAngle !== 110 \|\| resolvedGrain !== 18\);/,
    `const hasCustomRadialOverlay =\n    !resolvedTransparent && !isLinearGrain && (hasCustomTint || resolvedHighlight !== 65 || resolvedAngle !== 110 || resolvedGrain !== 18);`
  );

  btnSrc = btnSrc.replace(
    /if \(isLinearGrain\) \{/,
    `if (resolvedTransparent) {
      rules.push(\`
[data-ecmd-steel-btn="\${btnUid}"],
[data-ecmd-steel-btn="\${btnUid}"] .steel-face {
  background: transparent !important;
  background-image: none !important;
  box-shadow: none !important;
}
[data-ecmd-steel-btn="\${btnUid}"] .steel-face::before,
[data-ecmd-steel-btn="\${btnUid}"] .steel-face::after {
  opacity: 0 !important;
  background: none !important;
}
\`);
    } else if (isLinearGrain) {`
  );

  btnSrc = btnSrc.replace(
    /isLinearGrain,\n\s*resolvedTint,/,
    `resolvedTransparent,\n    isLinearGrain,\n    resolvedTint,`
  );

  btnSrc = btnSrc.replace(
    /data-ecmd-mounting=\{resolvedMounting\}/,
    `data-ecmd-mounting={resolvedMounting}\n      data-ecmd-transparent={resolvedTransparent ? "true" : "false"}`
  );

  fs.writeFileSync(btnPath, btnSrc, "utf8");
  console.log("4. Wired transparentSurface into EcmdBrushedSteelButton.tsx");
}

// ============================================================================
// 5. src/plasmic-init.ts: expose Transparent Surface toggle on BrushedMetalSurface
//    and EcmdBrushedSteelButton right in the Settings panel!
// ============================================================================
const initPath = path.join(srcDir, "plasmic-init.ts");
let initSrc = fs.readFileSync(initPath, "utf8").replace(/\r\n/g, "\n");

if (!initSrc.includes("transparentSurface:")) {
  // Add to BrushedMetalSurface right above grainStyle
  initSrc = initSrc.replace(
    /(name:\s*"BrushedMetalSurface"[\s\S]{0,1200}?)(\n\s*grainStyle:\s*\{)/,
    `$1
    transparentSurface: {
      type: "boolean",
      defaultValue: false,
      displayName: "Transparent Surface",
      description: "Makes the metal surface fill, grain, rim, and shadow completely transparent.",
    },$2`
  );

  // Add to EcmdBrushedSteelButton right above mounting
  initSrc = initSrc.replace(
    /(name:\s*"EcmdBrushedSteelButton"[\s\S]{0,500}?)(\n\s*mounting:\s*\{)/,
    `$1
      transparentSurface: {
        type: "boolean",
        defaultValue: false,
        displayName: "Transparent Surface",
      },$2`
  );

  fs.writeFileSync(initPath, initSrc, "utf8");
  console.log("5. Registered transparentSurface toggle in src/plasmic-init.ts");
}

// ============================================================================
// 6. Add test coverage in src/test/brushed-metal-surface-alloy.test.tsx
// ============================================================================
const testPath = path.join(srcDir, "test", "brushed-metal-surface-alloy.test.tsx");
let testSrc = fs.readFileSync(testPath, "utf8").replace(/\r\n/g, "\n");
if (!testSrc.includes("transparentSurface")) {
  testSrc = testSrc.replace(
    /\}\);\s*$/,
    `
  it("supports transparentSurface toggle directly and via Metal Surfaces group", () => {
    const direct = render(
      <EcmdBrushedMetalSurface transparentSurface={true}>
        <span>Clear Tray</span>
      </EcmdBrushedMetalSurface>
    );
    const directRoot = direct.container.querySelector(".ecmd-brushed-metal-surface") as HTMLElement;
    expect(directRoot.getAttribute("data-ecmd-transparent")).toBe("true");
    expect(direct.container.innerHTML).toContain("background-color: transparent");

    publishActiveMetalButtonGroups("cl", [
      {
        id: 9,
        selector: ".clear-metal-group",
        breakpointTarget: "all",
        config: { enabled: true, transparentSurface: true },
      },
    ]);
    const grouped = render(
      <EcmdBrushedMetalSurface customClass="clear-metal-group">
        <span>Group Clear Tray</span>
      </EcmdBrushedMetalSurface>
    );
    const grpRoot = grouped.container.querySelector(".ecmd-brushed-metal-surface") as HTMLElement;
    expect(grpRoot.getAttribute("data-ecmd-transparent")).toBe("true");
    publishActiveMetalButtonGroups("cl", []);
  });
});
`
  );
  fs.writeFileSync(testPath, testSrc, "utf8");
  console.log("6. Added transparentSurface unit tests to brushed-metal-surface-alloy.test.tsx");
}
