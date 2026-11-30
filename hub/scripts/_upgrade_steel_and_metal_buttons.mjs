import fs from "node:fs";
import path from "node:path";

const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";
const compDir = path.join(hubDir, "src", "components");
const steelBtnPath = path.join(compDir, "EcmdBrushedSteelButton.tsx");
const metalBtnPath = path.join(compDir, "EcmdBrushedMetalButton.tsx");
const initPath = path.join(hubDir, "src", "plasmic-init.ts");

if (!fs.existsSync(compDir)) {
  throw new Error(`Missing components folder: ${compDir}`);
}

const steelBtnCode = `import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import "../styles/ecmd-brushed-steel-button.css";

export type EcmdButtonMode = "auto" | "toggle" | "momentary";
export type SteelFinishPreset = "Steel" | "Aluminum" | "Graphite";

export interface EcmdBrushedSteelButtonProps {
  id?: string;
  elementId?: string;
  label?: string;
  buttonMode?: EcmdButtonMode;
  finish?: SteelFinishPreset;
  tint?: string;
  highlight?: number;
  angle?: number;
  grain?: number;
  bevel?: number;
  width?: string | number;
  height?: string | number;
  radius?: number;
  depth?: number;
  glowColor?: string;
  glowIntensity?: number;
  glowSize?: number;
  font?: string;
  fontSize?: number;
  fontWeight?: string | number;
  labelColor?: string;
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
  onPressedChange?: (pressed: boolean) => void;
  onAction?: () => void;
  className?: string;
  style?: CSSProperties;
}

const STEEL_FINISH_PRESETS: Record<
  SteelFinishPreset,
  { tint: string; highlight: number; angle: number; grain: number; bevel: number }
> = {
  Steel: { tint: "#a8adb2", highlight: 65, angle: 110, grain: 18, bevel: 60 },
  Aluminum: { tint: "#d2d5d2", highlight: 75, angle: 110, grain: 14, bevel: 75 },
  Graphite: { tint: "#414a50", highlight: 36, angle: 110, grain: 22, bevel: 35 },
};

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
    if (trimmed.toLowerCase() === "stretch") return "100%";
    return trimmed;
  }
  return fallback;
}

function computeContrastColor(tintHex: string, highlightPct: number): string {
  const matches = (tintHex || "#a8adb2").match(/[a-fA-F\\d]{2}/g);
  if (!matches || matches.length < 3) return "#39393c";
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
  return (darkest + 0.05) / 0.05 >= 1.05 / (lightest + 0.05) ? "#39393c" : "#f4f6f2";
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

export function EcmdBrushedSteelButton({
  id,
  elementId,
  label = "Exterior",
  buttonMode = "auto",
  finish = "Steel",
  tint,
  highlight,
  angle,
  grain,
  bevel,
  width = "220px",
  height = "35px",
  radius,
  depth = 0.5,
  glowColor = "#a3ad87",
  glowIntensity = 0,
  glowSize = 580,
  font,
  fontSize,
  fontWeight,
  labelColor,
  textInnerShadowX = 0,
  textInnerShadowY = 0.65,
  textInnerShadowBlur = 0.5,
  textInnerShadowColor = "#161618",
  textInnerShadowOpacity = 0,
  textOuterShadowX = 0,
  textOuterShadowY = 0.65,
  textOuterShadowBlur = 0.5,
  textOuterShadowColor = "#ffffff",
  textOuterShadowOpacity = 0,
  shadowX = 0,
  shadowY = 14,
  shadowBlur = 22,
  shadowSpread = -8,
  shadowColor = "#000000",
  pressed,
  defaultPressed = false,
  onPressedChange,
  onAction,
  className = "",
  style,
}: EcmdBrushedSteelButtonProps) {
  const uid = "ecmd-steel-fx-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const rootRef = useRef<HTMLDivElement | null>(null);
  const resolvedId = elementId || id || undefined;
  const effectiveMomentary =
    buttonMode === "momentary" ||
    (buttonMode === "auto" && isAutoMomentary(resolvedId, label, rootRef.current));

  const activeFinish: SteelFinishPreset =
    finish === "Aluminum" || finish === "Graphite" ? finish : "Steel";
  const preset = STEEL_FINISH_PRESETS[activeFinish];
  const prevFinishRef = useRef<SteelFinishPreset>(activeFinish);
  const finishChanged = prevFinishRef.current !== activeFinish;

  useEffect(() => {
    prevFinishRef.current = activeFinish;
  }, [activeFinish]);

  const [internalActive, setInternalActive] = useState(defaultPressed);
  const isControlled = typeof pressed === "boolean";
  const active = effectiveMomentary ? false : isControlled ? pressed : internalActive;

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
      buttonMode === "momentary" ||
      (buttonMode === "auto" && isAutoMomentary(resolvedId, label, rootRef.current));

    if (momentaryNow) {
      if (!isControlled && internalActive) {
        setInternalActive(false);
      }
      onAction?.();
      clearSelectionAndFocus(btnEl);
      if (typeof window !== "undefined") {
        window.requestAnimationFrame(() => clearSelectionAndFocus(btnEl));
      }
      return;
    }

    const next = !active;
    if (!isControlled) {
      setInternalActive(next);
    }
    onPressedChange?.(next);
    onAction?.();
  }

  const rawTint = typeof tint === "string" ? tint.trim() : "";
  const isDefaultSteelTint = !rawTint || rawTint.toUpperCase() === "#A8ADB2";
  const resolvedTint =
    activeFinish === "Steel"
      ? rawTint || preset.tint
      : finishChanged || isDefaultSteelTint
        ? preset.tint
        : rawTint;

  const resolvedHighlight =
    highlight !== undefined && !(finishChanged && highlight === 65)
      ? clampNum(highlight, preset.highlight, 0, 100)
      : preset.highlight;
  const resolvedAngle =
    angle !== undefined && !(finishChanged && angle === 110)
      ? clampNum(angle, preset.angle, 0, 360)
      : preset.angle;
  const resolvedGrain =
    grain !== undefined && !(finishChanged && grain === 18)
      ? clampNum(grain, preset.grain, 0, 100)
      : preset.grain;
  const resolvedBevel =
    bevel !== undefined && !(finishChanged && bevel === 60)
      ? clampNum(bevel, preset.bevel, 0, 100)
      : preset.bevel;

  const outerWidth = resolveCssSize(width, "220px");
  const outerHeight = resolveCssSize(height, "35px");
  const hasExplicitPropWidth = outerWidth !== "220px";
  const resolvedDepth = clampNum(depth, 0.5, 0, 24);
  const edgeTop = Number(((resolvedDepth * 0.5)).toFixed(2));

  const resolvedShadowX = clampNum(shadowX, 0, -100, 100);
  const resolvedShadowY = clampNum(shadowY, 14, -100, 150);
  const resolvedShadowBlur = clampNum(shadowBlur, 22, 0, 160);
  const resolvedShadowSpread = clampNum(shadowSpread, -8, -50, 100);
  const resolvedShadowColor = (shadowColor && shadowColor.trim()) || "#000000";

  const isDefaultButtonShadow =
    resolvedShadowX === 0 &&
    resolvedShadowY === 14 &&
    resolvedShadowBlur === 22 &&
    resolvedShadowSpread === -8 &&
    resolvedShadowColor.toLowerCase() === "#000000" &&
    resolvedDepth === 0.5;

  const computedButtonShadow = isDefaultButtonShadow
    ? "0 0.25px 0 #626262, 0 0.5px 0 #333333, 0 14px 22px -8px #000c, 0 4px 6px #0008, inset 0 0.25px 0.25px #fff"
    : \`0 \${edgeTop}px 0 #626262, 0 \${resolvedDepth}px 0 #333333, \${resolvedShadowX}px \${Number((resolvedShadowY + resolvedDepth - 0.5).toFixed(2))}px \${resolvedShadowBlur}px \${resolvedShadowSpread}px \${resolvedShadowColor}, inset 0 0.25px 0.25px #fff\`;

  const bevelScale = resolvedBevel / 60;
  const sideAlpha = Math.min(1, Number((0.4 * bevelScale).toFixed(3)));
  const topAlpha = Math.min(1, Number((0.6 * bevelScale).toFixed(3)));
  const botAlpha = Math.min(1, Number((0.5 * bevelScale).toFixed(3)));
  const computedFaceBevel =
    resolvedBevel === 60
      ? "inset 0.25px 0 0.25px #fff6, inset -0.25px 0 0.25px #fff6, inset 0 0.25px 0.25px #fff9, inset 0 -0.25px 0.25px #ffffff80"
      : \`inset 0.25px 0 0.25px rgba(255,255,255,\${sideAlpha}), inset -0.25px 0 0.25px rgba(255,255,255,\${sideAlpha}), inset 0 0.5px 0.5px rgba(255,255,255,\${topAlpha}), inset 0 -0.25px 0.25px rgba(255,255,255,\${botAlpha})\`;

  const hasCustomTint = resolvedTint.toUpperCase() !== "#A8ADB2";
  const hasCustomRadialOverlay =
    hasCustomTint || resolvedHighlight !== 65 || resolvedAngle !== 110 || resolvedGrain !== 18;

  const resolvedGlowIntensity = clampNum(glowIntensity, 0, 0, 100);
  const resolvedGlowSize = clampNum(glowSize, 580, 120, 3840);
  const resolvedGlowColor = (glowColor && glowColor.trim()) || "#a3ad87";

  const inOpacity = clampNum(textInnerShadowOpacity, 0, 0, 100) / 100;
  const outOpacity = clampNum(textOuterShadowOpacity, 0, 0, 100) / 100;
  const useCustomTextShadows = inOpacity > 0 || outOpacity > 0;
  const inDx = clampNum(textInnerShadowX, 0, -50, 50);
  const inDy = clampNum(textInnerShadowY, 0.65, -50, 50);
  const inBlur = Math.max(0.01, clampNum(textInnerShadowBlur, 0.5, 0, 40));
  const inColor = (textInnerShadowColor && textInnerShadowColor.trim()) || "#161618";

  const outDx = clampNum(textOuterShadowX, 0, -50, 50);
  const outDy = clampNum(textOuterShadowY, 0.65, -50, 50);
  const outBlur = Math.max(0.01, clampNum(textOuterShadowBlur, 0.5, 0, 40));
  const outColor = (textOuterShadowColor && textOuterShadowColor.trim()) || "#ffffff";

  const resolvedLabelColor = useMemo(() => {
    if (labelColor && labelColor.trim()) return labelColor.trim();
    if (hasCustomTint) return computeContrastColor(resolvedTint, resolvedHighlight);
    return undefined;
  }, [labelColor, hasCustomTint, resolvedTint, resolvedHighlight]);

  const labelStyle: CSSProperties = {
    position: "relative",
    zIndex: 2,
    ...(font && font.trim() ? { fontFamily: font.trim() } : {}),
    ...(typeof fontSize === "number" && Number.isFinite(fontSize) && fontSize > 0
      ? { fontSize: \`\${clampNum(fontSize, 19, 8, 160)}px\` }
      : {}),
    ...(fontWeight !== undefined && String(fontWeight).trim() !== ""
      ? { fontWeight: fontWeight as CSSProperties["fontWeight"] }
      : {}),
    ...(resolvedLabelColor ? { color: resolvedLabelColor } : {}),
    ...(useCustomTextShadows
      ? {
          textShadow: "none",
          WebkitTextStroke: "0px transparent",
          filter: \`url(#\${uid})\`,
        }
      : {}),
  };

  const rootVars: Record<string, string | number | undefined> = {
    "--button-outer-width": outerWidth,
    "--button-width": "100%",
    "--button-height": outerHeight,
    ...(typeof radius === "number" && Number.isFinite(radius) && radius >= 0
      ? { "--button-radius": \`\${clampNum(radius, 4, 0, 180)}px\` }
      : {}),
  };

  return (
    <div
      ref={rootRef}
      id={resolvedId}
      data-ecmd-btn-mode={effectiveMomentary ? "momentary" : "toggle"}
      data-ecmd-selected={active ? "true" : "false"}
      data-ecmd-finish={activeFinish}
      className={\`ecmd-steel-button-root button-mount \${className}\`.trim()}
      style={
        {
          position: "relative",
          ...rootVars,
          ...(hasExplicitPropWidth ? { width: outerWidth } : {}),
          ...style,
        } as CSSProperties
      }
    >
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
            width: \`\${resolvedGlowSize}px\`,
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
        style={{
          position: "relative",
          zIndex: 1,
          borderWidth: 0,
          boxShadow: computedButtonShadow,
        }}
        type="button"
        data-ecmd-selected={active ? "true" : "false"}
        aria-pressed={effectiveMomentary ? undefined : active}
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
          <span className="button-label" style={labelStyle}>
            {label}
          </span>
        </span>
      </button>
    </div>
  );
}

export default EcmdBrushedSteelButton;
`;

