import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Upgrade src/components/EcmdBrushedMetalSurface.tsx:
//    - Preserves METAL_FINISH_PRESETS & EcmdBrushedMetalStudioControl
//    - Adds customClass, themeGroup, elementId, stickTo / data-ecmd-stick-to
//    - Adds all Alloy props + popup configs + live Site Themes "Metal Surfaces" sync
// ============================================================================
const surfaceCode = `import React, { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { syncDeclarativeStickToAttributes } from "../lib/ecmdStickTo";
import {
  METAL_THEME_SYNC_EVENT,
  resolveMatchedMetalGroupForElement,
  type ResolvedMetalGroupProps,
} from "./EcmdMetalButtonThemeGroupSection";
import {
  parsePopupConfig,
  type MetalButtonBehaviorGlowPopupConfig,
  type MetalButtonDepthShadowPopupConfig,
  type MetalButtonFinishPopupConfig,
  type MetalButtonGrainStyle,
  type MetalButtonHoverDirection,
  type MetalButtonLabelPopupConfig,
  type MetalButtonMountingMode,
} from "./EcmdMetalButtonPopupControls";

export type MetalFinishPreset = "steel" | "aluminum" | "graphite";

export interface EcmdBrushedMetalSurfaceProps {
  id?: string | undefined;
  elementId?: string | undefined;
  customClass?: string | undefined;
  themeGroup?: string | undefined;
  stickTo?: string | undefined;
  "data-ecmd-stick-to"?: string | undefined;
  allowOverflow?: boolean | undefined;
  lockPositionWhenSelected?: boolean | undefined;
  grainStyle?: MetalButtonGrainStyle | undefined;
  mounting?: MetalButtonMountingMode | undefined;
  matchSides?: boolean | undefined;
  finishPreset?: MetalFinishPreset | undefined;
  baseMetalTint?: string | undefined;
  highlightIntensity?: number | undefined;
  sheenAngle?: number | undefined;
  grainOpacity?: number | undefined;
  bevelHighlight?: number | undefined;
  depth?: number | undefined;
  shadowX?: number | undefined;
  shadowY?: number | undefined;
  shadowBlur?: number | undefined;
  shadowSpread?: number | undefined;
  shadowColor?: string | undefined;
  hoverDirection?: MetalButtonHoverDirection | undefined;
  hoverDistance?: number | undefined;
  hoverSpeed?: number | undefined;
  edgeGlow?: boolean | undefined;
  glowShadowColor?: string | undefined;
  glowColor?: string | undefined;
  glowIntensity?: number | undefined;
  glowSize?: number | undefined;
  engraveDepth?: number | undefined;
  contrast?: number | undefined;
  font?: string | undefined;
  fontSize?: number | undefined;
  fontWeight?: string | number | undefined;
  lineHeight?: string | number | undefined;
  textColor?: string | undefined;
  autoContrastText?: boolean | undefined;
  borderRadius?: string | number | undefined;
  radius?: number | undefined;
  padding?: string | number | undefined;
  minHeight?: string | number | undefined;
  finishSettings?: MetalButtonFinishPopupConfig | string | undefined;
  depthShadowSettings?: MetalButtonDepthShadowPopupConfig | string | undefined;
  behaviorGlowSettings?: MetalButtonBehaviorGlowPopupConfig | string | undefined;
  labelSettings?: MetalButtonLabelPopupConfig | string | undefined;
  children?: ReactNode | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

export const METAL_FINISH_PRESETS: Record<
  MetalFinishPreset,
  {
    label: string;
    tint: string;
    text: string;
    highlightIntensity: number;
    sheenAngle: number;
    grainOpacity: number;
    bevelHighlight: number;
  }
> = {
  steel: {
    label: "Steel",
    tint: "#A8ADB2",
    text: "#202625",
    highlightIntensity: 65,
    sheenAngle: 110,
    grainOpacity: 18,
    bevelHighlight: 60,
  },
  aluminum: {
    label: "Aluminum",
    tint: "#D2D5D2",
    text: "#252D29",
    highlightIntensity: 75,
    sheenAngle: 110,
    grainOpacity: 14,
    bevelHighlight: 75,
  },
  graphite: {
    label: "Graphite",
    tint: "#414A50",
    text: "#F1F3EE",
    highlightIntensity: 36,
    sheenAngle: 110,
    grainOpacity: 22,
    bevelHighlight: 35,
  },
};

const LINEAR_GRAIN_DATA_URI =
  "url(\\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.025 .75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Cpath fill='%23888' filter='url(%23g)' d='M0 0h180v180H0z'/%3E%3C/svg%3E\\")";

const RADIAL_GRAIN_DATA_URI =
  "url(\\"data:image/svg+xml,%3Csvg viewBox='0 0 160 160' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='b'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.7' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Cpath fill='%23888' filter='url(%23b)' d='M0 0h160v160H0z'/%3E%3C/svg%3E\\")";

const fmtPx = (n: number) => \`\${Number(n.toFixed(2))}px\`;

function clampNum(val: unknown, fallback: number, min: number, max: number): number {
  const n = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function isLightHex(hex: string): boolean {
  const clean = (hex || "").trim().replace(/^#/, "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return true;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return (r * 299 + g * 587 + b * 114) / 1000 > 135;
}

function toCssSize(val: string | number | undefined, fallback: string): string {
  if (typeof val === "number") return Number.isFinite(val) && val >= 0 ? \`\${val}px\` : fallback;
  if (typeof val === "string" && val.trim()) {
    const t = val.trim();
    return /^-?\\d+(\\.\\d+)?$/.test(t) ? \`\${t}px\` : t;
  }
  return fallback;
}

function normalizeClassTokens(raw?: string): string {
  if (!raw || !raw.trim()) return "";
  return raw
    .split(/[\\s,]+/)
    .map((tok) => tok.trim().replace(/^\\.+/, ""))
    .filter((tok) => tok.length > 0 && tok !== "none")
    .join(" ");
}

function mapFinishToLower(raw?: string): MetalFinishPreset | undefined {
  if (!raw) return undefined;
  const low = raw.trim().toLowerCase();
  if (low === "aluminum") return "aluminum";
  if (low === "graphite") return "graphite";
  if (low === "steel") return "steel";
  return undefined;
}

export function EcmdBrushedMetalSurface(props: EcmdBrushedMetalSurfaceProps) {
  const {
    id,
    elementId,
    customClass,
    themeGroup,
    stickTo,
    allowOverflow = false,
    finishPreset,
    baseMetalTint,
    highlightIntensity,
    sheenAngle,
    grainOpacity,
    bevelHighlight,
    textColor,
    autoContrastText = true,
    borderRadius,
    padding = 24,
    minHeight,
    children,
    className = "",
    style,
  } = props;

  const uid = "ecmd-metal-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const rootRef = useRef<HTMLDivElement | null>(null);
  const [grpCfg, setGrpCfg] = useState<ResolvedMetalGroupProps | null>(null);
  const [hovered, setHovered] = useState(false);

  const finCfg = useMemo(() => parsePopupConfig<MetalButtonFinishPopupConfig>(props.finishSettings), [props.finishSettings]);
  const geoCfg = useMemo(() => parsePopupConfig<MetalButtonDepthShadowPopupConfig>(props.depthShadowSettings), [props.depthShadowSettings]);
  const behCfg = useMemo(() => parsePopupConfig<MetalButtonBehaviorGlowPopupConfig>(props.behaviorGlowSettings), [props.behaviorGlowSettings]);
  const lblCfg = useMemo(() => parsePopupConfig<MetalButtonLabelPopupConfig>(props.labelSettings), [props.labelSettings]);

  const resolvedId = (elementId || id || "").trim() || undefined;
  const normalizedCustomClasses = useMemo(
    () => [normalizeClassTokens(themeGroup), normalizeClassTokens(customClass)].filter(Boolean).join(" "),
    [themeGroup, customClass]
  );
  const combinedClassName = useMemo(
    () => ["ecmd-brushed-metal-surface", normalizedCustomClasses, className].filter(Boolean).join(" ").trim(),
    [normalizedCustomClasses, className]
  );

  const resolvedStickTo = useMemo(() => {
    const rawStick = stickTo ?? props["data-ecmd-stick-to"];
    return typeof rawStick === "string" && rawStick.trim().length > 0 ? rawStick.trim() : undefined;
  }, [stickTo, props["data-ecmd-stick-to"]]);

  // Sync with Site Themes -> Metal Surfaces groups
  useEffect(() => {
    const syncFromThemeGroups = () => {
      setGrpCfg(resolveMatchedMetalGroupForElement(rootRef.current));
    };
    syncFromThemeGroups();
    const docWin = rootRef.current?.ownerDocument?.defaultView || (typeof window !== "undefined" ? window : null);
    if (!docWin) return;
    docWin.addEventListener(METAL_THEME_SYNC_EVENT, syncFromThemeGroups);
    docWin.addEventListener("resize", syncFromThemeGroups);
    if (typeof window !== "undefined" && window !== docWin) {
      window.addEventListener(METAL_THEME_SYNC_EVENT, syncFromThemeGroups);
    }
    return () => {
      docWin.removeEventListener(METAL_THEME_SYNC_EVENT, syncFromThemeGroups);
      docWin.removeEventListener("resize", syncFromThemeGroups);
      if (typeof window !== "undefined" && window !== docWin) {
        window.removeEventListener(METAL_THEME_SYNC_EVENT, syncFromThemeGroups);
      }
    };
  }, [combinedClassName, resolvedId]);

  // Immediately sync declarative data-ecmd-stick-to when set/updated
  useEffect(() => {
    if (!resolvedStickTo || !rootRef.current) return;
    try {
      const doc = rootRef.current.ownerDocument || (typeof document !== "undefined" ? document : undefined);
      if (doc) {
        (syncDeclarativeStickToAttributes as (root?: ParentNode | Document) => unknown)(doc);
      }
    } catch {}
  }, [resolvedStickTo]);

  const finishFromPopupOrGroup = mapFinishToLower(finCfg.finish) ?? mapFinishToLower(grpCfg?.finish);
  const hasExplicitFinishProp = finishPreset !== undefined && finishPreset !== "steel";
  const activePresetKey: MetalFinishPreset =
    mapFinishToLower(finCfg.finish) ??
    (hasExplicitFinishProp ? finishPreset : undefined) ??
    finishFromPopupOrGroup ??
    finishPreset ??
    "steel";

  const preset = METAL_FINISH_PRESETS[activePresetKey];
  const prevPresetRef = useRef<MetalFinishPreset>(activePresetKey);
  const presetChanged = prevPresetRef.current !== activePresetKey;
  useEffect(() => {
    prevPresetRef.current = activePresetKey;
  }, [activePresetKey]);

  const resolvedGrainStyle: MetalButtonGrainStyle =
    (finCfg.grainStyle ?? props.grainStyle ?? grpCfg?.grainStyle ?? "linear") === "radial" ? "radial" : "linear";
  const isRadialGrain = resolvedGrainStyle === "radial";

  const resolvedMounting: MetalButtonMountingMode =
    finCfg.mounting ?? props.mounting ?? grpCfg?.mounting ?? "Raised / Extruded";
  const isSeamless = resolvedMounting === "Flush seamless";
  const isRaised = resolvedMounting === "Raised / Extruded";
  const resolvedMatchSides = Boolean(finCfg.matchSides ?? props.matchSides ?? grpCfg?.matchSides ?? false);

  const rawTintCandidate = finCfg.tint ?? baseMetalTint ?? grpCfg?.tint ?? "";
  const rawTint = typeof rawTintCandidate === "string" ? rawTintCandidate.trim() : "";
  const isLegacyDefaultTint = !rawTint || rawTint.toUpperCase() === "#A8ADB2";
  const resolvedTint =
    activePresetKey === "steel"
      ? rawTint || preset.tint
      : presetChanged || isLegacyDefaultTint
        ? preset.tint
        : rawTint;

  const rawHi = finCfg.highlight ?? (highlightIntensity !== undefined && highlightIntensity !== 65 ? highlightIntensity : undefined) ?? grpCfg?.highlight ?? highlightIntensity;
  const resolvedHighlightPct =
    rawHi !== undefined && !(presetChanged && rawHi === 65)
      ? clampNum(rawHi, preset.highlightIntensity, 0, 100)
      : preset.highlightIntensity;

  const rawAng = finCfg.angle ?? (sheenAngle !== undefined && sheenAngle !== 110 ? sheenAngle : undefined) ?? grpCfg?.angle ?? sheenAngle;
  const resolvedAngle =
    rawAng !== undefined && !(presetChanged && rawAng === 110)
      ? clampNum(rawAng, preset.sheenAngle, 0, 360)
      : preset.sheenAngle;

  const rawGrn = finCfg.grain ?? (grainOpacity !== undefined && grainOpacity !== 18 ? grainOpacity : undefined) ?? grpCfg?.grain ?? grainOpacity;
  const resolvedGrainPct =
    rawGrn !== undefined && !(presetChanged && rawGrn === 18)
      ? clampNum(rawGrn, preset.grainOpacity, 0, 100)
      : preset.grainOpacity;

  const rawBev = finCfg.bevel ?? (bevelHighlight !== undefined && bevelHighlight !== 60 ? bevelHighlight : undefined) ?? grpCfg?.bevel ?? bevelHighlight;
  const resolvedBevelPct =
    rawBev !== undefined && !(presetChanged && rawBev === 60)
      ? clampNum(rawBev, preset.bevelHighlight, 0, 100)
      : preset.bevelHighlight;

  const resolvedHighlight = resolvedHighlightPct / 100;
  const resolvedGrain = resolvedGrainPct / 100;
  const resolvedBevel = resolvedBevelPct / 100;

  const resolvedLockPosition = Boolean(
    props.lockPositionWhenSelected ?? behCfg.lockPositionWhenSelected ?? grpCfg?.lockPositionWhenSelected ?? false
  );

  // Motion on hover (defaults to "None" on static surfaces unless explicitly set on surface/popup/group)
  const resolvedHoverDirection: MetalButtonHoverDirection = resolvedLockPosition
    ? "None"
    : (behCfg.hoverDirection ?? props.hoverDirection ?? "None");
  const resolvedHoverDistance = clampNum(behCfg.hoverDistance ?? props.hoverDistance ?? grpCfg?.hoverDistance, 2.4, 0, 12);
  const resolvedHoverSpeed = clampNum(behCfg.hoverSpeed ?? props.hoverSpeed ?? grpCfg?.hoverSpeed, 220, 0, 800);
  const hoverOffset = !hovered
    ? 0
    : resolvedHoverDirection === "Raise"
      ? -resolvedHoverDistance
      : resolvedHoverDirection.startsWith("Recess")
        ? resolvedHoverDistance
        : 0;

  // Depth & Shadow
  const hasCustomGeo =
    geoCfg.depth !== undefined ||
    props.depth !== undefined ||
    grpCfg?.depth !== undefined ||
    geoCfg.shadowY !== undefined ||
    props.shadowY !== undefined ||
    grpCfg?.shadowY !== undefined ||
    geoCfg.shadowBlur !== undefined ||
    props.shadowBlur !== undefined ||
    grpCfg?.shadowBlur !== undefined ||
    resolvedMatchSides ||
    resolvedMounting !== "Raised / Extruded" ||
    hoverOffset !== 0;

  const resolvedDepth = clampNum(geoCfg.depth ?? props.depth ?? grpCfg?.depth, 0, 0, 24);
  const resolvedShadowX = clampNum(geoCfg.shadowX ?? props.shadowX ?? grpCfg?.shadowX, 0, -100, 100);
  const resolvedShadowY = clampNum(geoCfg.shadowY ?? props.shadowY ?? grpCfg?.shadowY, 4, -100, 150);
  const resolvedShadowBlur = clampNum(geoCfg.shadowBlur ?? props.shadowBlur ?? grpCfg?.shadowBlur, 10, 0, 160);
  const resolvedShadowSpread = clampNum(geoCfg.shadowSpread ?? props.shadowSpread ?? grpCfg?.shadowSpread, 0, -50, 100);
  const resolvedShadowColor = String(geoCfg.shadowColor ?? props.shadowColor ?? grpCfg?.shadowColor ?? "rgba(0, 0, 0, 0.16)").trim() || "rgba(0, 0, 0, 0.16)";

  // Glow
  const resolvedEdgeGlow = Boolean(behCfg.edgeGlow ?? props.edgeGlow ?? false);
  const resolvedGlowShadowColor = String(behCfg.glowShadowColor ?? props.glowShadowColor ?? grpCfg?.glowShadowColor ?? "#54E9EA").trim() || "#54E9EA";
  const resolvedGlowIntensity = clampNum(behCfg.glowIntensity ?? props.glowIntensity ?? grpCfg?.glowIntensity, 0, 0, 100);
  const resolvedGlowSize = clampNum(behCfg.glowSize ?? props.glowSize ?? grpCfg?.glowSize, 260, 80, 3840);
  const resolvedGlowColor = String(behCfg.glowColor ?? props.glowColor ?? grpCfg?.glowColor ?? "#a3ad87").trim() || "#a3ad87";

  const rawTextOverride = (lblCfg.labelColor ?? textColor ?? grpCfg?.labelColor ?? "").trim();
  const resolvedText = useMemo(() => {
    if (rawTextOverride) return rawTextOverride;
    if (autoContrastText) {
      return isLightHex(resolvedTint) ? "#202625" : "#F1F3EE";
    }
    return preset.text;
  }, [rawTextOverride, autoContrastText, resolvedTint, preset.text]);

  const cssBlock = useMemo(() => {
    const topAlpha = Math.min(1, Number((resolvedBevel * 1.15).toFixed(3)));
    const leftAlpha = Math.min(1, Number((resolvedBevel * 0.75).toFixed(3)));
    const innerTopGlow = \`inset 0 2px 3px rgba(255, 255, 255, \${(topAlpha * 0.55).toFixed(3)})\`;
    const bevelTop = \`inset 0 1px 0 rgba(255, 255, 255, \${topAlpha})\`;
    const bevelLeft = \`inset 1px 0 0 rgba(255, 255, 255, \${leftAlpha})\`;
    const bevelBottom = "inset 0 -1px 0 rgba(0, 0, 0, 0.24)";

    const lift = hoverOffset < 0 ? -hoverOffset : 0;
    const recess = hoverOffset > 0 ? hoverOffset : 0;
    const sideMid = resolvedMatchSides ? \`color-mix(in srgb,\${resolvedTint},#000 32%)\` : "#626262";
    const sideDark = resolvedMatchSides ? \`color-mix(in srgb,\${resolvedTint},#000 58%)\` : "#333333";

    const edgeDepth = isRaised ? (recess > 0 ? Math.max(0, resolvedDepth - recess) : resolvedDepth) : 0;
    const edgeShadow =
      edgeDepth > 0
        ? \`0 \${fmtPx((edgeDepth * 2) / 3)} 0 \${sideMid}, 0 \${fmtPx(edgeDepth)} 0 \${sideDark}\`
        : "";

    let dropShadow = "0 4px 10px rgba(0, 0, 0, 0.16)";
    if (hasCustomGeo) {
      if (isRaised) {
        const dropY = lift > 0 ? resolvedShadowY + lift : Math.max(0, resolvedShadowY - recess * 1.5);
        const dropBlur = lift > 0 ? resolvedShadowBlur + lift * 1.5 : Math.max(0, resolvedShadowBlur - recess * 1.5);
        dropShadow = \`\${fmtPx(resolvedShadowX)} \${fmtPx(dropY)} \${fmtPx(dropBlur)} \${fmtPx(resolvedShadowSpread)} \${resolvedShadowColor}\`;
      } else if (lift > 0) {
        dropShadow = \`\${fmtPx(resolvedShadowX)} \${fmtPx(lift * 2)} \${fmtPx(lift * 3.2)} -2px \${resolvedShadowColor}\`;
      } else {
        dropShadow = "";
      }
    }

    const socketShadow = recess > 0
      ? \`inset 0 \${fmtPx(Math.max(1, recess * 1.05))} \${fmtPx(Math.max(1.8, recess * 2.1))} #000b\`
      : "";

    const edgeGlowShadow = resolvedEdgeGlow
      ? \`0 0 3px 1px color-mix(in srgb,\${resolvedGlowShadowColor},transparent 20%), 0 4px 18px 2px color-mix(in srgb,\${resolvedGlowShadowColor},transparent 52%)\`
      : "";

    const shadowParts = isSeamless
      ? [socketShadow, edgeGlowShadow].filter(Boolean)
      : [bevelTop, bevelLeft, innerTopGlow, bevelBottom, socketShadow, edgeShadow, dropShadow, edgeGlowShadow].filter(Boolean);

    const boxShadowCss = shadowParts.length > 0 ? shadowParts.join(", ") : "none";
    const borderCss = isSeamless
      ? "0px solid transparent"
      : isRaised
        ? resolvedMatchSides
          ? \`1px solid color-mix(in srgb,\${resolvedTint},#000 35%)\`
          : "1px solid rgba(0, 0, 0, 0.24)"
        : \`0.5px solid color-mix(in srgb,\${resolvedTint},#000 40%)\`;

    const bgImageCss = isRadialGrain
      ? \`repeating-radial-gradient(circle at 50% 50%, #ffffff00 0px, #ffffff24 0.6px, #00000012 1px, #ffffff0a 1.5px, #ffffff00 2.2px), repeating-radial-gradient(circle at 50% 50%, #ffffff00 0px 3px, #0000000b 3.5px, #ffffff17 4.1px, #ffffff00 4.9px 6.7px)\`
      : \`linear-gradient(0deg, #0000000c, #ffffff26 46%, #0000000a), linear-gradient(90deg, #00000030, transparent 22%, #ffffff36 35%, #00000026 55%, #ffffff28 76%, #00000026)\`;

    const sheenBgCss = isRadialGrain
      ? \`conic-gradient(from \${resolvedAngle - 135}deg at 50% 50%, rgba(0,0,0,0.16) 0deg, rgba(255,255,255,0.45) 38deg, rgba(0,0,0,0.18) 75deg, rgba(255,255,255,0.65) 105deg, rgba(255,255,255,0.2) 138deg, rgba(0,0,0,0.16) 178deg, rgba(255,255,255,0.36) 215deg, rgba(255,255,255,0.7) 252deg, rgba(0,0,0,0.15) 285deg, rgba(255,255,255,0.4) 322deg, rgba(0,0,0,0.16) 360deg)\`
      : \`linear-gradient(var(--sheen-angle), transparent 5%, #ffffff14 17%, #ffffffd9 34%, #ffffff08 54%, #00000026 67%, #ffffff80 86%, transparent)\`;

    const grainUri = isRadialGrain ? RADIAL_GRAIN_DATA_URI : LINEAR_GRAIN_DATA_URI;
    const grainSize = isRadialGrain ? "160px 160px" : "180px 180px";

    return \`
[data-ecmd-metal-id="\${uid}"] {
  --metal-tint: \${resolvedTint};
  --highlight-intensity: \${resolvedHighlight};
  --sheen-angle: \${resolvedAngle}deg;
  --grain-opacity: \${resolvedGrain};
  --bevel-highlight: \${resolvedBevel};
  position: relative;
  isolation: isolate;
  overflow: \${allowOverflow ? "visible" : "hidden"};
  background-color: var(--metal-tint);
  background-image: \${bgImageCss};
  border: \${borderCss};
  box-shadow: \${boxShadowCss};
  transition: transform \${resolvedHoverSpeed}ms cubic-bezier(.22,1,.36,1), box-shadow \${resolvedHoverSpeed}ms cubic-bezier(.22,1,.36,1);
}
[data-ecmd-metal-id="\${uid}"]::before,
[data-ecmd-metal-id="\${uid}"]::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  border-radius: inherit;
}
[data-ecmd-metal-id="\${uid}"]::before {
  background: \${sheenBgCss};
  opacity: var(--highlight-intensity);
}
[data-ecmd-metal-id="\${uid}"]::after {
  background-image: \${grainUri};
  background-repeat: repeat;
  background-size: \${grainSize};
  mix-blend-mode: multiply;
  opacity: var(--grain-opacity);
}
\`;
  }, [
    uid,
    resolvedTint,
    resolvedHighlight,
    resolvedAngle,
    resolvedGrain,
    resolvedBevel,
    allowOverflow,
    hoverOffset,
    resolvedHoverSpeed,
    resolvedMatchSides,
    isRaised,
    isSeamless,
    hasCustomGeo,
    resolvedDepth,
    resolvedShadowX,
    resolvedShadowY,
    resolvedShadowBlur,
    resolvedShadowSpread,
    resolvedShadowColor,
    resolvedEdgeGlow,
    resolvedGlowShadowColor,
    isRadialGrain,
  ]);

  const rawRadiusVal =
    geoCfg.radius !== undefined
      ? geoCfg.radius
      : props.radius !== undefined
        ? props.radius
        : borderRadius !== undefined && String(borderRadius) !== "12px" && borderRadius !== 12
          ? borderRadius
          : grpCfg?.radius !== undefined
            ? grpCfg.radius
            : (borderRadius ?? 12);

  const resolvedFont = lblCfg.font ?? props.font ?? grpCfg?.font;
  const resolvedFontSize = lblCfg.fontSize ?? props.fontSize ?? grpCfg?.fontSize;
  const resolvedFontWeight = lblCfg.fontWeight ?? props.fontWeight ?? grpCfg?.fontWeight;
  const resolvedLineHeight = lblCfg.lineHeight ?? props.lineHeight ?? grpCfg?.lineHeight;
  const resolvedEngraveDepth = clampNum(lblCfg.engraveDepth ?? props.engraveDepth ?? grpCfg?.engraveDepth, 0, 0, 3);

  const rootStyle: CSSProperties = {
    borderRadius: toCssSize(rawRadiusVal, "12px"),
    padding: toCssSize(padding, "24px"),
    ...(minHeight !== undefined ? { minHeight: toCssSize(minHeight, "auto") } : {}),
    ...(resolvedFont && String(resolvedFont).trim() && String(resolvedFont).trim() !== "inherit"
      ? { fontFamily: String(resolvedFont).trim() }
      : {}),
    ...(typeof resolvedFontSize === "number" && Number.isFinite(resolvedFontSize) && resolvedFontSize > 0
      ? { fontSize: \`\${resolvedFontSize}px\` }
      : {}),
    ...(resolvedFontWeight !== undefined && String(resolvedFontWeight).trim() !== ""
      ? { fontWeight: resolvedFontWeight as CSSProperties["fontWeight"] }
      : {}),
    ...(resolvedLineHeight !== undefined && String(resolvedLineHeight).trim() !== ""
      ? { lineHeight: resolvedLineHeight }
      : {}),
    ...(hoverOffset !== 0 && !resolvedLockPosition ? { transform: \`translateY(\${fmtPx(hoverOffset)}) translateZ(0)\` } : {}),
    ...(resolvedEngraveDepth > 0
      ? ({ "--ecmd-surface-engrave-depth": fmtPx(resolvedEngraveDepth) } as CSSProperties)
      : {}),
    color: resolvedText,
    boxSizing: "border-box",
    ...style,
  };

  return (
    <div
      ref={rootRef}
      id={resolvedId}
      {...(resolvedLockPosition ? { "data-ecmd-lock-selected": "true" } : {})}
      {...(resolvedStickTo ? { "data-ecmd-stick-to": resolvedStickTo } : {})}
      data-ecmd-metal-id={uid}
      data-ecmd-finish={activePresetKey}
      data-ecmd-grain={resolvedGrainStyle}
      data-ecmd-mounting={resolvedMounting}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={combinedClassName}
      style={rootStyle}
    >
      <style dangerouslySetInnerHTML={{ __html: cssBlock }} />
      {resolvedGlowIntensity > 0 && (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            width: \`min(\${resolvedGlowSize}px, 100%)\`,
            height: \`\${Math.round(resolvedGlowSize / 2.9)}px\`,
            transform: "translate(-50%, -50%)",
            background: \`radial-gradient(ellipse, \${resolvedGlowColor}, transparent 65%)\`,
            opacity: resolvedGlowIntensity / 100,
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
      )}
      <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
    </div>
  );
}

export function EcmdBrushedMetalStudioControl(props: any) {
  const raw = props?.value;
  const parsed = useMemo(() => {
    if (!raw) return {};
    if (typeof raw === "object") return raw;
    if (typeof raw === "string") {
      try {
        const p = JSON.parse(raw);
        return p && typeof p === "object" ? p : {};
      } catch {
        return {};
      }
    }
    return {};
  }, [raw]);

  const [localState, setLocalState] = useState<Record<string, any>>({});
  useEffect(() => {
    if (raw !== undefined) setLocalState({});
  }, [raw]);

  const cur = { ...parsed, ...localState };
  const finish: MetalFinishPreset =
    cur.finishPreset === "aluminum" || cur.finishPreset === "graphite" ? cur.finishPreset : "steel";
  const preset = METAL_FINISH_PRESETS[finish];

  const tint = typeof cur.baseMetalTint === "string" && cur.baseMetalTint.trim() ? cur.baseMetalTint : preset.tint;
  const pickerHex = /^#[0-9a-fA-F]{6}$/.test(tint.trim()) ? tint.trim() : preset.tint;
  const highlight = clampNum(cur.highlightIntensity, preset.highlightIntensity, 0, 100);
  const angle = clampNum(cur.sheenAngle, preset.sheenAngle, 0, 360);
  const grain = clampNum(cur.grainOpacity, preset.grainOpacity, 0, 100);
  const bevel = clampNum(cur.bevelHighlight, preset.bevelHighlight, 0, 100);

  const commit = (patch: Record<string, any>) => {
    const next = { ...cur, ...patch };
    setLocalState(next);
    if (typeof props?.updateValue === "function") props.updateValue(next);
    if (typeof props?.onChange === "function" && props.onChange !== props.updateValue) props.onChange(next);
  };

  const applyPreset = (nextFinish: MetalFinishPreset) => {
    const p = METAL_FINISH_PRESETS[nextFinish];
    commit({
      finishPreset: nextFinish,
      baseMetalTint: p.tint,
      highlightIntensity: p.highlightIntensity,
      sheenAngle: p.sheenAngle,
      grainOpacity: p.grainOpacity,
      bevelHighlight: p.bevelHighlight,
    });
  };

  const rowStyle: React.CSSProperties = {
    display: "grid",
    gap: 5,
    padding: "6px 0",
    borderBottom: "1px solid #E2E8F0",
    fontSize: 11,
  };
  const topLineStyle: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
    fontWeight: 600,
    color: "#334155",
  };
  const numBoxStyle: React.CSSProperties = {
    width: 62,
    padding: "2px 5px",
    fontSize: 11,
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
    borderRadius: 5,
    border: "1px solid #CBD5E1",
    background: "#F8FAFC",
    color: "#0F172A",
    textAlign: "right",
  };

  return (
    <div
      style={{
        width: "100%",
        boxSizing: "border-box",
        padding: 8,
        borderRadius: 8,
        border: "1px solid #CBD5E1",
        background: "#FFFFFF",
        color: "#0F172A",
        display: "flex",
        flexDirection: "column",
        gap: 6,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 11, fontWeight: 800, color: "#0F766E" }}>Material Studio</span>
        <button
          type="button"
          onClick={() => applyPreset("steel")}
          style={{
            border: "1px solid #CBD5E1",
            background: "#F8FAFC",
            color: "#334155",
            borderRadius: 5,
            padding: "2px 6px",
            fontSize: 10,
            fontWeight: 700,
            cursor: "pointer",
          }}
        >
          Reset Steel
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 4 }}>
        {(["steel", "aluminum", "graphite"] as const).map((key) => {
          const active = finish === key;
          return (
            <button
              key={key}
              type="button"
              onClick={() => applyPreset(key)}
              style={{
                padding: "4px 6px",
                borderRadius: 6,
                border: active ? "1px solid #0D9488" : "1px solid #CBD5E1",
                background: active ? "rgba(13, 148, 136, 0.14)" : "#F8FAFC",
                color: active ? "#0F766E" : "#334155",
                fontSize: 10.5,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {METAL_FINISH_PRESETS[key].label}
            </button>
          );
        })}
      </div>

      <div style={rowStyle}>
        <div style={topLineStyle}>
          <span>Base Metal Tint</span>
          <span style={{ fontFamily: "ui-monospace, monospace", fontSize: 10, color: "#0F766E" }}>
            {tint.toUpperCase()}
          </span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <input
            type="color"
            value={pickerHex}
            onChange={(e) => commit({ baseMetalTint: e.target.value.toUpperCase() })}
            style={{ width: 28, height: 24, padding: 0, border: "1px solid #CBD5E1", borderRadius: 5, cursor: "pointer" }}
          />
          <input
            type="text"
            value={tint}
            onChange={(e) => commit({ baseMetalTint: e.target.value })}
            style={{
              flex: 1,
              minWidth: 0,
              padding: "3px 7px",
              fontSize: 11,
              fontFamily: "ui-monospace, monospace",
              borderRadius: 5,
              border: "1px solid #CBD5E1",
              background: "#F8FAFC",
              color: "#0F172A",
            }}
          />
        </div>
      </div>

      <div style={rowStyle}>
        <div style={topLineStyle}>
          <span>Highlight Intensity</span>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <input
              type="number"
              min={0}
              max={100}
              value={highlight}
              onChange={(e) => commit({ highlightIntensity: clampNum(e.target.value, 65, 0, 100) })}
              style={numBoxStyle}
            />
            <span>%</span>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={highlight}
          onChange={(e) => commit({ highlightIntensity: Number(e.target.value) })}
          style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer" }}
        />
      </div>

      <div style={rowStyle}>
        <div style={topLineStyle}>
          <span>Sheen Angle</span>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <input
              type="number"
              min={0}
              max={360}
              value={angle}
              onChange={(e) => commit({ sheenAngle: clampNum(e.target.value, 110, 0, 360) })}
              style={numBoxStyle}
            />
            <span>°</span>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={360}
          value={angle}
          onChange={(e) => commit({ sheenAngle: Number(e.target.value) })}
          style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer" }}
        />
      </div>

      <div style={rowStyle}>
        <div style={topLineStyle}>
          <span>Grain Opacity</span>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <input
              type="number"
              min={0}
              max={100}
              value={grain}
              onChange={(e) => commit({ grainOpacity: clampNum(e.target.value, 18, 0, 100) })}
              style={numBoxStyle}
            />
            <span>%</span>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={grain}
          onChange={(e) => commit({ grainOpacity: Number(e.target.value) })}
          style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer" }}
        />
      </div>

      <div style={{ ...rowStyle, borderBottom: "none", paddingBottom: 2 }}>
        <div style={topLineStyle}>
          <span>Bevel Highlight</span>
          <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <input
              type="number"
              min={0}
              max={100}
              value={bevel}
              onChange={(e) => commit({ bevelHighlight: clampNum(e.target.value, 60, 0, 100) })}
              style={numBoxStyle}
            />
            <span>%</span>
          </div>
        </div>
        <input
          type="range"
          min={0}
          max={100}
          value={bevel}
          onChange={(e) => commit({ bevelHighlight: Number(e.target.value) })}
          style={{ width: "100%", accentColor: "#0D9488", cursor: "pointer" }}
        />
      </div>
    </div>
  );
}

export default EcmdBrushedMetalSurface;
`;

