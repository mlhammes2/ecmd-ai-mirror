import fs from "node:fs";
import path from "node:path";

const hubDir = "C:\\ECMD\\emerald-coast-detailing-hub";
const compDir = path.join(hubDir, "src", "components");
const btnCompPath = path.join(compDir, "EcmdBrushedMetalButton.tsx");
const initPath = path.join(hubDir, "src", "plasmic-init.ts");

if (!fs.existsSync(compDir)) {
  throw new Error(`Missing components folder: ${compDir}`);
}

const btnCompCode = `import React, { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";

export type AlloyFinishPreset = "Steel" | "Aluminum" | "Graphite";

export interface EcmdBrushedMetalButtonProps {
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
  label?: string;
  font?: string;
  fontSize?: number;
  labelColorOverride?: string;
  shadowX?: number;
  shadowY?: number;
  shadowBlur?: number;
  shadowSpread?: number;
  shadowColor?: string;
  pressed?: boolean;
  defaultPressed?: boolean;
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
  const rgb = matches.slice(0, 3).map((x) => parseInt(x, 16) / 255);
  const luminance = (channels: number[]) =>
    channels
      .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
      .reduce((sum, c, i) => sum + c * [0.2126, 0.7152, 0.0722][i], 0);
  const darkest = luminance(rgb.map((c) => c * 0.64));
  const lightest = luminance(rgb.map((c) => c + (1 - c) * (0.15 + (highlightPct / 100) * 0.72)));
  return (darkest + 0.05) / 0.05 >= 1.05 / (lightest + 0.05) ? "#101613" : "#ffffff";
}

export function EcmdBrushedMetalButton({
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
  label = "Exterior",
  font = '"DM Sans", sans-serif',
  fontSize = 19,
  labelColorOverride,
  shadowX = 0,
  shadowY = 14,
  shadowBlur = 22,
  shadowSpread = -8,
  shadowColor = "#000000",
  pressed,
  defaultPressed = false,
  onPressedChange,
  onClick,
  children,
  className = "",
  style,
}: EcmdBrushedMetalButtonProps) {
  const uid = "ecmd-metal-btn-" + useId().replace(/[^a-zA-Z0-9]/g, "");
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
  const resolvedFontSize = clampNum(fontSize, 19, 10, 160);
  const resolvedShadowX = clampNum(shadowX, 0, -100, 100);
  const resolvedShadowY = clampNum(shadowY, 14, -100, 150);
  const resolvedShadowBlur = clampNum(shadowBlur, 22, 0, 160);
  const resolvedShadowSpread = clampNum(shadowSpread, -8, -50, 100);
  const resolvedShadowColor = (shadowColor && shadowColor.trim()) || "#000000";
  const resolvedGlowColor = (glowColor && glowColor.trim()) || "#a3ad87";
  const resolvedLabel = (label ?? "Exterior").trim() || "Exterior";
  const resolvedTextColor =
    (labelColorOverride && labelColorOverride.trim()) || computeLabelColor(resolvedTint, resolvedHighlight);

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
  line-height: 1.1;
  letter-spacing: -.025em;
  font-weight: 700;
  color: var(--label-color);
  text-shadow: 0 1px 1px #ffffff30;
  white-space: nowrap;
  padding: 2px 7px;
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
    <button
      type="button"
      data-ecmd-metal-btn={uid}
      data-ecmd-finish={activeFinish}
      aria-pressed={isPressed}
      aria-label={resolvedLabel}
      onClick={handlePress}
      className={\`ecmd-brushed-metal-button \${className}\`.trim()}
      style={style}
    >
      <style dangerouslySetInnerHTML={{ __html: cssBlock }} />
      <span className="ecmd-metal-btn-face">
        {children ?? <span className="ecmd-metal-btn-label">{resolvedLabel}</span>}
      </span>
    </button>
  );
}

export default EcmdBrushedMetalButton;
`;

fs.writeFileSync(btnCompPath, btnCompCode, "utf8");

if (fs.existsSync(initPath)) {
  let initSrc = fs.readFileSync(initPath, "utf8");
  if (!initSrc.includes("EcmdBrushedMetalButton")) {
    const importSnippet =
      'import { EcmdBrushedMetalButton } from "./components/EcmdBrushedMetalButton";\n';
    initSrc = importSnippet + initSrc;

    const regSnippet = `
registerEcmdComponent(EcmdBrushedMetalButton, {
  name: "BrushedMetalButton",
  displayName: "Brushed Metal Button",
  importPath: "./src/components/EcmdBrushedMetalButton",
  props: {
    finish: {
      type: "choice",
      options: ["Steel", "Aluminum", "Graphite"],
      defaultValue: "Steel",
      displayName: "Finish Preset",
    },
    tint: {
      type: "string",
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
    radius: {
      type: "number",
      defaultValue: 4,
      displayName: "Corner Radius (px)",
    },
    depth: {
      type: "number",
      defaultValue: 3,
      displayName: "Edge & Shadow Depth (px)",
    },
    glowColor: {
      type: "string",
      defaultValue: "#a3ad87",
      displayName: "Glow Color",
    },
    glowIntensity: {
      type: "number",
      defaultValue: 6.3,
      displayName: "Glow Intensity (%)",
    },
    glowSize: {
      type: "number",
      defaultValue: 580,
      displayName: "Glow Spread (px)",
    },
    label: {
      type: "string",
      defaultValue: "Exterior",
      displayName: "Button Label",
    },
    font: {
      type: "choice",
      options: [
        '"DM Sans", sans-serif',
        "Arial, sans-serif",
        '"IBM Plex Mono", monospace',
        "Georgia, serif",
        "system-ui, sans-serif",
      ],
      defaultValue: '"DM Sans", sans-serif',
      displayName: "Font Family",
    },
    fontSize: {
      type: "number",
      defaultValue: 19,
      displayName: "Font Size (px)",
    },
    labelColorOverride: {
      type: "string",
      displayName: "Label Color Override",
    },
    shadowX: {
      type: "number",
      defaultValue: 0,
      displayName: "Shadow X Offset (px)",
    },
    shadowY: {
      type: "number",
      defaultValue: 14,
      displayName: "Shadow Y Offset (px)",
    },
    shadowBlur: {
      type: "number",
      defaultValue: 22,
      displayName: "Shadow Blur (px)",
    },
    shadowSpread: {
      type: "number",
      defaultValue: -8,
      displayName: "Shadow Spread (px)",
    },
    shadowColor: {
      type: "string",
      defaultValue: "#000000",
      displayName: "Shadow Color",
    },
    pressed: {
      type: "boolean",
      displayName: "Pressed State",
    },
    children: {
      type: "slot",
      displayName: "Custom Content Slot",
    },
  },
});
`;
    if (initSrc.includes("export function registerAllComponents")) {
      initSrc = initSrc.replace(
        /export function registerAllComponents\s*\([^)]*\)\s*\{/,
        (m) => `${m}\n${regSnippet}`
      );
    } else {
      initSrc = `${initSrc}\n${regSnippet}`;
    }
    fs.writeFileSync(initPath, initSrc, "utf8");
  }
}

console.log("Created EcmdBrushedMetalButton.tsx and registered BrushedMetalButton with all coded attributes!");
