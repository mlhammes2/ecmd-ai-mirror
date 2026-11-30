import fs from "node:fs";
import path from "node:path";

const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";
const metalBtnPath = path.join(hubDir, "src", "components", "EcmdBrushedMetalButton.tsx");
const initPath = path.join(hubDir, "src", "plasmic-init.ts");

if (!fs.existsSync(metalBtnPath)) {
  throw new Error(`Missing ${metalBtnPath}`);
}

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

function resolveFlexibleCssSize(val: string | number | undefined, fallback: string): string {
  if (typeof val === "number") {
    return Number.isFinite(val) && val > 0 ? \`\${val}px\` : fallback;
  }
  if (typeof val === "string") {
    const trimmed = val.trim();
    if (!trimmed) return fallback;
    const lower = trimmed.toLowerCase();
    if (lower === "stretch" || lower === "fill") return "100%";
    if (/^\\d+(\\.\\d+)?$/.test(trimmed)) return \`\${trimmed}px\`;
    return trimmed;
  }
  return fallback;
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
  width = "100%",
  height = "35px",
  radius = 4,
  depth = 3,
  glowColor = "#a3ad87",
  glowIntensity = 0,
  glowSize = 260,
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

  const propOuterWidth = resolveFlexibleCssSize(width, "100%");
  const propOuterHeight = resolveFlexibleCssSize(height, "35px");
  const hasExplicitNonDefaultWidth =
    propOuterWidth !== "220px" && propOuterWidth !== "100%";

  // If Plasmic sets Size -> Width (e.g. Stretch -> width: 100% or a px value in style), honor style.width unless user explicitly overrode the Width prop
  const rootWidth = hasExplicitNonDefaultWidth
    ? propOuterWidth
    : style?.width !== undefined
      ? style.width
      : propOuterWidth;

  const resolvedRadius = clampNum(radius, 4, 0, 180);
  const resolvedDepth = clampNum(depth, 3, 0, 24);
  const resolvedGlowIntensity = clampNum(glowIntensity, 0, 0, 100);
  const resolvedGlowSize = clampNum(glowSize, 260, 80, 3840);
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
  --button-height: \${propOuterHeight};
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
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
  padding: 2px 8px;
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
    propOuterHeight,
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
    <div
      className={\`ecmd-brushed-metal-button-root \${className}\`.trim()}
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
        type="button"
        data-ecmd-metal-btn={uid}
        data-ecmd-finish={activeFinish}
        aria-pressed={isPressed}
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
`;

fs.writeFileSync(metalBtnPath, metalBtnCode, "utf8");

if (fs.existsSync(initPath)) {
  let initSrc = fs.readFileSync(initPath, "utf8");
  initSrc = initSrc.replace(
    /name:\s*"BrushedMetalButton"[\s\S]*?width:\s*\{\s*type:\s*"number",\s*defaultValue:\s*220,\s*displayName:\s*"Width \(px\)",\s*\},\s*height:\s*\{\s*type:\s*"number",\s*defaultValue:\s*35,\s*displayName:\s*"Height \(px\)",\s*\},/,
    (match) =>
      match
        .replace(
          /width:\s*\{\s*type:\s*"number",\s*defaultValue:\s*220,\s*displayName:\s*"Width \(px\)",\s*\},/,
          'width: {\n      type: "string",\n      defaultValue: "100%",\n      displayName: "Width (px, %, or stretch)",\n    },'
        )
        .replace(
          /height:\s*\{\s*type:\s*"number",\s*defaultValue:\s*35,\s*displayName:\s*"Height \(px\)",\s*\},/,
          'height: {\n      type: "string",\n      defaultValue: "35px",\n      displayName: "Height (px or %)",\n    },'
        )
  );
  fs.writeFileSync(initPath, initSrc, "utf8");
}

console.log("Fixed BrushedMetalButton root stretch sizing and clipped stage glow overflow!");
