import { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from "react";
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
  /^(what['’]?s\s+included\??|add\s+to\s+cart|book\s+now|checkout|continue|submit|save|close|cancel)$/i;

function clampNum(val: unknown, fallback: number, min: number, max: number): number {
  const n = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function resolveCssSize(val: string | number | undefined, fallback: string): string {
  if (typeof val === "number") {
    return Number.isFinite(val) && val > 0 ? `${val}px` : fallback;
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return fallback;
    if (/^\d+(\.\d+)?$/.test(trimmed)) return `${trimmed}px`;
    if (trimmed.toLowerCase() === "stretch") return "100%";
    return trimmed;
  }
  return fallback;
}

function computeContrastColor(tintHex: string, highlightPct: number): string {
  const matches = (tintHex || "#a8adb2").match(/[a-fA-F\d]{2}/g);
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
    : `0 ${edgeTop}px 0 #626262, 0 ${resolvedDepth}px 0 #333333, ${resolvedShadowX}px ${Number((resolvedShadowY + resolvedDepth - 0.5).toFixed(2))}px ${resolvedShadowBlur}px ${resolvedShadowSpread}px ${resolvedShadowColor}, inset 0 0.25px 0.25px #fff`;

  const bevelScale = resolvedBevel / 60;
  const sideAlpha = Math.min(1, Number((0.4 * bevelScale).toFixed(3)));
  const topAlpha = Math.min(1, Number((0.6 * bevelScale).toFixed(3)));
  const botAlpha = Math.min(1, Number((0.5 * bevelScale).toFixed(3)));
  const computedFaceBevel =
    resolvedBevel === 60
      ? "inset 0.25px 0 0.25px #fff6, inset -0.25px 0 0.25px #fff6, inset 0 0.25px 0.25px #fff9, inset 0 -0.25px 0.25px #ffffff80"
      : `inset 0.25px 0 0.25px rgba(255,255,255,${sideAlpha}), inset -0.25px 0 0.25px rgba(255,255,255,${sideAlpha}), inset 0 0.5px 0.5px rgba(255,255,255,${topAlpha}), inset 0 -0.25px 0.25px rgba(255,255,255,${botAlpha})`;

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
      ? { fontSize: `${clampNum(fontSize, 19, 8, 160)}px` }
      : {}),
    ...(fontWeight !== undefined && String(fontWeight).trim() !== ""
      ? { fontWeight: fontWeight as CSSProperties["fontWeight"] }
      : {}),
    ...(resolvedLabelColor ? { color: resolvedLabelColor } : {}),
    ...(useCustomTextShadows
      ? {
          textShadow: "none",
          WebkitTextStroke: "0px transparent",
          filter: `url(#${uid})`,
        }
      : {}),
  };

  const rootVars: Record<string, string | number | undefined> = {
    "--button-outer-width": outerWidth,
    "--button-width": "100%",
    "--button-height": outerHeight,
    ...(typeof radius === "number" && Number.isFinite(radius) && radius >= 0
      ? { "--button-radius": `${clampNum(radius, 4, 0, 180)}px` }
      : {}),
  };

  return (
    <div
      ref={rootRef}
      id={resolvedId}
      data-ecmd-btn-mode={effectiveMomentary ? "momentary" : "toggle"}
      data-ecmd-selected={active ? "true" : "false"}
      data-ecmd-finish={activeFinish}
      className={`ecmd-steel-button-root button-mount ${className}`.trim()}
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
            width: `${resolvedGlowSize}px`,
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
                  backgroundImage: `conic-gradient(from ${resolvedAngle}deg at 50% 50%, transparent 0deg, rgba(255,255,255,0.68) 38deg, rgba(0,0,0,0.22) 95deg, transparent 150deg, rgba(255,255,255,0.58) 218deg, rgba(0,0,0,0.22) 275deg, transparent 360deg)`,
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