const metalBtnCode = `import React, { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type AlloyFinishPreset = "Steel" | "Aluminum" | "Graphite";

export interface EcmdBrushedMetalButtonProps {
  label?: string;
  finish?: AlloyFinishPreset;
  tint?: string;
  highlight?: number;
  angle?: number;
  grain?: number;
  bevel?: number;
  width?: number;
  height?: number;
  radius?: number;
  depth?: number;
  glowColor?: string;
  glowIntensity?: number;
  glowSize?: number;
  font?: string;
  fontSize?: number;
  fontWeight?: string | number;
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
  onPressedChange?: (pressed: boolean) => void;
  onClick?: () => void;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export const ALLOY_FINISH_PRESETS: Record<
  AlloyFinishPreset,
  { tint: string; highlight: number; angle: number; grain: number; bevel: number }
> = {
  Steel: { tint: "#a8adb2", highlight: 65, angle: 110, grain: 18, bevel: 60 },
  Aluminum: { tint: "#d2d5d2", highlight: 75, angle: 110, grain: 14, bevel: 75 },
  Graphite: { tint: "#414a50", highlight: 36, angle: 110, grain: 22, bevel: 35 },
};

const GRAIN_DATA_URI =
  "url(\\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.025 .75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Cpath fill='%23888' filter='url(%23g)' d='M0 0h180v180H0z'/%3E%3C/svg%3E\\")";

function clampNum(val: unknown, fallback: number, min: number, max: number): number {
  const n = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function computeLabelColor(tintHex: string, highlightPct: number): string {
  const matches = (tintHex || "#a8adb2").match(/[a-fA-F\\d]{2}/g);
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

export function EcmdBrushedMetalButton({
  label = "Exterior",
  finish = "Steel",
  tint,
  highlight,
  angle,
  grain,
  bevel,
  width = 220,
  height = 35,
  radius = 4,
  depth = 3,
  glowColor = "#a3ad87",
  glowIntensity = 6.3,
  glowSize = 580,
  font = '"DM Sans", sans-serif',
  fontSize = 19,
  fontWeight = "700",
  labelColor,
  labelColorOverride,
  textInnerShadowX = 0,
  textInnerShadowY = 1,
  textInnerShadowBlur = 0.8,
  textInnerShadowColor = "#000000",
  textInnerShadowOpacity = 0,
  textOuterShadowX = 0,
  textOuterShadowY = 1,
  textOuterShadowBlur = 0.8,
  textOuterShadowColor = "#ffffff",
  textOuterShadowOpacity = 18,
  shadowX = 0,
  shadowY = 14,
  shadowBlur = 22,
  shadowSpread = -8,
  shadowColor = "#000000",
  pressed,
  defaultPressed = false,
  useCustomSlot = false,
  onPressedChange,
  onClick,
  children,
  className = "",
  style,
}: EcmdBrushedMetalButtonProps) {
  const uid = "ecmd-metal-btn-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const filterId = uid + "-txt-fx";
  const activeFinish: AlloyFinishPreset =
    finish === "Aluminum" || finish === "Graphite" ? finish : "Steel";
  const preset = ALLOY_FINISH_PRESETS[activeFinish];
  const prevFinishRef = useRef<AlloyFinishPreset>(activeFinish);
  const finishChanged = prevFinishRef.current !== activeFinish;

  useEffect(() => {
    prevFinishRef.current = activeFinish;
  }, [activeFinish]);

  const [internalPressed, setInternalPressed] = useState<boolean>(defaultPressed);
  const isControlled = typeof pressed === "boolean";
  const isPressed = isControlled ? Boolean(pressed) : internalPressed;

  const rawTint = typeof tint === "string" ? tint.trim() : "";
  const isLegacyDefaultTint = !rawTint || rawTint.toUpperCase() === "#A8ADB2";
  const resolvedTint =
    activeFinish === "Steel"
      ? rawTint || preset.tint
      : finishChanged || isLegacyDefaultTint
        ? preset.tint
        : rawTint;

  const resolvedHighlight =
    highlight !== undefined && !(finishChanged && highlight === 65)
      ? clampNum(highlight, preset.highlight, 0, 100)
      : preset.highlight;

  const resolvedAngle =
    angle !== undefined && !(finishChanged && angle === 110)
      ? clampNum(angle, preset.angle, 0, 360)
      : preset.angle;

  const resolvedGrain =
    grain !== undefined && !(finishChanged && grain === 18)
      ? clampNum(grain, preset.grain, 0, 100)
      : preset.grain;

  const resolvedBevel =
    bevel !== undefined && !(finishChanged && bevel === 60)
      ? clampNum(bevel, preset.bevel, 0, 100)
      : preset.bevel;

  const resolvedWidth = clampNum(width, 220, 40, 3840);
  const resolvedHeight = clampNum(height, 35, 24, 2160);
  const resolvedRadius = clampNum(radius, 4, 0, 180);
  const resolvedDepth = clampNum(depth, 3, 0, 24);
  const resolvedGlowIntensity = clampNum(glowIntensity, 6.3, 0, 100);
  const resolvedGlowSize = clampNum(glowSize, 580, 120, 3840);
  const resolvedFontSize = clampNum(fontSize, 19, 8, 160);
  const resolvedFontWeight = String(fontWeight ?? "700").trim() || "700";
  const resolvedShadowX = clampNum(shadowX, 0, -100, 100);
  const resolvedShadowY = clampNum(shadowY, 14, -100, 150);
  const resolvedShadowBlur = clampNum(shadowBlur, 22, 0, 160);
  const resolvedShadowSpread = clampNum(shadowSpread, -8, -50, 100);
  const resolvedShadowColor = (shadowColor && shadowColor.trim()) || "#000000";
  const resolvedGlowColor = (glowColor && glowColor.trim()) || "#a3ad87";
  const resolvedLabel = typeof label === "string" && label.length > 0 ? label : "Exterior";

  const explicitColor = (labelColor && labelColor.trim()) || (labelColorOverride && labelColorOverride.trim());
  const resolvedTextColor = explicitColor || computeLabelColor(resolvedTint, resolvedHighlight);

  const inOpacity = clampNum(textInnerShadowOpacity, 0, 0, 100) / 100;
  const outOpacity = clampNum(textOuterShadowOpacity, 18, 0, 100) / 100;
  const hasTextFilter = inOpacity > 0 || outOpacity > 0;
  const inDx = clampNum(textInnerShadowX, 0, -50, 50);
  const inDy = clampNum(textInnerShadowY, 1, -50, 50);
  const inBlur = Math.max(0.01, clampNum(textInnerShadowBlur, 0.8, 0, 40));
  const inColor = (textInnerShadowColor && textInnerShadowColor.trim()) || "#000000";

  const outDx = clampNum(textOuterShadowX, 0, -50, 50);
  const outDy = clampNum(textOuterShadowY, 1, -50, 50);
  const outBlur = Math.max(0.01, clampNum(textOuterShadowBlur, 0.8, 0, 40));
  const outColor = (textOuterShadowColor && textOuterShadowColor.trim()) || "#ffffff";

  const edgeTop = Number(((resolvedDepth * 2) / 3).toFixed(2));
  const pressedOffset = Math.min(resolvedDepth, 3);
  const hoverShadowY = Number((resolvedShadowY + 3.6).toFixed(2));
  const hoverShadowBlur = Number((resolvedShadowBlur + 3.6).toFixed(2));

  const cssBlock = useMemo(() => {
    const bevelTopAlpha = Math.min(1, Number(((resolvedBevel / 100) * 1.15).toFixed(3)));
    const bevelLeftAlpha = Math.min(1, Number(((resolvedBevel / 100) * 0.75).toFixed(3)));
    const bevelTopGlow = Number((bevelTopAlpha * 0.55).toFixed(3));

    return \`
[data-ecmd-metal-btn="\${uid}"] {
  --metal-tint: \${resolvedTint};
  --highlight-intensity: \${resolvedHighlight / 100};
  --sheen-angle: \${resolvedAngle}deg;
  --grain-opacity: \${resolvedGrain / 100};
  --bevel-highlight: \${resolvedBevel / 100};
  --button-width: \${resolvedWidth}px;
  --button-height: \${resolvedHeight}px;
  --button-radius: \${resolvedRadius}px;
  --button-depth: \${resolvedDepth}px;
  --edge-top: \${edgeTop}px;
  --pressed-offset: \${pressedOffset}px;
  --glow-opacity: \${resolvedGlowIntensity / 100};
  --glow-color: \${resolvedGlowColor};
  --glow-size: \${resolvedGlowSize}px;
  --label-font: \${font};
  --label-size: \${resolvedFontSize}px;
  --label-weight: \${resolvedFontWeight};
  --shadow-x: \${resolvedShadowX}px;
  --shadow-y: \${resolvedShadowY}px;
  --shadow-blur: \${resolvedShadowBlur}px;
  --shadow-spread: \${resolvedShadowSpread}px;
  --shadow-color: \${resolvedShadowColor};
  --hover-shadow-y: \${hoverShadowY}px;
  --hover-shadow-blur: \${hoverShadowBlur}px;
  --label-color: \${resolvedTextColor};

  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: min(var(--button-width), 100%);
  height: var(--button-height);
  min-height: 28px;
  padding: 0;
  border: 0;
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

[data-ecmd-metal-btn="\${uid}"]::before {
  content: "";
  position: absolute;
  inset: 1px 2px -1px;
  z-index: -1;
  border-radius: inherit;
  pointer-events: none;
  opacity: 0;
  box-shadow:
    0 0 3px 1px #54e9eacc,
    0 3px 10px 2px #54e9ea99,
    0 7px 24px 5px #54e9ea55,
    0 12px 46px 9px #54e9ea26;
  transition: opacity 280ms ease-out;
}

[data-ecmd-metal-btn="\${uid}"][aria-pressed="true"]::before {
  opacity: 1;
}

@media (hover: hover) and (pointer: fine) {
  [data-ecmd-metal-btn="\${uid}"]:hover:not(:active) {
    transform: translateY(-2.4px);
    box-shadow: var(--edge-shadow), var(--shadow-x) calc(var(--hover-shadow-y) + var(--button-depth) - 3px) var(--hover-shadow-blur) var(--shadow-spread) var(--shadow-color), inset 0 .25px .25px #fff;
  }
}

[data-ecmd-metal-btn="\${uid}"]:active {
  transform: translateY(var(--pressed-offset));
  box-shadow: 0 1px 0 #626262, 0 2px 0 #333, inset 0 .25px .25px #fff;
}

[data-ecmd-metal-btn="\${uid}"] .ecmd-metal-btn-face {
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
    inset 0 1px 0 rgba(255, 255, 255, \${bevelTopAlpha}),
    inset 1px 0 0 rgba(255, 255, 255, \${bevelLeftAlpha}),
    inset 0 2px 3px rgba(255, 255, 255, \${bevelTopGlow}),
    inset 0 -.25px 0 #0003;
}

[data-ecmd-metal-btn="\${uid}"] .ecmd-metal-btn-face::before,
[data-ecmd-metal-btn="\${uid}"] .ecmd-metal-btn-face::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  border-radius: inherit;
}

[data-ecmd-metal-btn="\${uid}"] .ecmd-metal-btn-face::before {
  background: linear-gradient(var(--sheen-angle), transparent 5%, #ffffff14 17%, #ffffffd9 34%, #ffffff08 54%, #00000026 67%, #ffffff80 86%, transparent);
  opacity: var(--highlight-intensity);
}

[data-ecmd-metal-btn="\${uid}"] .ecmd-metal-btn-face::after {
  background-image: \${GRAIN_DATA_URI};
  background-repeat: repeat;
  background-size: 180px 180px;
  mix-blend-mode: multiply;
  opacity: var(--grain-opacity);
}

[data-ecmd-metal-btn="\${uid}"] .ecmd-metal-btn-label {
  position: relative;
  z-index: 1;
  font-family: var(--label-font);
  font-size: var(--label-size);
  font-weight: var(--label-weight);
  line-height: 1.1;
  letter-spacing: -.025em;
  color: var(--label-color);
  text-shadow: none;
  white-space: normal;
  overflow-wrap: anywhere;
  max-width: 100%;
  padding: 2px 7px;
  \${hasTextFilter ? \`filter: url(#\${filterId});\` : ""}
}

@media (prefers-reduced-motion: reduce) {
  [data-ecmd-metal-btn="\${uid}"],
  [data-ecmd-metal-btn="\${uid}"]::before {
    transition: none;
  }
  [data-ecmd-metal-btn="\${uid}"]:hover:not(:active),
  [data-ecmd-metal-btn="\${uid}"]:active {
    transform: none;
  }
}
\`;
  }, [
    uid,
    filterId,
    hasTextFilter,
    resolvedTint,
    resolvedHighlight,
    resolvedAngle,
    resolvedGrain,
    resolvedBevel,
    resolvedWidth,
    resolvedHeight,
    resolvedRadius,
    resolvedDepth,
    edgeTop,
    pressedOffset,
    resolvedGlowIntensity,
    resolvedGlowColor,
    resolvedGlowSize,
    font,
    resolvedFontSize,
    resolvedFontWeight,
    resolvedShadowX,
    resolvedShadowY,
    resolvedShadowBlur,
    resolvedShadowSpread,
    resolvedShadowColor,
    hoverShadowY,
    hoverShadowBlur,
    resolvedTextColor,
  ]);

  const handlePress = () => {
    const next = !isPressed;
    if (!isControlled) setInternalPressed(next);
    onPressedChange?.(next);
    onClick?.();
  };

  return (
    <div style={{ position: "relative", display: "inline-flex", maxWidth: "100%" }}>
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
            width: \`\${resolvedGlowSize}px\`,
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
        type="button"
        data-ecmd-metal-btn={uid}
        data-ecmd-finish={activeFinish}
        aria-pressed={isPressed}
        aria-label={resolvedLabel}
        onClick={handlePress}
        className={\`ecmd-brushed-metal-button \${className}\`.trim()}
        style={{ position: "relative", zIndex: 1, ...style }}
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
`;