fs.writeFileSync(path.join(srcDir, "components", "EcmdBrushedMetalSurface.tsx"), surfaceCode, "utf8");
console.log("1. Upgraded src/components/EcmdBrushedMetalSurface.tsx (Alloy props + customClass/themeGroup + data-ecmd-stick-to)");

// Also add customClass & themeGroup support to EcmdBrushedSteelButton.tsx so buttons can be tagged just as easily!
const btnPath = path.join(srcDir, "components", "EcmdBrushedSteelButton.tsx");
if (fs.existsSync(btnPath)) {
  let btnSrc = fs.readFileSync(btnPath, "utf8").replace(/\r\n/g, "\n");
  if (!btnSrc.includes("customClass?:")) {
    btnSrc = btnSrc.replace(
      /elementId\?: string \| undefined;/,
      `elementId?: string | undefined;\n  customClass?: string | undefined;\n  themeGroup?: string | undefined;\n  stickTo?: string | undefined;\n  "data-ecmd-stick-to"?: string | undefined;`
    );
    btnSrc = btnSrc.replace(
      /className=\{`ecmd-steel-button-root button-mount \$\{className\}`\.trim\(\)\}/,
      `{...((props.stickTo || props["data-ecmd-stick-to"]) ? { "data-ecmd-stick-to": String(props.stickTo || props["data-ecmd-stick-to"]).trim() } : {})}\n      className={["ecmd-steel-button-root button-mount", (props.themeGroup || "").replace(/^\\.+/, "").replace(/^none$/, ""), (props.customClass || "").split(/[\\s,]+/).map((t) => t.trim().replace(/^\\.+/, "")).filter(Boolean).join(" "), className].filter(Boolean).join(" ").trim()}`
    );
    fs.writeFileSync(btnPath, btnSrc, "utf8");
    console.log("1b. Added customClass, themeGroup & data-ecmd-stick-to pass-through to EcmdBrushedSteelButton.tsx");
  }
}

