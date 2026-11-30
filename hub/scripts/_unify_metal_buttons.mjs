import fs from "node:fs";
import path from "node:path";

const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";
const compDir = path.join(hubDir, "src", "components");
const popupCtrlPath = path.join(compDir, "EcmdMetalButtonPopupControls.tsx");
const steelBtnPath = path.join(compDir, "EcmdBrushedSteelButton.tsx");
const metalBtnPath = path.join(compDir, "EcmdBrushedMetalButton.tsx");
const initPath = path.join(hubDir, "src", "plasmic-init.ts");

if (!fs.existsSync(compDir)) {
  throw new Error(`Missing components folder: ${compDir}`);
}

// 1. Add grainStyle ("radial" | "linear") to MetalButtonFinishPopupConfig & popup UI
let popupSrc = fs.readFileSync(popupCtrlPath, "utf8");

if (!popupSrc.includes("export type MetalButtonGrainStyle")) {
  popupSrc = popupSrc.replace(
    'export type MetalButtonFinishPreset = "Steel" | "Aluminum" | "Graphite";',
    'export type MetalButtonFinishPreset = "Steel" | "Aluminum" | "Graphite";\nexport type MetalButtonGrainStyle = "radial" | "linear";'
  );

  popupSrc = popupSrc.replace(
    `export interface MetalButtonFinishPopupConfig {
  finish?: MetalButtonFinishPreset;
  tint?: string;
  highlight?: number;
  angle?: number;
  grain?: number;
  bevel?: number;
}`,
    `export interface MetalButtonFinishPopupConfig {
  grainStyle?: MetalButtonGrainStyle | undefined;
  finish?: MetalButtonFinishPreset;
  tint?: string;
  highlight?: number;
  angle?: number;
  grain?: number;
  bevel?: number;
}`
  );

  popupSrc = popupSrc.replace(
    `<span style={sectionTitleStyle}>Finish Presets</span>`,
    `<span style={sectionTitleStyle}>Grain Texture Engine</span>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              {(["radial", "linear"] as const).map((gMode) => {
                const currentGrain = cur.grainStyle ?? "radial";
                const isAct = currentGrain === gMode;
                return (
                  <button
                    key={gMode}
                    type="button"
                    onClick={() => update({ grainStyle: gMode })}
                    style={{
                      padding: "6px 8px",
                      borderRadius: 6,
                      border: isAct ? "1.5px solid #0D9488" : "1px solid #CBD5E1",
                      background: isAct ? "rgba(13, 148, 136, 0.14)" : "#FFFFFF",
                      color: isAct ? "#0F766E" : "#334155",
                      fontSize: 11,
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    {gMode === "radial" ? "Radial Spun Grain" : "Linear Sheet Grain"}
                  </button>
                );
              })}
            </div>
            <span style={{ ...sectionTitleStyle, marginTop: 4 }}>Finish Presets</span>`
  );

  fs.writeFileSync(popupCtrlPath, popupSrc, "utf8");
}