fs.writeFileSync(steelBtnPath, steelBtnCode, "utf8");
fs.writeFileSync(metalBtnPath, metalBtnCode, "utf8");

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

const sharedTypographyAndMetalProps = `    font: {
      type: "choice",
      options: [
        '"DM Sans", sans-serif',
        '"Inter", sans-serif',
        "Arial, sans-serif",
        '"IBM Plex Mono", monospace',
        "Georgia, serif",
        "system-ui, sans-serif",
      ],
      defaultValue: '"DM Sans", sans-serif',
      displayName: "Label Font Family",
    },
    fontSize: {
      type: "number",
      displayName: "Label Text Size (px)",
    },
    fontWeight: {
      type: "choice",
      options: ["400", "500", "600", "700", "800", "900"],
      defaultValue: "700",
      displayName: "Label Text Weight",
    },
    labelColor: {
      type: "color",
      displayName: "Label Text Color",
    },
    textInnerShadowOpacity: {
      type: "number",
      defaultValue: 0,
      displayName: "Label Inner Shadow Opacity (%)",
    },
    textInnerShadowColor: {
      type: "color",
      defaultValue: "#000000",
      displayName: "Label Inner Shadow Color",
    },
    textInnerShadowX: {
      type: "number",
      defaultValue: 0,
      displayName: "Label Inner Shadow X (px)",
    },
    textInnerShadowY: {
      type: "number",
      defaultValue: 1,
      displayName: "Label Inner Shadow Y (px)",
    },
    textInnerShadowBlur: {
      type: "number",
      defaultValue: 0.8,
      displayName: "Label Inner Shadow Blur (px)",
    },
    textOuterShadowOpacity: {
      type: "number",
      defaultValue: 18,
      displayName: "Label Outer Shadow Opacity (%)",
    },
    textOuterShadowColor: {
      type: "color",
      defaultValue: "#ffffff",
      displayName: "Label Outer Shadow Color",
    },
    textOuterShadowX: {
      type: "number",
      defaultValue: 0,
      displayName: "Label Outer Shadow X (px)",
    },
    textOuterShadowY: {
      type: "number",
      defaultValue: 1,
      displayName: "Label Outer Shadow Y (px)",
    },
    textOuterShadowBlur: {
      type: "number",
      defaultValue: 0.8,
      displayName: "Label Outer Shadow Blur (px)",
    },
    finish: {
      type: "choice",
      options: ["Steel", "Aluminum", "Graphite"],
      defaultValue: "Steel",
      displayName: "Finish Preset",
    },
    tint: {
      type: "color",
      defaultValue: "#a8adb2",
      displayName: "Base Metal Tint",
    },
    highlight: {
      type: "number",
      defaultValue: 65,
      displayName: "Highlight Intensity (%)",
    },
    angle: {
      type: "number",
      defaultValue: 110,
      displayName: "Sheen Angle (deg)",
    },
    grain: {
      type: "number",
      defaultValue: 18,
      displayName: "Grain Opacity (%)",
    },
    bevel: {
      type: "number",
      defaultValue: 60,
      displayName: "Bevel Highlight (%)",
    },
    radius: {
      type: "number",
      displayName: "Corner Radius (px)",
    },
    depth: {
      type: "number",
      defaultValue: 3,
      displayName: "Edge & Shadow Depth (px)",
    },
    glowColor: {
      type: "color",
      defaultValue: "#a3ad87",
      displayName: "Stage Glow Color",
    },
    glowIntensity: {
      type: "number",
      defaultValue: 0,
      displayName: "Stage Glow Intensity (%)",
    },
    glowSize: {
      type: "number",
      defaultValue: 580,
      displayName: "Stage Glow Spread (px)",
    },
    shadowX: {
      type: "number",
      defaultValue: 0,
      displayName: "Button Shadow X (px)",
    },
    shadowY: {
      type: "number",
      defaultValue: 14,
      displayName: "Button Shadow Y (px)",
    },
    shadowBlur: {
      type: "number",
      defaultValue: 22,
      displayName: "Button Shadow Blur (px)",
    },
    shadowSpread: {
      type: "number",
      defaultValue: -8,
      displayName: "Button Shadow Spread (px)",
    },
    shadowColor: {
      type: "color",
      defaultValue: "#000000",
      displayName: "Button Shadow Color",
    },`;