// ============================================================================
// 2. Update src/plasmic-init.ts:
//    - Strip any stray BOM on import lines
//    - Register all Alloy props, customClass, themeGroup, elementId, stickTo /
//      data-ecmd-stick-to, allowOverflow & popups on BrushedMetalSurface
//    - Also expose customClass & themeGroup on EcmdBrushedSteelButton
// ============================================================================
const initPath = path.join(srcDir, "plasmic-init.ts");
let initSrc = fs.readFileSync(initPath, "utf8").replace(/\uFEFF/g, "").replace(/\r\n/g, "\n");

const newSurfaceRegistration = `registerEcmdComponent(EcmdBrushedMetalSurface, {
  name: "BrushedMetalSurface",
  displayName: "Brushed Metal Surface",
  importPath: "./src/components/EcmdBrushedMetalSurface",
  props: {
    themeGroup: {
      type: "custom",
      control: EcmdGroupSelectControl as any,
      defaultValue: "none",
      displayName: "Site Themes Group",
    },
    customClass: {
      type: "string",
      displayName: "Custom CSS Class (for Metal Surfaces Group)",
      description: "Add one or more class names (e.g. vehicle-tray or metal-card) to target in Site Themes -> Metal Surfaces.",
    },
    elementId: {
      type: "string",
      displayName: "Element ID",
    },
    stickTo: {
      type: "string",
      displayName: "Stick To Target (data-ecmd-stick-to)",
      description: "Declarative Stick-To rule (e.g. above:#siteFooter:0 or below:#header:0).",
    },
    "data-ecmd-stick-to": {
      type: "string",
      displayName: "data-ecmd-stick-to (Raw Attribute)",
      hidden: (ps: any) => Boolean(ps?.stickTo),
    },
    grainStyle: {
      type: "choice",
      options: ["linear", "radial"],
      defaultValue: "linear",
      displayName: "Grain Style",
    },
    mounting: {
      type: "choice",
      options: ["Raised / Extruded", "Flush with seam", "Flush seamless"],
      defaultValue: "Raised / Extruded",
      displayName: "Mounting Profile",
    },
    matchSides: {
      type: "boolean",
      defaultValue: false,
      displayName: "Match 3D Rim & Sides to Metal Finish",
    },
    finishPreset: {
      type: "choice",
      options: ["steel", "aluminum", "graphite"],
      defaultValue: "steel",
      displayName: "Finish Preset",
    },
    finishSettings: {
      type: "custom",
      control: EcmdMetalButtonFinishPopupControl as any,
      displayName: "Metal Finish, Mounting & Grain (Popup)",
    },
    depthShadowSettings: {
      type: "custom",
      control: EcmdMetalButtonDepthShadowPopupControl as any,
      displayName: "Corner, 3D Depth & Shadow (Popup)",
    },
    behaviorGlowSettings: {
      type: "custom",
      control: EcmdMetalButtonBehaviorGlowPopupControl as any,
      displayName: "Motion, Lock & Glow Lighting (Popup)",
    },
    labelSettings: {
      type: "custom",
      control: EcmdMetalButtonLabelPopupControl as any,
      displayName: "Typography & CNC Engraving (Popup)",
    },
    baseMetalTint: {
      type: "string",
      displayName: "Base Metal Tint",
    },
    highlightIntensity: {
      type: "number",
      defaultValue: 65,
      displayName: "Highlight Intensity (%)",
    },
    sheenAngle: {
      type: "number",
      defaultValue: 110,
      displayName: "Sheen Angle (deg)",
    },
    grainOpacity: {
      type: "number",
      defaultValue: 18,
      displayName: "Grain Opacity (%)",
    },
    bevelHighlight: {
      type: "number",
      defaultValue: 60,
      displayName: "Bevel Highlight (%)",
    },
    borderRadius: {
      type: "string",
      defaultValue: "12px",
      displayName: "Corner Radius (0px - 999px)",
    },
    padding: {
      type: "string",
      defaultValue: "24px",
      displayName: "Padding",
    },
    minHeight: {
      type: "string",
      displayName: "Min Height",
    },
    textColor: {
      type: "string",
      displayName: "Text Color Override",
    },
    autoContrastText: {
      type: "boolean",
      defaultValue: true,
      displayName: "Auto Contrast Text",
    },
    lockPositionWhenSelected: {
      type: "boolean",
      defaultValue: false,
      displayName: "Lock Position (Disable Hover Motion)",
    },
    allowOverflow: {
      type: "boolean",
      defaultValue: false,
      displayName: "Allow Child Dropdown Overflow",
    },
    children: {
      type: "slot",
      displayName: "Content",
    },
  } as any,
});`;