// 2. Unified EcmdBrushedSteelButton supporting both Radial and Linear grain engines + Stretch width + Custom Slot
const unifiedSteelCode = `import React, { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import "../styles/ecmd-brushed-steel-button.css";
import {
  BUTTON_FINISH_PRESETS,
  parsePopupConfig,
  type ButtonClickSelectionMode,
  type MetalButtonBehaviorGlowPopupConfig,
  type MetalButtonDepthShadowPopupConfig,
  type MetalButtonFinishPopupConfig,
  type MetalButtonFinishPreset,
  type MetalButtonGrainStyle,
  type MetalButtonLabelPopupConfig,
} from "./EcmdMetalButtonPopupControls";

export type EcmdButtonMode = ButtonClickSelectionMode;

export interface EcmdBrushedSteelButtonProps {
  id?: string;
  elementId?: string;
  label?: string;
  grainStyle?: MetalButtonGrainStyle;
  buttonMode?: EcmdButtonMode;
  clickBehavior?: ButtonClickSelectionMode;
  finish?: MetalButtonFinishPreset;
  tint?: string;
  highlight?: number;
  angle?: number;
  grain?: number;
  bevel?: number;
  width?: string | number;
  height?: string | number;
  radius?: number;
  depth?: number;
  glowShadowColor?: string;
  glowColor?: string;
  glowIntensity?: number;
  glowSize?: number;
  font?: string;
  fontSize?: number;
  fontWeight?: string | number;
  lineHeight?: string | number;
  labelColor?: string;
  labelColorOverride?: string;
  textInnerShadowX?: number;
  textInnerShadowY?: number;
  textInnerShadowBlur?: number;
  textInnerShadowColor?: string;
  textInnerShadowOpacity?: number;
  textOuterShadowX?: number;
  textOuterShadowY?: number;
  textOuterShadowBlur?: number;
  textOuterShadowColor?: string;
  textOuterShadowOpacity?: number;
  shadowX?: number;
  shadowY?: number;
  shadowBlur?: number;
  shadowSpread?: number;
  shadowColor?: string;
  pressed?: boolean;
  defaultPressed?: boolean;
  useCustomSlot?: boolean;
  labelSettings?: MetalButtonLabelPopupConfig | string;
  finishSettings?: MetalButtonFinishPopupConfig | string;
  behaviorGlowSettings?: MetalButtonBehaviorGlowPopupConfig | string;
  depthShadowSettings?: MetalButtonDepthShadowPopupConfig | string;
  onPressedChange?: (pressed: boolean) => void;
  onAction?: () => void;
  onClick?: () => void;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const LINEAR_GRAIN_DATA_URI =
  "url(\\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.025 .75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Cpath fill='%23888' filter='url(%23g)' d='M0 0h180v180H0z'/%3E%3C/svg%3E\\")";

const MOMENTARY_ID_PATTERN =
  /^(packageRepWhatsIncluded|whatsIncludedBtn|packageRepCartButton|addToCartBtn)$/i;
const MOMENTARY_LABEL_PATTERN =
  /^(what['\u2019]?s\\s+included\\??|add\\s+to\\s+cart|book\\s+now|checkout|continue|submit|save|close|cancel)$/i;

function clampNum(val: unknown, fallback: number, min: number, max: number): number {
  const n = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function resolveCssSize(val: string | number | undefined, fallback: string): string {
  if (typeof val === "number") {
    return Number.isFinite(val) && val > 0 ? \`\${val}px\` : fallback;
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return fallback;
    if (/^\\d+(\\.\\d+)?$/.test(trimmed)) return \`\${trimmed}px\`;
    if (trimmed.toLowerCase() === "stretch" || trimmed.toLowerCase() === "fill") return "100%";
    return trimmed;
  }
  return fallback;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = (hex || "#54E9EA").trim().replace(/^#/, "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return \`rgba(84, 233, 234, \${alpha})\`;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return \`rgba(\${r}, \${g}, \${b}, \${alpha})\`;
}

function computeContrastColor(tintHex: string, highlightPct: number, linearMode: boolean): string {
  const matches = (tintHex || "#a8adb2").match(/[a-fA-F\\d]{2}/g);
  if (!matches || matches.length < 3) return linearMode ? "#101613" : "#39393c";
  const r0 = parseInt(matches[0] ?? "a8", 16) / 255;
  const g0 = parseInt(matches[1] ?? "ad", 16) / 255;
  const b0 = parseInt(matches[2] ?? "b2", 16) / 255;
  const weights: [number, number, number] = [0.2126, 0.7152, 0.0722];

  const luminance = (channels: [number, number, number]) => {
    let sum = 0;
    for (let i = 0; i < 3; i += 1) {
      const c = channels[i] ?? 0;
      const w = weights[i] ?? 0;
      const lin = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      sum += lin * w;
    }
    return sum;
  };

  const darkChannels: [number, number, number] = [r0 * 0.64, g0 * 0.64, b0 * 0.64];
  const lift = 0.15 + (highlightPct / 100) * 0.72;
  const lightChannels: [number, number, number] = [
    r0 + (1 - r0) * lift,
    g0 + (1 - g0) * lift,
    b0 + (1 - b0) * lift,
  ];
  const darkest = luminance(darkChannels);
  const lightest = luminance(lightChannels);
  const isLightSurface = (darkest + 0.05) / 0.05 >= 1.05 / (lightest + 0.05);
  if (linearMode) {
    return isLightSurface ? "#101613" : "#ffffff";
  }
  return isLightSurface ? "#39393c" : "#f4f6f2";
}

function isAutoMomentary(resolvedId?: string, label?: string, rootEl?: HTMLElement | null): boolean {
  if (resolvedId && MOMENTARY_ID_PATTERN.test(resolvedId.trim())) return true;
  if (label && MOMENTARY_LABEL_PATTERN.test(label.trim())) return true;
  if (rootEl) {
    const modeAttr = (rootEl.getAttribute("data-ecmd-btn-mode") || "").trim().toLowerCase();
    if (modeAttr === "momentary" || modeAttr === "action") return true;
    const actionAttr = (rootEl.getAttribute("data-ecmd-action") || "").trim();
    if (actionAttr) return true;
  }
  return false;
}

export function EcmdBrushedSteelButton(props: EcmdBrushedSteelButtonProps) {
  const {
    id,
    elementId,
    label = "Exterior",
    width = "220px",
    height = "35px",
    useCustomSlot = false,
    onPressedChange,
    onAction,
    onClick,
    children,
    className = "",
    style,
  } = props;

  const lblCfg = useMemo(() => parsePopupConfig<MetalButtonLabelPopupConfig>(props.labelSettings), [props.labelSettings]);
  const finCfg = useMemo(() => parsePopupConfig<MetalButtonFinishPopupConfig>(props.finishSettings), [props.finishSettings]);
  const behCfg = useMemo(() => parsePopupConfig<MetalButtonBehaviorGlowPopupConfig>(props.behaviorGlowSettings), [props.behaviorGlowSettings]);
  const geoCfg = useMemo(() => parsePopupConfig<MetalButtonDepthShadowPopupConfig>(props.depthShadowSettings), [props.depthShadowSettings]);

  const uid = "ecmd-steel-fx-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const btnUid = uid + "-btn";
  const rootRef = useRef<HTMLDivElement | null>(null);
  const resolvedId = elementId || id || undefined;

  const resolvedGrainStyle: MetalButtonGrainStyle =
    (finCfg.grainStyle ?? props.grainStyle ?? "radial") === "linear" ? "linear" : "radial";
  const isLinearGrain = resolvedGrainStyle === "linear";

  const resolvedMode: ButtonClickSelectionMode =
    behCfg.clickBehavior ?? props.clickBehavior ?? props.buttonMode ?? "auto";
  const resolvedDefaultPressed = behCfg.defaultPressed ?? props.defaultPressed ?? false;
  const controlledPressed = behCfg.pressed !== undefined ? behCfg.pressed : props.pressed;

  const effectiveMomentary =
    resolvedMode === "momentary" ||
    (resolvedMode === "auto" && isAutoMomentary(resolvedId, label, rootRef.current));

  const finishRaw = finCfg.finish ?? props.finish ?? "Steel";
  const activeFinish: MetalButtonFinishPreset =
    finishRaw === "Aluminum" || finishRaw === "Graphite" ? finishRaw : "Steel";
  const preset = BUTTON_FINISH_PRESETS[activeFinish];
  const prevFinishRef = useRef<MetalButtonFinishPreset>(activeFinish);
  const finishChanged = prevFinishRef.current !== activeFinish;

  useEffect(() => {
    prevFinishRef.current = activeFinish;
  }, [activeFinish]);

  const [internalActive, setInternalActive] = useState<boolean>(resolvedDefaultPressed);
  useEffect(() => {
    setInternalActive(resolvedDefaultPressed);
  }, [resolvedDefaultPressed]);

  const isControlled = typeof controlledPressed === "boolean";
  const active = effectiveMomentary ? false : isControlled ? Boolean(controlledPressed) : internalActive;

  function clearSelectionAndFocus(btnEl?: HTMLButtonElement | null) {
    const root = rootRef.current;
    if (root) {
      root.setAttribute("data-ecmd-selected", "false");
    }
    if (btnEl) {
      btnEl.setAttribute("data-ecmd-selected", "false");
      btnEl.setAttribute("aria-pressed", "false");
      btnEl.classList.remove("active", "is-pressed");
      btnEl.blur();
    }
  }

  function handleClick(e: MouseEvent<HTMLButtonElement>) {
    const btnEl = e.currentTarget;
    const momentaryNow =
      resolvedMode === "momentary" ||
      (resolvedMode === "auto" && isAutoMomentary(resolvedId, label, rootRef.current));

    if (momentaryNow) {
      if (!isControlled && internalActive) {
        setInternalActive(false);
      }
      onAction?.();
      onClick?.();
      clearSelectionAndFocus(btnEl);
      if (typeof window !== "undefined") {
        window.requestAnimationFrame(() => clearSelectionAndFocus(btnEl));
      }
      return;
    }

    const next = resolvedMode === "enable-on-click" ? true : !active;
    if (!isControlled) {
      setInternalActive(next);
    }
    onPressedChange?.(next);
    onAction?.();
    onClick?.();
  }

  const rawTint = String(finCfg.tint ?? props.tint ?? "").trim();
  const isDefaultSteelTint = !rawTint || rawTint.toUpperCase() === "#A8ADB2";
  const resolvedTint =
    activeFinish === "Steel"
      ? rawTint || preset.tint
      : finishChanged || isDefaultSteelTint
        ? preset.tint
        : rawTint;

  const rawHighlight = finCfg.highlight ?? props.highlight;
  const resolvedHighlight =
    rawHighlight !== undefined && !(finishChanged && rawHighlight === 65)
      ? clampNum(rawHighlight, preset.highlight, 0, 100)
      : preset.highlight;

  const rawAngle = finCfg.angle ?? props.angle;
  const resolvedAngle =
    rawAngle !== undefined && !(finishChanged && rawAngle === 110)
      ? clampNum(rawAngle, preset.angle, 0, 360)
      : preset.angle;

  const rawGrain = finCfg.grain ?? props.grain;
  const resolvedGrain =
    rawGrain !== undefined && !(finishChanged && rawGrain === 18)
      ? clampNum(rawGrain, preset.grain, 0, 100)
      : preset.grain;

  const rawBevel = finCfg.bevel ?? props.bevel;
  const resolvedBevel =
    rawBevel !== undefined && !(finishChanged && rawBevel === 60)
      ? clampNum(rawBevel, preset.bevel, 0, 100)
      : preset.bevel;

  const outerWidth = resolveCssSize(width, "220px");
  const outerHeight = resolveCssSize(height, "35px");
  const hasExplicitPropWidth = outerWidth !== "220px";
  // Honor Plasmic Size -> Width: Stretch (style.width) when Width prop is left at its default "220px"
  const effectiveRootWidth = hasExplicitPropWidth
    ? outerWidth
    : style?.width !== undefined
      ? style.width
      : undefined;

  const resolvedRadius = geoCfg.radius ?? props.radius;
  const defaultDepth = isLinearGrain ? 3 : 0.5;
  const resolvedDepth = clampNum(geoCfg.depth ?? props.depth, defaultDepth, 0, 24);
  const edgeTop = Number((resolvedDepth * (isLinearGrain ? 2 / 3 : 0.5)).toFixed(2));

  const resolvedShadowX = clampNum(geoCfg.shadowX ?? props.shadowX, 0, -100, 100);
  const resolvedShadowY = clampNum(geoCfg.shadowY ?? props.shadowY, 14, -100, 150);
  const resolvedShadowBlur = clampNum(geoCfg.shadowBlur ?? props.shadowBlur, 22, 0, 160);
  const resolvedShadowSpread = clampNum(geoCfg.shadowSpread ?? props.shadowSpread, -8, -50, 100);
  const resolvedShadowColor = String(geoCfg.shadowColor ?? props.shadowColor ?? "#000000").trim() || "#000000";

  const isDefaultRadialShadow =
    !isLinearGrain &&
    resolvedShadowX === 0 &&
    resolvedShadowY === 14 &&
    resolvedShadowBlur === 22 &&
    resolvedShadowSpread === -8 &&
    resolvedShadowColor.toLowerCase() === "#000000" &&
    resolvedDepth === 0.5;

  const computedButtonShadow = isDefaultRadialShadow
    ? "0 0.25px 0 #626262, 0 0.5px 0 #333333, 0 14px 22px -8px #000c, 0 4px 6px #0008, inset 0 0.25px 0.25px #fff"
    : \`0 \${edgeTop}px 0 #626262, 0 \${resolvedDepth}px 0 #333333, \${resolvedShadowX}px \${Number((resolvedShadowY + resolvedDepth - (isLinearGrain ? 3 : 0.5)).toFixed(2))}px \${resolvedShadowBlur}px \${resolvedShadowSpread}px \${resolvedShadowColor}, inset 0 0.25px 0.25px #fff\`;

  const bevelScale = resolvedBevel / 60;
  const sideAlpha = Math.min(1, Number((0.4 * bevelScale).toFixed(3)));
  const topAlpha = Math.min(1, Number((0.6 * bevelScale).toFixed(3)));
  const botAlpha = Math.min(1, Number((0.5 * bevelScale).toFixed(3)));

  const linearBevelTop = Math.min(1, Number(((resolvedBevel / 100) * 1.15).toFixed(3)));
  const linearBevelLeft = Math.min(1, Number(((resolvedBevel / 100) * 0.75).toFixed(3)));
  const linearBevelGlow = Number((linearBevelTop * 0.55).toFixed(3));

  const computedFaceBevel = isLinearGrain
    ? \`inset 0 1px 0 rgba(255,255,255,\${linearBevelTop}), inset 1px 0 0 rgba(255,255,255,\${linearBevelLeft}), inset 0 2px 3px rgba(255,255,255,\${linearBevelGlow}), inset 0 -0.25px 0 #0003\`
    : resolvedBevel === 60
      ? "inset 0.25px 0 0.25px #fff6, inset -0.25px 0 0.25px #fff6, inset 0 0.25px 0.25px #fff9, inset 0 -0.25px 0.25px #ffffff80"
      : \`inset 0.25px 0 0.25px rgba(255,255,255,\${sideAlpha}), inset -0.25px 0 0.25px rgba(255,255,255,\${sideAlpha}), inset 0 0.5px 0.5px rgba(255,255,255,\${topAlpha}), inset 0 -0.25px 0.25px rgba(255,255,255,\${botAlpha})\`;

  const hasCustomTint = resolvedTint.toUpperCase() !== "#A8ADB2";
  const hasCustomRadialOverlay =
    !isLinearGrain && (hasCustomTint || resolvedHighlight !== 65 || resolvedAngle !== 110 || resolvedGrain !== 18);

  const resolvedGlowShadowColor = String(behCfg.glowShadowColor ?? props.glowShadowColor ?? "#54E9EA").trim() || "#54E9EA";
  const hasCustomGlowShadowColor = resolvedGlowShadowColor.toUpperCase() !== "#54E9EA";

  const customScopedCss = useMemo(() => {
    const rules: string[] = [];
    if (hasCustomGlowShadowColor) {
      const c1 = hexToRgba(resolvedGlowShadowColor, 0.8);
      const c2 = hexToRgba(resolvedGlowShadowColor, 0.6);
      const c3 = hexToRgba(resolvedGlowShadowColor, 0.34);
      const c4 = hexToRgba(resolvedGlowShadowColor, 0.16);
      rules.push(
        \`[data-ecmd-steel-btn="\${btnUid}"]::before { box-shadow: 0 0 3px 1px \${c1}, 0 3px 10px 2px \${c2}, 0 7px 24px 5px \${c3}, 0 12px 46px 9px \${c4} !important; }\`
      );
    }
    if (isLinearGrain) {
      // Override .steel-face radial CSS background & ::before/::after pseudo-layers cleanly when Linear grain is selected
      rules.push(\`
[data-ecmd-steel-btn="\${btnUid}"] .steel-face {
  background-color: \${resolvedTint} !important;
  background-image:
    linear-gradient(0deg, #0000000c, #ffffff26 46%, #0000000a),
    linear-gradient(90deg, #00000030, transparent 22%, #ffffff36 35%, #00000026 55%, #ffffff28 76%, #00000026) !important;
}
[data-ecmd-steel-btn="\${btnUid}"] .steel-face::before {
  content: "" !important;
  position: absolute !important;
  inset: 0 !important;
  z-index: 0 !important;
  pointer-events: none !important;
  border-radius: inherit !important;
  background: linear-gradient(\${resolvedAngle}deg, transparent 5%, #ffffff14 17%, #ffffffd9 34%, #ffffff08 54%, #00000026 67%, #ffffff80 86%, transparent) !important;
  opacity: \${resolvedHighlight / 100} !important;
  mix-blend-mode: normal !important;
}
[data-ecmd-steel-btn="\${btnUid}"] .steel-face::after {
  content: "" !important;
  position: absolute !important;
  inset: 0 !important;
  z-index: 0 !important;
  pointer-events: none !important;
  border-radius: inherit !important;
  background-image: \${LINEAR_GRAIN_DATA_URI} !important;
  background-repeat: repeat !important;
  background-size: 180px 180px !important;
  mix-blend-mode: multiply !important;
  opacity: \${resolvedGrain / 100} !important;
}
\`);
    }
    return rules.join("\\n");
  }, [
    btnUid,
    hasCustomGlowShadowColor,
    resolvedGlowShadowColor,
    isLinearGrain,
    resolvedTint,
    resolvedAngle,
    resolvedHighlight,
    resolvedGrain,
  ]);

  const resolvedGlowIntensity = clampNum(behCfg.glowIntensity ?? props.glowIntensity, 0, 0, 100);
  const resolvedGlowSize = clampNum(behCfg.glowSize ?? props.glowSize, 260, 80, 3840);
  const resolvedGlowColor = String(behCfg.glowColor ?? props.glowColor ?? "#a3ad87").trim() || "#a3ad87";

  const defaultOutOpacity = isLinearGrain ? 18 : 0;
  const inOpacity = clampNum(lblCfg.textInnerShadowOpacity ?? props.textInnerShadowOpacity, 0, 0, 100) / 100;
  const outOpacity = clampNum(lblCfg.textOuterShadowOpacity ?? props.textOuterShadowOpacity, defaultOutOpacity, 0, 100) / 100;
  const useCustomTextShadows = inOpacity > 0 || outOpacity > 0;
  const inDx = clampNum(lblCfg.textInnerShadowX ?? props.textInnerShadowX, 0, -50, 50);
  const inDy = clampNum(lblCfg.textInnerShadowY ?? props.textInnerShadowY, isLinearGrain ? 1 : 0.65, -50, 50);
  const inBlur = Math.max(0.01, clampNum(lblCfg.textInnerShadowBlur ?? props.textInnerShadowBlur, isLinearGrain ? 0.8 : 0.5, 0, 40));
  const inColor = String(lblCfg.textInnerShadowColor ?? props.textInnerShadowColor ?? (isLinearGrain ? "#000000" : "#161618")).trim() || "#161618";

  const outDx = clampNum(lblCfg.textOuterShadowX ?? props.textOuterShadowX, 0, -50, 50);
  const outDy = clampNum(lblCfg.textOuterShadowY ?? props.textOuterShadowY, isLinearGrain ? 1 : 0.65, -50, 50);
  const outBlur = Math.max(0.01, clampNum(lblCfg.textOuterShadowBlur ?? props.textOuterShadowBlur, isLinearGrain ? 0.8 : 0.5, 0, 40));
  const outColor = String(lblCfg.textOuterShadowColor ?? props.textOuterShadowColor ?? "#ffffff").trim() || "#ffffff";

  const rawLabelColor = String(lblCfg.labelColor ?? props.labelColor ?? props.labelColorOverride ?? "").trim();
  const resolvedLabelColor = useMemo(() => {
    if (rawLabelColor) return rawLabelColor;
    if (isLinearGrain || hasCustomTint) {
      return computeContrastColor(resolvedTint, resolvedHighlight, isLinearGrain);
    }
    return undefined;
  }, [rawLabelColor, isLinearGrain, hasCustomTint, resolvedTint, resolvedHighlight]);

  const resolvedFont = lblCfg.font ?? props.font ?? (isLinearGrain ? '"DM Sans", sans-serif' : undefined);
  const resolvedFontSize = lblCfg.fontSize ?? props.fontSize ?? (isLinearGrain ? 19 : undefined);
  const resolvedFontWeight = lblCfg.fontWeight ?? props.fontWeight;
  const resolvedLineHeight = lblCfg.lineHeight ?? props.lineHeight;

  const labelStyle: CSSProperties = {
    position: "relative",
    zIndex: 2,
    ...(resolvedFont && String(resolvedFont).trim() ? { fontFamily: String(resolvedFont).trim() } : {}),
    ...(typeof resolvedFontSize === "number" && Number.isFinite(resolvedFontSize) && resolvedFontSize > 0
      ? { fontSize: \`\${clampNum(resolvedFontSize, 19, 8, 160)}px\` }
      : {}),
    ...(resolvedFontWeight !== undefined && String(resolvedFontWeight).trim() !== ""
      ? { fontWeight: resolvedFontWeight as CSSProperties["fontWeight"] }
      : {}),
    ...(resolvedLineHeight !== undefined && String(resolvedLineHeight).trim() !== ""
      ? { lineHeight: resolvedLineHeight }
      : {}),
    ...(resolvedLabelColor ? { color: resolvedLabelColor } : {}),
    ...(isLinearGrain
      ? {
          WebkitTextStroke: "0px transparent",
          letterSpacing: "-0.025em",
          textShadow: useCustomTextShadows ? "none" : "0 1px 1px #ffffff30",
        }
      : {}),
    ...(useCustomTextShadows
      ? {
          textShadow: "none",
          WebkitTextStroke: "0px transparent",
          filter: \`url(#\${uid})\`,
        }
      : {}),
  };

  const rootVars: Record<string, string | number | undefined> = {
    "--button-outer-width": effectiveRootWidth ? String(effectiveRootWidth) : outerWidth,
    "--button-width": "100%",
    "--button-height": outerHeight,
    ...(typeof resolvedRadius === "number" && Number.isFinite(resolvedRadius) && resolvedRadius >= 0
      ? { "--button-radius": \`\${clampNum(resolvedRadius, 4, 0, 180)}px\` }
      : {}),
  };

  const resolvedLabelText = typeof label === "string" && label.length > 0 ? label : "Exterior";

  return (
    <div
      ref={rootRef}
      id={resolvedId}
      data-ecmd-btn-mode={effectiveMomentary ? "momentary" : resolvedMode}
      data-ecmd-selected={active ? "true" : "false"}
      data-ecmd-finish={activeFinish}
      data-ecmd-grain={resolvedGrainStyle}
      className={\`ecmd-steel-button-root button-mount \${className}\`.trim()}
      style={
        {
          position: "relative",
          maxWidth: "100%",
          minWidth: 0,
          ...rootVars,
          ...style,
          ...(effectiveRootWidth !== undefined ? { width: effectiveRootWidth } : {}),
        } as CSSProperties
      }
    >
      {customScopedCss && <style dangerouslySetInnerHTML={{ __html: customScopedCss }} />}
      {useCustomTextShadows && (
        <svg
          width="0"
          height="0"
          aria-hidden="true"
          style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none", overflow: "hidden" }}
        >
          <defs>
            <filter id={uid} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
              <feComponentTransfer in="SourceAlpha" result="invAlpha">
                <feFuncA type="table" tableValues="1 0" />
              </feComponentTransfer>
              <feGaussianBlur in="invAlpha" stdDeviation={inBlur} result="blurInv" />
              <feOffset in="blurInv" dx={inDx} dy={inDy} result="offInv" />
              <feFlood floodColor={inColor} floodOpacity={inOpacity} result="inFlood" />
              <feComposite in="inFlood" in2="offInv" operator="in" result="inRaw" />
              <feComposite in="inRaw" in2="SourceAlpha" operator="in" result="inClip" />

              <feGaussianBlur in="SourceAlpha" stdDeviation={outBlur} result="outBlur" />
              <feOffset in="outBlur" dx={outDx} dy={outDy} result="outOff" />
              <feFlood floodColor={outColor} floodOpacity={outOpacity} result="outFlood" />
              <feComposite in="outFlood" in2="outOff" operator="in" result="outShadow" />

              <feMerge>
                <feMergeNode in="outShadow" />
                <feMergeNode in="SourceGraphic" />
                <feMergeNode in="inClip" />
              </feMerge>
            </filter>
          </defs>
        </svg>
      )}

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

      <button
        className="steel-button"
        data-ecmd-steel-btn={btnUid}
        style={{
          position: "relative",
          zIndex: 1,
          borderWidth: 0,
          boxShadow: computedButtonShadow,
        }}
        type="button"
        data-ecmd-selected={active ? "true" : "false"}
        aria-pressed={effectiveMomentary ? undefined : active}
        aria-label={resolvedLabelText}
        onClick={handleClick}
      >
        <span
          className="steel-face"
          style={{
            inset: "0.25px",
            borderRadius: "calc(var(--button-radius) - 0.25px)",
            boxShadow: computedFaceBevel,
            overflow: "hidden",
          }}
        >
          {hasCustomRadialOverlay && (
            <>
              {hasCustomTint && (
                <span
                  aria-hidden="true"
                  style={{
                    position: "absolute",
                    inset: 0,
                    borderRadius: "inherit",
                    backgroundColor: resolvedTint,
                    mixBlendMode: activeFinish === "Graphite" ? "multiply" : "color",
                    opacity: activeFinish === "Graphite" ? 0.78 : 0.85,
                    pointerEvents: "none",
                    zIndex: 0,
                  }}
                />
              )}
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "inherit",
                  backgroundImage: \`conic-gradient(from \${resolvedAngle}deg at 50% 50%, transparent 0deg, rgba(255,255,255,0.68) 38deg, rgba(0,0,0,0.22) 95deg, transparent 150deg, rgba(255,255,255,0.58) 218deg, rgba(0,0,0,0.22) 275deg, transparent 360deg)\`,
                  mixBlendMode: "soft-light",
                  opacity: resolvedHighlight / 100,
                  pointerEvents: "none",
                  zIndex: 1,
                }}
              />
              <span
                aria-hidden="true"
                style={{
                  position: "absolute",
                  inset: 0,
                  borderRadius: "inherit",
                  backgroundImage:
                    "repeating-radial-gradient(circle at 50% 50%, rgba(0,0,0,0.34) 0px, rgba(0,0,0,0.34) 0.7px, rgba(255,255,255,0.32) 0.7px, rgba(255,255,255,0.32) 1.4px, transparent 1.4px, transparent 2.8px)",
                  mixBlendMode: "overlay",
                  opacity: resolvedGrain / 100,
                  pointerEvents: "none",
                  zIndex: 1,
                }}
              />
            </>
          )}
          {useCustomSlot && children ? (
            <span style={{ position: "relative", zIndex: 2 }}>{children}</span>
          ) : (
            <span className="button-label" style={labelStyle}>
              {resolvedLabelText}
            </span>
          )}
        </span>
      </button>
    </div>
  );
}

export default EcmdBrushedSteelButton;
`;

