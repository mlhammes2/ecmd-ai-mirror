import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Fix EcmdAutomotivePaintThemeGroupSection.tsx:
//    - Trigger post-mount re-check so elRef.current is non-null for el.matches()
//    - Match `.ecmd-automotive-paint-surface` automatically for any Paint Surface
// ============================================================================
const secPath = path.join(srcDir, "components", "EcmdAutomotivePaintThemeGroupSection.tsx");
let sec = fs.readFileSync(secPath, "utf8").replace(/\r\n/g, "\n");

if (!sec.includes("selTokens.includes(\".ecmd-automotive-paint-surface\")")) {
  sec = sec.replace(
    /const classMatch = selTokens\.some\(\(tok\) => \{/,
    `const defaultSurfaceMatch = selTokens.includes(".ecmd-automotive-paint-surface");\n    const classMatch = defaultSurfaceMatch || selTokens.some((tok) => {`
  );
}

if (!sec.includes("setTick((t) => t + 1); // post-mount")) {
  sec = sec.replace(
    /const bump = \(\) => setTick\(\(t\) => t \+ 1\);/,
    `const bump = () => setTick((t) => t + 1);\n    setTick((t) => t + 1); // post-mount`
  );
}

fs.writeFileSync(secPath, sec, "utf8");
console.log("1. Fixed post-mount & default selector matching in EcmdAutomotivePaintThemeGroupSection.tsx");

// ============================================================================
// 2. Wire ALL Automotive Paint group attributes into EcmdAutomotivePaintSurface.tsx
//    by merging grpCfg directly into the effective props & popup configs!
// ============================================================================
const surfPath = path.join(srcDir, "components", "EcmdAutomotivePaintSurface.tsx");
let surf = fs.readFileSync(surfPath, "utf8").replace(/\r\n/g, "\n");

// 2a. Ensure root element always carries `ecmd-automotive-paint-surface` class
if (!surf.includes("ecmd-automotive-paint-surface")) {
  surf = surf.replace(
    /const rootClasses = \[([\s\S]*?)\]/,
    `const rootClasses = ["ecmd-automotive-paint-surface", $1]`
  );
}

// 2b. Merge grpCfg into finCfg, bezCfg, lgtCfg, and direct props cleanly
if (!surf.includes("ECMD_AUTO_PAINT_GROUP_FULL_MERGE")) {
  // Replace finCfg / bezCfg / lgtCfg useMemo lines so grpCfg overrides defaults whenever a group is matched
  surf = surf.replace(
    /const finCfg = useMemo\(\(\) => parseAutoPaintPopup<AutoPaintFinishPopupConfig>\(props\.finishSettings\), \[props\.finishSettings\]\);/,
    `/* ECMD_AUTO_PAINT_GROUP_FULL_MERGE */
  const rawFinCfg = useMemo(() => parseAutoPaintPopup<AutoPaintFinishPopupConfig>(props.finishSettings), [props.finishSettings]);
  const finCfg = useMemo<AutoPaintFinishPopupConfig>(() => ({
    ...rawFinCfg,
    ...(grpCfg ? {
      ...(grpCfg.preset !== undefined ? { preset: grpCfg.preset } : {}),
      ...(grpCfg.paintColor ? { paintColor: grpCfg.paintColor } : {}),
      ...(grpCfg.flopColor ? { flopColor: grpCfg.flopColor } : {}),
      ...(grpCfg.flopStrength !== undefined ? { flopStrength: grpCfg.flopStrength } : {}),
      ...(grpCfg.pigmentRichness !== undefined ? { pigmentRichness: grpCfg.pigmentRichness } : {}),
      ...(grpCfg.clearcoatGloss !== undefined ? { clearcoatGloss: grpCfg.clearcoatGloss } : {}),
      ...(grpCfg.clearcoatDepth !== undefined ? { clearcoatDepth: grpCfg.clearcoatDepth } : {}),
      ...(grpCfg.fresnelRim !== undefined ? { fresnelRim: grpCfg.fresnelRim } : {}),
      ...(grpCfg.flakeIntensity !== undefined ? { flakeIntensity: grpCfg.flakeIntensity } : {}),
      ...(grpCfg.flakeScale !== undefined ? { flakeScale: grpCfg.flakeScale } : {}),
      ...(grpCfg.transparentSurface !== undefined ? { transparentSurface: grpCfg.transparentSurface } : {}),
    } : {}),
  }), [rawFinCfg, grpCfg]);`
  );

  surf = surf.replace(
    /const bezCfg = useMemo\(\(\) => parseAutoPaintPopup<AutoPaintBezelPopupConfig>\(props\.bezelSettings\), \[props\.bezelSettings\]\);/,
    `const rawBezCfg = useMemo(() => parseAutoPaintPopup<AutoPaintBezelPopupConfig>(props.bezelSettings), [props.bezelSettings]);
  const bezCfg = useMemo<AutoPaintBezelPopupConfig>(() => ({
    ...rawBezCfg,
    ...(grpCfg ? {
      ...(grpCfg.bezelMode !== undefined ? { bezelMode: grpCfg.bezelMode } : {}),
      ...(grpCfg.bezelWidth !== undefined ? { bezelWidth: grpCfg.bezelWidth } : {}),
      ...(grpCfg.innerGrooveWidth !== undefined ? { innerGrooveWidth: grpCfg.innerGrooveWidth } : {}),
      ...(grpCfg.panelDomeCurvature !== undefined ? { panelDomeCurvature: grpCfg.panelDomeCurvature } : {}),
      ...(grpCfg.hoodCreaseIntensity !== undefined ? { hoodCreaseIntensity: grpCfg.hoodCreaseIntensity } : {}),
      ...(grpCfg.hoodCreasePosition !== undefined ? { hoodCreasePosition: grpCfg.hoodCreasePosition } : {}),
      ...(grpCfg.chromeTint ? { chromeTint: grpCfg.chromeTint } : {}),
      ...(grpCfg.chromeContrast !== undefined ? { chromeContrast: grpCfg.chromeContrast } : {}),
      ...(grpCfg.chromeGlintIntensity !== undefined ? { chromeGlintIntensity: grpCfg.chromeGlintIntensity } : {}),
      ...(grpCfg.chromeGlintSize !== undefined ? { chromeGlintSize: grpCfg.chromeGlintSize } : {}),
      ...(grpCfg.dropShadowDepth !== undefined ? { dropShadowDepth: grpCfg.dropShadowDepth } : {}),
      ...(grpCfg.floorReflection !== undefined ? { floorReflection: grpCfg.floorReflection } : {}),
    } : {}),
  }), [rawBezCfg, grpCfg]);`
  );

  surf = surf.replace(
    /const lgtCfg = useMemo\(\(\) => parseAutoPaintPopup<AutoPaintLightingPopupConfig>\(props\.lightingSettings\), \[props\.lightingSettings\]\);/,
    `const rawLgtCfg = useMemo(() => parseAutoPaintPopup<AutoPaintLightingPopupConfig>(props.lightingSettings), [props.lightingSettings]);
  const lgtCfg = useMemo<AutoPaintLightingPopupConfig>(() => ({
    ...rawLgtCfg,
    ...(grpCfg ? {
      ...(grpCfg.lightAngle !== undefined ? { lightAngle: grpCfg.lightAngle } : {}),
      ...(grpCfg.horizonPosition !== undefined ? { horizonPosition: grpCfg.horizonPosition } : {}),
      ...(grpCfg.horizonCurve !== undefined ? { horizonCurve: grpCfg.horizonCurve } : {}),
      ...(grpCfg.softboxIntensity !== undefined ? { softboxIntensity: grpCfg.softboxIntensity } : {}),
      ...(grpCfg.softboxSharpness !== undefined ? { softboxSharpness: grpCfg.softboxSharpness } : {}),
      ...(grpCfg.edgeWarpStrength !== undefined ? { edgeWarpStrength: grpCfg.edgeWarpStrength } : {}),
      ...(grpCfg.interactiveTiltGlare !== undefined ? { interactiveTiltGlare: grpCfg.interactiveTiltGlare } : {}),
      ...(grpCfg.interactiveStrength !== undefined ? { interactiveStrength: grpCfg.interactiveStrength } : {}),
    } : {}),
  }), [rawLgtCfg, grpCfg]);`
  );

  // Let grpCfg drive paintColor, transparentSurface, bezelMode, WebGL2 tubes, and box/text overrides cleanly
  surf = surf.replace(
    /const resolvedTransparent = Boolean\(props\.transparentSurface \?\? finCfg\.transparentSurface \?\? grpCfg\?\.transparentSurface \?\? false\);/,
    `const resolvedTransparent = Boolean(grpCfg?.transparentSurface ?? props.transparentSurface ?? finCfg.transparentSurface ?? false);`
  );
  surf = surf.replace(
    /const resolvedPaintHex = topPaintColor \|\| popupPaintColor \|\| grpPaintColor \|\| preset\.paintColor;/,
    `const resolvedPaintHex = grpPaintColor || topPaintColor || popupPaintColor || preset.paintColor;`
  );
  surf = surf.replace(
    /return bezCfg\.bezelMode \?\? props\.bezelMode \?\? grpCfg\?\.bezelMode \?\? \(grpCfg\?\.chromeBorder \? "chrome-bezel" : "flush-panel"\);/,
    `return grpCfg?.bezelMode ?? (grpCfg?.chromeBorder ? "chrome-bezel" : undefined) ?? bezCfg.bezelMode ?? props.bezelMode ?? "flush-panel";`
  );

  // Wire WebGL2 tubes from grpCfg
  surf = surf.replace(
    /if \(resolvedTransparent \|\| !props\.enableWebglTubes\) return;/,
    `const effWebglTubes = grpCfg?.enableWebglTubes ?? props.enableWebglTubes ?? true;\n    if (resolvedTransparent || !effWebglTubes) return;`
  );
  surf = surf.replace(
    /Number\(props\.tubeAngle \?\? lgtCfg\.lightAngle \?\? 125\)/,
    `Number(grpCfg?.tubeAngle ?? props.tubeAngle ?? lgtCfg.lightAngle ?? 125)`
  );
  surf = surf.replace(
    /Number\(props\.tubeCount \?\? 3\)/,
    `Number(grpCfg?.tubeCount ?? props.tubeCount ?? 3)`
  );
  surf = surf.replace(
    /Number\(props\.tubeIntensity \?\? 75\)/,
    `Number(grpCfg?.tubeIntensity ?? props.tubeIntensity ?? 75)`
  );
  surf = surf.replace(
    /\[resolvedTransparent, props\.enableWebglTubes, props\.tubeCount, props\.tubeAngle, props\.tubeIntensity,/,
    `[resolvedTransparent, grpCfg?.enableWebglTubes, grpCfg?.tubeCount, grpCfg?.tubeAngle, grpCfg?.tubeIntensity, props.enableWebglTubes, props.tubeCount, props.tubeAngle, props.tubeIntensity,`
  );
  surf = surf.replace(
    /\{props\.enableWebglTubes !== false && \(/,
    `{(grpCfg?.enableWebglTubes ?? props.enableWebglTubes) !== false && (`
  );

  // Wire borderRadius, padding, textColor, autoContrastText, cascadeTextToChildren, fontFamily, fontSize, fontWeight, lineHeight
  surf = surf.replace(
    /const resolvedRadius = normalizeCssUnit\(borderRadius, "28px"\);/,
    `const resolvedRadius = normalizeCssUnit(grpCfg?.borderRadius || borderRadius, "28px");`
  );
  surf = surf.replace(
    /const resolvedPadding = normalizeCssUnit\(padding, "28px"\);/,
    `const resolvedPadding = normalizeCssUnit(grpCfg?.padding || padding, "28px");`
  );
  surf = surf.replace(
    /const resolvedCascadeText = Boolean\(cascadeTextToChildren\);/,
    `const resolvedCascadeText = Boolean(grpCfg?.cascadeTextToChildren ?? cascadeTextToChildren);`
  );
  surf = surf.replace(
    /const resolvedTextColor =[\s\S]*?textColor\.trim\(\)[\s\S]*?;/,
    `const effTextOverride = (grpCfg?.textColor && grpCfg.textColor.trim()) || (textColor && textColor.trim()) || "";\n  const effAutoContrast = grpCfg?.autoContrastText ?? autoContrastText;\n  const resolvedTextColor = effTextOverride ? effTextOverride : effAutoContrast ? (paintLuminance > 0.44 ? "#0F172A" : "#F8FAFC") : "inherit";`
  );
  surf = surf.replace(
    /const resolvedFontFamily =[\s\S]*?;/,
    `const resolvedFontFamily = (grpCfg?.fontFamily && grpCfg.fontFamily.trim()) || (fontFamily && fontFamily.trim()) || "inherit";`
  );
  surf = surf.replace(
    /const resolvedFontSizeCss = normalizeCssUnit\(fontSize, ""\);/,
    `const resolvedFontSizeCss = normalizeCssUnit(grpCfg?.fontSize || fontSize, "");`
  );
  surf = surf.replace(
    /const resolvedFontWeightVal = fontWeight !== undefined && String\(fontWeight\)\.trim\(\) !== "" \? fontWeight : undefined;/,
    `const effFontWeight = grpCfg?.fontWeight || fontWeight;\n  const resolvedFontWeightVal = effFontWeight !== undefined && String(effFontWeight).trim() !== "" ? effFontWeight : undefined;`
  );
  surf = surf.replace(
    /const resolvedLineHeightVal = lineHeight !== undefined && String\(lineHeight\)\.trim\(\) !== "" \? lineHeight : undefined;/,
    `const effLineHeight = grpCfg?.lineHeight || lineHeight;\n  const resolvedLineHeightVal = effLineHeight !== undefined && String(effLineHeight).trim() !== "" ? effLineHeight : undefined;`
  );
}

fs.writeFileSync(surfPath, surf, "utf8");
console.log("2. Wired all Automotive Paint group attributes into EcmdAutomotivePaintSurface.tsx");