initSrc = initSrc.replace(
  /registerEcmdComponent\(EcmdBrushedMetalSurface,\s*\{[\s\S]*?\n\}\);/,
  newSurfaceRegistration
);

// Also add customClass & themeGroup to EcmdBrushedSteelButton in plasmic-init.ts if not yet there
if (!initSrc.slice(initSrc.indexOf("ECMD_BRUSHED_STEEL_BUTTON_START"), initSrc.indexOf("ECMD_BRUSHED_STEEL_BUTTON_END")).includes("customClass:")) {
  initSrc = initSrc.replace(
    /(elementId:\s*\{\s*type:\s*"string",\s*displayName:\s*"Element ID",\s*\},)/,
    `$1
    themeGroup: {
      type: "custom",
      control: EcmdGroupSelectControl as any,
      defaultValue: "none",
      displayName: "Site Themes Group",
    },
    customClass: {
      type: "string",
      displayName: "Custom CSS Class (for Metal Surfaces Group)",
    },
    stickTo: {
      type: "string",
      displayName: "Stick To Target (data-ecmd-stick-to)",
    },`
  );
}

fs.writeFileSync(initPath, initSrc, "utf8");
console.log("2. Updated BrushedMetalSurface & EcmdBrushedSteelButton registrations in src/plasmic-init.ts");