// 3. Thin backwards-compatible alias so existing BrushedMetalButton on canvas never triggers a Plasmic warning
const thinMetalAliasCode = `import React from "react";
import { EcmdBrushedSteelButton, type EcmdBrushedSteelButtonProps } from "./EcmdBrushedSteelButton";
import type { MetalButtonFinishPreset } from "./EcmdMetalButtonPopupControls";

export type AlloyFinishPreset = MetalButtonFinishPreset;
export type EcmdBrushedMetalButtonProps = EcmdBrushedSteelButtonProps;

export function EcmdBrushedMetalButton(props: EcmdBrushedSteelButtonProps) {
  return (
    <EcmdBrushedSteelButton
      grainStyle="linear"
      width="100%"
      clickBehavior="toggle"
      {...props}
    />
  );
}

export default EcmdBrushedMetalButton;
`;

fs.writeFileSync(steelBtnPath, unifiedSteelCode, "utf8");
fs.writeFileSync(metalBtnPath, thinMetalAliasCode, "utf8");

function findCallRange(source, needle) {
  const start = source.indexOf(needle);
  if (start === -1) return null;
  let depth = 0;
  let inStr = null;
  let escaped = false;
  for (let i = start; i < source.length; i += 1) {
    const ch = source.charAt(i);
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === "\\\\") {
      escaped = true;
      continue;
    }
    if (inStr) {
      if (ch === inStr) inStr = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "\`") {
      inStr = ch;
      continue;
    }
    if (ch === "(") depth += 1;
    if (ch === ")") {
      depth -= 1;
      if (depth === 0) {
        let end = i + 1;
        if (source.charAt(end) === ";") end += 1;
        return { start, end };
      }
    }
  }
  return null;
}