if (fs.existsSync(initPath)) {
  let initSrc = fs.readFileSync(initPath, "utf8");

  // 1. Update EcmdBrushedMetalButton registration cleanly
  const metalRange = findCallRange(initSrc, "registerEcmdComponent(EcmdBrushedMetalButton,");
  if (metalRange) {
    const newMetalReg = `registerEcmdComponent(EcmdBrushedMetalButton, {
  name: "BrushedMetalButton",
  displayName: "Brushed Metal Button",
  importPath: "./src/components/EcmdBrushedMetalButton",
  props: {
    label: {
      type: "string",
      defaultValue: "Exterior",
      displayName: "Button Label",
    },
    width: {
      type: "number",
      defaultValue: 220,
      displayName: "Width (px)",
    },
    height: {
      type: "number",
      defaultValue: 35,
      displayName: "Height (px)",
    },
${sharedTypographyAndMetalProps.replace("defaultValue: 0,\n      displayName: \"Stage Glow Intensity (%)\"", "defaultValue: 6.3,\n      displayName: \"Stage Glow Intensity (%)\"")}
    pressed: {
      type: "boolean",
      displayName: "Pressed State",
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
    initSrc = initSrc.slice(0, metalRange.start) + newMetalReg + initSrc.slice(metalRange.end);
  }

  // 2. Update EcmdBrushedSteelButton registration while preserving its exact name/displayName/importPath and existing props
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
    buttonMode: {
      type: "choice",
      options: ["auto", "toggle", "momentary"],
      defaultValue: "auto",
      displayName: "Button Mode",
    },
    elementId: {
      type: "string",
      displayName: "Element ID",
    },
    width: {
      type: "string",
      defaultValue: "220px",
      displayName: "Width",
    },
    height: {
      type: "string",
      defaultValue: "35px",
      displayName: "Height",
    },
${sharedTypographyAndMetalProps
  .replace('defaultValue: 18,\n      displayName: "Label Outer Shadow Opacity (%)"', 'defaultValue: 0,\n      displayName: "Label Outer Shadow Opacity (%)"')
  .replace('defaultValue: 3,\n      displayName: "Edge & Shadow Depth (px)"', 'defaultValue: 0.5,\n      displayName: "Edge & Shadow Depth (px)"')}
    pressed: {
      type: "boolean",
      displayName: "Pressed",
    },
    defaultPressed: {
      type: "boolean",
      defaultValue: false,
      displayName: "Default Pressed",
    },
  } as any,
});`;
    initSrc = initSrc.slice(0, steelRange.start) + newSteelReg + initSrc.slice(steelRange.end);
  }

  fs.writeFileSync(initPath, initSrc, "utf8");
}

console.log("Upgraded both EcmdBrushedSteelButton (radial grain) and EcmdBrushedMetalButton with full props + inner/outer label text shadows!");