// ============================================================================
// 3. Rename "Metal Button" -> "Metal Surfaces" across Site Themes UI
//    (Keeping id: "metal-button" intact so zero saved profiles/groups break!)
// ============================================================================
const profilesPath = path.join(srcDir, "components", "EcmdAttributeProfilesModal.tsx");
if (fs.existsSync(profilesPath)) {
  let profSrc = fs.readFileSync(profilesPath, "utf8").replace(/\r\n/g, "\n");
  profSrc = profSrc.replace(
    /id:\s*"metal-button",\s*\n\s*name:\s*"Metal Button"/,
    'id: "metal-button",\n    name: "Metal Surfaces"'
  );
  // Also auto-upgrade any cached built-in "Metal Button" name in localStorage on load
  profSrc = profSrc.replace(
    /if \(saved\) \{\s*\n\s*merged\.push\(\{ \.\.\.saved, builtIn: true \}\);/,
    `if (saved) {\n        const upgradedName = b.id === "metal-button" && saved.name === "Metal Button" ? "Metal Surfaces" : saved.name;\n        merged.push({ ...saved, name: upgradedName, builtIn: true });`
  );
  fs.writeFileSync(profilesPath, profSrc, "utf8");
  console.log("3a. Renamed profile 'Metal Button' -> 'Metal Surfaces' in EcmdAttributeProfilesModal.tsx");
}

const grpSecPath = path.join(srcDir, "components", "EcmdMetalButtonThemeGroupSection.tsx");
if (fs.existsSync(grpSecPath)) {
  let grpSec = fs.readFileSync(grpSecPath, "utf8").replace(/\r\n/g, "\n");
  grpSec = grpSec
    .replace(/🔩 Alloy Metal Button Group/g, "🔩 Metal Surfaces Group")
    .replace(/🔩 Metal Button Attribute Group/g, "🔩 Metal Surfaces Group")
    .replace(/Target All Metal Buttons/g, "Target All Metal Surfaces & Buttons")
    .replace(
      /const targetsAllSteel = \(currentSelector \|\| ""\)\.includes\("\.ecmd-steel-button-root"\);/,
      'const targetsAllSteel = (currentSelector || "").includes(".ecmd-steel-button-root") && (currentSelector || "").includes(".ecmd-brushed-metal-surface");'
    );
  fs.writeFileSync(grpSecPath, grpSec, "utf8");
  console.log("3b. Updated EcmdMetalButtonThemeGroupSection.tsx header & quick-target to 'Metal Surfaces'");
}

const dynMgrPath = path.join(srcDir, "components", "EcmdDynamicGroupManager.tsx");
if (fs.existsSync(dynMgrPath)) {
  let dynSrc = fs.readFileSync(dynMgrPath, "utf8").replace(/\r\n/g, "\n");
  const origDyn = dynSrc;
  // Update display strings & quick-target selector in EcmdDynamicGroupManager.tsx
  dynSrc = dynSrc
    .replace(/"Metal Button"/g, '"Metal Surfaces"')
    .replace(/Metal Button Group/g, "Metal Surfaces Group");
  // Expand quick-target selector where .ecmd-steel-button-root was added alone
  dynSrc = dynSrc.replace(
    /(onQuickTargetAllButtons[\s\S]{0,400}?)"\.ecmd-steel-button-root"/g,
    '$1".ecmd-steel-button-root, .ecmd-brushed-metal-surface"'
  );
  if (dynSrc !== origDyn) {
    fs.writeFileSync(dynMgrPath, dynSrc, "utf8");
    console.log("3c. Updated 'Metal Surfaces' label & quick-target selector in EcmdDynamicGroupManager.tsx");
  }
}