if (fs.existsSync(initPath)) {
  let initSrc = fs.readFileSync(initPath, "utf8");

  const popupPropsBlock = `    grainStyle: {
      type: "choice",
      options: ["radial", "linear"],
      defaultValue: "radial",
      displayName: "Grain Style",
    },
    labelSettings: {
      type: "custom",
      control: EcmdMetalButtonLabelPopupControl as any,
      displayName: "Label, Font & Text Shadows",
    },
    finishSettings: {
      type: "custom",
      control: EcmdMetalButtonFinishPopupControl as any,
      displayName: "Metal Finish, Sheen & Grain",
    },
    behaviorGlowSettings: {
      type: "custom",
      control: EcmdMetalButtonBehaviorGlowPopupControl as any,
      displayName: "Click Mode & Glow Lighting",
    },
    depthShadowSettings: {
      type: "custom",
      control: EcmdMetalButtonDepthShadowPopupControl as any,
      displayName: "Corner, 3D Depth & Shadow",
    },`;

  // Update unified Button: Brushed Steel registration
  const steelRange = findCallRange(initSrc, "registerEcmdComponent(EcmdBrushedSteelButton,");
  if (steelRange) {
    const existingSteelBlock = initSrc.slice(steelRange.start, steelRange.end);
    const nameMatch = existingSteelBlock.match(/name:\s*"([^"]+)"/);
    const displayMatch = existingSteelBlock.match(/displayName:\s*"([^"]+)"/);
    const importMatch = existingSteelBlock.match(/importPath:\s*"([^"]+)"/);

    const steelName = nameMatch?.[1] ?? "EcmdBrushedSteelButton";
    const steelDisplay = displayMatch?.[1] ?? "Button: Brushed Steel";
    const steelImport = importMatch?.[1] ?? "./src/components/EcmdBrushedSteelButton";

    const newSteelReg = `registerEcmdComponent(EcmdBrushedSteelButton, {
  name: "${steelName}",
  displayName: "${steelDisplay}",
  importPath: "${steelImport}",
  props: {
    label: {
      type: "string",
      defaultValue: "Exterior",
      displayName: "Button Label",
    },
    width: {
      type: "string",
      defaultValue: "220px",
      displayName: "Width (px, %, or stretch)",
    },
    height: {
      type: "string",
      defaultValue: "35px",
      displayName: "Height (px or %)",
    },
${popupPropsBlock}
    buttonMode: {
      type: "choice",
      options: ["auto", "toggle", "enable-on-click", "momentary"],
      defaultValue: "auto",
      displayName: "Quick Click Mode",
    },
    elementId: {
      type: "string",
      displayName: "Element ID",
    },
    useCustomSlot: {
      type: "boolean",
      defaultValue: false,
      displayName: "Use Custom Content Slot",
    },
    children: {
      type: "slot",
      displayName: "Custom Content Slot",
      hidden: (ps: any) => !ps?.useCustomSlot,
    },
  } as any,
});`;
    initSrc = initSrc.slice(0, steelRange.start) + newSteelReg + initSrc.slice(steelRange.end);
  }

  // Keep BrushedMetalButton silently registered (hidden from Insert menu) so existing canvas instance never warns
  const metalRange = findCallRange(initSrc, "registerEcmdComponent(EcmdBrushedMetalButton,");
  if (metalRange) {
    const legacyMetalReg = `registerEcmdComponent(EcmdBrushedMetalButton, {
  name: "BrushedMetalButton",
  displayName: "Brushed Metal Button (Legacy Alias)",
  importPath: "./src/components/EcmdBrushedMetalButton",
  hideFromInsertMenu: true,
  props: {
    label: {
      type: "string",
      defaultValue: "Exterior",
      displayName: "Button Label",
    },
    width: {
      type: "string",
      defaultValue: "100%",
      displayName: "Width (px, %, or stretch)",
    },
    height: {
      type: "string",
      defaultValue: "35px",
      displayName: "Height (px or %)",
    },
${popupPropsBlock.replace('defaultValue: "radial"', 'defaultValue: "linear"')}
  } as any,
});`;
    initSrc = initSrc.slice(0, metalRange.start) + legacyMetalReg + initSrc.slice(metalRange.end);
  }

  fs.writeFileSync(initPath, initSrc, "utf8");
}

console.log("Unified both buttons into Button: Brushed Steel with Radial/Linear grain switching and safe legacy alias!");
