import React, { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  BUTTON_FINISH_PRESETS,
  parsePopupConfig,
  type ButtonClickSelectionMode,
  type MetalButtonBehaviorGlowPopupConfig,
  type MetalButtonDepthShadowPopupConfig,
  type MetalButtonFinishPopupConfig,
  type MetalButtonFinishPreset,
  type MetalButtonLabelPopupConfig,
} from "./EcmdMetalButtonPopupControls";

export type AlloyFinishPreset = MetalButtonFinishPreset;

export interface EcmdBrushedMetalButtonProps {
  id?: string;
  elementId?: string;
  label?: string;
  clickBehavior?: ButtonClickSelectionMode;
  finish?: AlloyFinishPreset;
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
  onClick?: () => void;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const GRAIN_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.025 .75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Cpath fill='%23888' filter='url(%23g)' d='M0 0h180v180H0z'/%3E%3C/svg%3E\")";

const MOMENTARY_ID_PATTERN =
  /^(packageRepWhatsIncluded|whatsIncludedBtn|packageRepCartButton|addToCartBtn)$/i;
const MOMENTARY_LABEL_PATTERN =
  /^(what['’]?s\s+included\??|add\s+to\s+cart|book\s+now|checkout|continue|submit|save|close|cancel)$/i;

function clampNum(val: unknown, fallback: number, min: number, max: number): number {
  const n = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function resolveFlexibleCssSize(val: string | number | undefined, fallback: string): string {
  if (typeof val === "number") {
    return Number.isFinite(val) && val > 0 ? `${val}px` : fallback;
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return fallback;
    const lower = trimmed.toLowerCase();
    if (lower === "stretch" || lower === "fill") return "100%";
    if (/^\d+(\.\d+)?$/.test(trimmed)) return `${trimmed}px`;
    return trimmed;
  }
  return fallback;
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = (hex || "#54E9EA").trim().replace(/^#/, "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return `rgba(84, 233, 234, ${alpha})`;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function computeLabelColor(tintHex: string, highlightPct: number): string {
  const matches = (tintHex || "#a8adb2").match(/[a-fA-F\d]{2}/g);
  if (!matches || matches.length < 3) return "#101613";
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
  return (darkest + 0.05) / 0.05 >= 1.05 / (lightest + 0.05) ? "#101613" : "#ffffff";
}

export function EcmdBrushedMetalButton(props: EcmdBrushedMetalButtonProps) {
  const {
    id,
    elementId,
    label = "Exterior",
    width = "100%",
    height = "35px",
    useCustomSlot = false,
    onPressedChange,
    onClick,
    children,
    className = "",
    style,
  } = props;

  const lblCfg = useMemo(() => parsePopupConfig<MetalButtonLabelPopupConfig>(props.labelSettings), [props.labelSettings]);
  const finCfg = useMemo(() => parsePopupConfig<MetalButtonFinishPopupConfig>(props.finishSettings), [props.finishSettings]);
  const behCfg = useMemo(() => parsePopupConfig<MetalButtonBehaviorGlowPopupConfig>(props.behaviorGlowSettings), [props.behaviorGlowSettings]);
  const geoCfg = useMemo(() => parsePopupConfig<MetalButtonDepthShadowPopupConfig>(props.depthShadowSettings), [props.depthShadowSettings]);

  const uid = "ecmd-metal-btn-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const filterId = uid + "-txt-fx";
  const resolvedId = elementId || id || undefined;

  const finishRaw = finCfg.finish ?? props.finish ?? "Steel";
  const activeFinish: AlloyFinishPreset =
    finishRaw === "Aluminum" || finishRaw === "Graphite" ? finishRaw : "Steel";
  const preset = BUTTON_FINISH_PRESETS[activeFinish];
  const prevFinishRef = useRef<AlloyFinishPreset>(activeFinish);
  const finishChanged = prevFinishRef.current !== activeFinish;

  useEffect(() => {
    prevFinishRef.current = activeFinish;
  }, [activeFinish]);

  const resolvedMode: ButtonClickSelectionMode =
    behCfg.clickBehavior ?? props.clickBehavior ?? "toggle";
  const resolvedDefaultPressed = behCfg.defaultPressed ?? props.defaultPressed ?? false;
  const controlledPressed = behCfg.pressed !== undefined ? behCfg.pressed : props.pressed;

  const [internalPressed, setInternalPressed] = useState<boolean>(resolvedDefaultPressed);
  useEffect(() => {
    setInternalPressed(resolvedDefaultPressed);
  }, [resolvedDefaultPressed]);

  const isMomentary =
    resolvedMode === "momentary" ||
    (resolvedMode === "auto" &&
      Boolean(
        (resolvedId && MOMENTARY_ID_PATTERN.test(resolvedId.trim())) ||
          (label && MOMENTARY_LABEL_PATTERN.test(label.trim()))
      ));

  const isControlled = typeof controlledPressed === "boolean";
  const isPressed = isMomentary ? false : isControlled ? Boolean(controlledPressed) : internalPressed;

  const rawTint = String(finCfg.tint ?? props.tint ?? "").trim();
  const isLegacyDefaultTint = !rawTint || rawTint.toUpperCase() === "#A8ADB2";
  const resolvedTint =
    activeFinish === "Steel"
      ? rawTint || preset.tint
      : finishChanged || isLegacyDefaultTint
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

  const propOuterWidth = resolveFlexibleCssSize(width, "100%");
  const propOuterHeight = resolveFlexibleCssSize(height, "35px");
  const hasExplicitNonDefaultWidth = propOuterWidth !== "220px" && propOuterWidth !== "100%";
  const rootWidth = hasExplicitNonDefaultWidth
    ? propOuterWidth
    : style?.width !== undefined
      ? style.width
      : propOuterWidth;

  const resolvedRadius = clampNum(geoCfg.radius ?? props.radius, 4, 0, 180);
  const resolvedDepth = clampNum(geoCfg.depth ?? props.depth, 3, 0, 24);
  const resolvedGlowShadowColor = String(behCfg.glowShadowColor ?? props.glowShadowColor ?? "#54E9EA").trim() || "#54E9EA";
  const resolvedGlowIntensity = clampNum(behCfg.glowIntensity ?? props.glowIntensity, 0, 0, 100);
  const resolvedGlowSize = clampNum(behCfg.glowSize ?? props.glowSize, 260, 80, 3840);
  const resolvedGlowColor = String(behCfg.glowColor ?? props.glowColor ?? "#a3ad87").trim() || "#a3ad87";

  const resolvedFont = String(lblCfg.font ?? props.font ?? '"DM Sans", sans-serif').trim() || '"DM Sans", sans-serif';
  const resolvedFontSize = clampNum(lblCfg.fontSize ?? props.fontSize, 19, 8, 160);
  const resolvedFontWeight = String(lblCfg.fontWeight ?? props.fontWeight ?? "700").trim() || "700";
  const rawLineHeight = lblCfg.lineHeight ?? props.lineHeight ?? 1.1;
  const resolvedLineHeight = String(rawLineHeight).trim() || "1.1";

  const resolvedShadowX = clampNum(geoCfg.shadowX ?? props.shadowX, 0, -100, 100);
  const resolvedShadowY = clampNum(geoCfg.shadowY ?? props.shadowY, 14, -100, 150);
  const resolvedShadowBlur = clampNum(geoCfg.shadowBlur ?? props.shadowBlur, 22, 0, 160);
  const resolvedShadowSpread = clampNum(geoCfg.shadowSpread ?? props.shadowSpread, -8, -50, 100);
  const resolvedShadowColor = String(geoCfg.shadowColor ?? props.shadowColor ?? "#000000").trim() || "#000000";
  const resolvedLabel = typeof label === "string" && label.length > 0 ? label : "Exterior";

  const explicitColor = String(lblCfg.labelColor ?? props.labelColor ?? props.labelColorOverride ?? "").trim();
  const resolvedTextColor = explicitColor || computeLabelColor(resolvedTint, resolvedHighlight);

  const inOpacity = clampNum(lblCfg.textInnerShadowOpacity ?? props.textInnerShadowOpacity, 0, 0, 100) / 100;
  const outOpacity = clampNum(lblCfg.textOuterShadowOpacity ?? props.textOuterShadowOpacity, 18, 0, 100) / 100;
  const hasTextFilter = inOpacity > 0 || outOpacity > 0;
  const inDx = clampNum(lblCfg.textInnerShadowX ?? props.textInnerShadowX, 0, -50, 50);
  const inDy = clampNum(lblCfg.textInnerShadowY ?? props.textInnerShadowY, 1, -50, 50);
  const inBlur = Math.max(0.01, clampNum(lblCfg.textInnerShadowBlur ?? props.textInnerShadowBlur, 0.8, 0, 40));
  const inColor = String(lblCfg.textInnerShadowColor ?? props.textInnerShadowColor ?? "#000000").trim() || "#000000";

  const outDx = clampNum(lblCfg.textOuterShadowX ?? props.textOuterShadowX, 0, -50, 50);
  const outDy = clampNum(lblCfg.textOuterShadowY ?? props.textOuterShadowY, 1, -50, 50);
  const outBlur = Math.max(0.01, clampNum(lblCfg.textOuterShadowBlur ?? props.textOuterShadowBlur, 0.8, 0, 40));
  const outColor = String(lblCfg.textOuterShadowColor ?? props.textOuterShadowColor ?? "#ffffff").trim() || "#ffffff";

  const edgeTop = Number(((resolvedDepth * 2) / 3).toFixed(2));
  const pressedOffset = Math.min(resolvedDepth, 3);
  const hoverShadowY = Number((resolvedShadowY + 3.6).toFixed(2));
  const hoverShadowBlur = Number((resolvedShadowBlur + 3.6).toFixed(2));

  const cssBlock = useMemo(() => {
    const bevelTopAlpha = Math.min(1, Number(((resolvedBevel / 100) * 1.15).toFixed(3)));
    const bevelLeftAlpha = Math.min(1, Number(((resolvedBevel / 100) * 0.75).toFixed(3)));
    const bevelTopGlow = Number((bevelTopAlpha * 0.55).toFixed(3));
    const glowC1 = hexToRgba(resolvedGlowShadowColor, 0.8);
    const glowC2 = hexToRgba(resolvedGlowShadowColor, 0.6);
    const glowC3 = hexToRgba(resolvedGlowShadowColor, 0.34);
    const glowC4 = hexToRgba(resolvedGlowShadowColor, 0.16);

    return `
[data-ecmd-metal-btn="${uid}"] {
  --metal-tint: ${resolvedTint};
  --highlight-intensity: ${resolvedHighlight / 100};
  --sheen-angle: ${resolvedAngle}deg;
  --grain-opacity: ${resolvedGrain / 100};
  --bevel-highlight: ${resolvedBevel / 100};
  --button-height: ${propOuterHeight};
  --button-radius: ${resolvedRadius}px;
  --button-depth: ${resolvedDepth}px;
  --edge-top: ${edgeTop}px;
  --pressed-offset: ${pressedOffset}px;
  --glow-opacity: ${resolvedGlowIntensity / 100};
  --glow-color: ${resolvedGlowColor};
  --glow-size: ${resolvedGlowSize}px;
  --label-font: ${resolvedFont};
  --label-size: ${resolvedFontSize}px;
  --label-weight: ${resolvedFontWeight};
  --label-line-height: ${resolvedLineHeight};
  --shadow-x: ${resolvedShadowX}px;
  --shadow-y: ${resolvedShadowY}px;
  --shadow-blur: ${resolvedShadowBlur}px;
  --shadow-spread: ${resolvedShadowSpread}px;
  --shadow-color: ${resolvedShadowColor};
  --hover-shadow-y: ${hoverShadowY}px;
  --hover-shadow-blur: ${hoverShadowBlur}px;
  --label-color: ${resolvedTextColor};

  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  max-width: 100%;
  min-width: 0;
  height: var(--button-height);
  min-height: 28px;
  padding: 0;
  border: 0;
  box-sizing: border-box;
  border-radius: var(--button-radius);
  background: conic-gradient(
    from 30deg,
    #fafafa 0deg,
    #777777 32deg,
    #eeeeee 65deg,
    #454545 110deg,
    #b9b9b9 145deg,
    #ffffff 177deg,
    #6a6a6a 210deg,
    #e5e5e5 248deg,
    #4c4c4c 285deg,
    #d2d2d2 322deg,
    #fafafa 360deg
  );
  --edge-shadow: 0 var(--edge-top) 0 #626262, 0 var(--button-depth) 0 #333;
  --drop-shadow: var(--shadow-x) calc(var(--shadow-y) + var(--button-depth) - 3px) var(--shadow-blur) var(--shadow-spread) var(--shadow-color);
  box-shadow: var(--edge-shadow), var(--drop-shadow), inset 0 .25px .25px #fff;
  transition: transform 220ms ease-out, box-shadow 220ms ease-out;
  isolation: isolate;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

[data-ecmd-metal-btn="${uid}"]::before {
  content: "";
  position: absolute;
  inset: 1px 2px -1px;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0;
  box-shadow:
    0 0 3px 1px ${glowC1},
    0 3px 10px 2px ${glowC2},
    0 7px 24px 5px ${glowC3},
    0 12px 46px 9px ${glowC4};
  transition: opacity 280ms ease-out;
}

[data-ecmd-metal-btn="${uid}"][aria-pressed="true"]::before {
  opacity: 1;
}

[data-ecmd-metal-btn="${uid}"]:focus-visible {
  outline: 2px solid ${resolvedGlowShadowColor};
}

@media (hover: hover) and (pointer: fine) {
  [data-ecmd-metal-btn="${uid}"]:hover:not(:active) {
    transform: translateY(-2.4px);
    box-shadow: var(--edge-shadow), var(--shadow-x) calc(var(--hover-shadow-y) + var(--button-depth) - 3px) var(--hover-shadow-blur) var(--shadow-spread) var(--shadow-color), inset 0 .25px .25px #fff;
  }
}

[data-ecmd-metal-btn="${uid}"]:active {
  transform: translateY(var(--pressed-offset));
  box-shadow: 0 1px 0 #626262, 0 2px 0 #333, inset 0 .25px .25px #fff;
}

[data-ecmd-metal-btn="${uid}"] .ecmd-metal-btn-face {
  position: relative;
  isolation: isolate;
  overflow: hidden;
  width: calc(100% - 1px);
  height: calc(100% - 1px);
  display: grid;
  place-items: center;
  border-radius: max(0px, calc(var(--button-radius) - .25px));
  background-color: var(--metal-tint);
  background-image:
    linear-gradient(0deg, #0000000c, #ffffff26 46%, #0000000a),
    linear-gradient(90deg, #00000030, transparent 22%, #ffffff36 35%, #00000026 55%, #ffffff28 76%, #00000026);
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, ${bevelTopAlpha}),
    inset 1px 0 0 rgba(255, 255, 255, ${bevelLeftAlpha}),
    inset 0 2px 3px rgba(255, 255, 255, ${bevelTopGlow}),
    inset 0 -.25px 0 #0003;
}

[data-ecmd-metal-btn="${uid}"] .ecmd-metal-btn-face::before,
[data-ecmd-metal-btn="${uid}"] .ecmd-metal-btn-face::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  border-radius: inherit;
}

[data-ecmd-metal-btn="${uid}"] .ecmd-metal-btn-face::before {
  background: linear-gradient(var(--sheen-angle), transparent 5%, #ffffff14 17%, #ffffffd9 34%, #ffffff08 54%, #00000026 67%, #ffffff80 86%, transparent);
  opacity: var(--highlight-intensity);
}

[data-ecmd-metal-btn="${uid}"] .ecmd-metal-btn-face::after {
  background-image: ${GRAIN_DATA_URI};
  background-repeat: repeat;
  background-size: 180px 180px;
  mix-blend-mode: multiply;
  opacity: var(--grain-opacity);
}

[data-ecmd-metal-btn="${uid}"] .ecmd-metal-btn-label {
  position: relative;
  z-index: 1;
  font-family: var(--label-font);
  font-size: var(--label-size);
  font-weight: var(--label-weight);
  line-height: var(--label-line-height);
  letter-spacing: -.025em;
  color: var(--label-color);
  text-shadow: none;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
  padding: 2px 8px;
  ${hasTextFilter ? `filter: url(#${filterId});` : ""}
}

@media (prefers-reduced-motion: reduce) {
  [data-ecmd-metal-btn="${uid}"],
  [data-ecmd-metal-btn="${uid}"]::before {
    transition: none;
  }
  [data-ecmd-metal-btn="${uid}"]:hover:not(:active),
  [data-ecmd-metal-btn="${uid}"]:active {
    transform: none;
  }
}
`;
  }, [
    uid,
    filterId,
    hasTextFilter,
    resolvedTint,
    resolvedHighlight,
    resolvedAngle,
    resolvedGrain,
    resolvedBevel,
    propOuterHeight,
    resolvedRadius,
    resolvedDepth,
    edgeTop,
    pressedOffset,
    resolvedGlowShadowColor,
    resolvedGlowIntensity,
    resolvedGlowColor,
    resolvedGlowSize,
    resolvedFont,
    resolvedFontSize,
    resolvedFontWeight,
    resolvedLineHeight,
    resolvedShadowX,
    resolvedShadowY,
    resolvedShadowBlur,
    resolvedShadowSpread,
    resolvedShadowColor,
    hoverShadowY,
    hoverShadowBlur,
    resolvedTextColor,
  ]);

  const handlePress = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (isMomentary) {
      if (!isControlled && internalPressed) setInternalPressed(false);
      onClick?.();
      e.currentTarget.blur();
      return;
    }
    const next = resolvedMode === "enable-on-click" ? true : !isPressed;
    if (!isControlled) setInternalPressed(next);
    onPressedChange?.(next);
    onClick?.();
  };

  return (
    <div
      id={resolvedId}
      data-ecmd-btn-mode={isMomentary ? "momentary" : resolvedMode}
      data-ecmd-selected={isPressed ? "true" : "false"}
      className={`ecmd-brushed-metal-button-root ${className}`.trim()}
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxSizing: "border-box",
        maxWidth: "100%",
        minWidth: 0,
        ...style,
        width: rootWidth,
      }}
    >
      {hasTextFilter && (
        <svg
          width="0"
          height="0"
          aria-hidden="true"
          style={{ position: "absolute", width: 0, height: 0, pointerEvents: "none", overflow: "hidden" }}
        >
          <defs>
            <filter id={filterId} x="-50%" y="-50%" width="200%" height="200%" colorInterpolationFilters="sRGB">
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
            width: `min(${resolvedGlowSize}px, 100%)`,
            height: `${Math.round(resolvedGlowSize / 2.9)}px`,
            transform: "translate(-50%, -50%)",
            background: `radial-gradient(ellipse, ${resolvedGlowColor}, transparent 65%)`,
            opacity: resolvedGlowIntensity / 100,
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
      )}

      <button
        type="button"
        data-ecmd-metal-btn={uid}
        data-ecmd-finish={activeFinish}
        aria-pressed={isMomentary ? undefined : isPressed}
        aria-label={resolvedLabel}
        onClick={handlePress}
        className="ecmd-brushed-metal-button"
        style={{ position: "relative", zIndex: 1 }}
      >
        <style dangerouslySetInnerHTML={{ __html: cssBlock }} />
        <span className="ecmd-metal-btn-face">
          {useCustomSlot && children ? (
            children
          ) : (
            <span className="ecmd-metal-btn-label">{resolvedLabel}</span>
          )}
        </span>
      </button>
    </div>
  );
}

export default EcmdBrushedMetalButton;
