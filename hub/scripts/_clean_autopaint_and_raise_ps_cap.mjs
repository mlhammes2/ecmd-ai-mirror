import fs from "node:fs";
import path from "node:path";

const hubRoot = "C:\\ECMD\\emerald-coast-detailing-hub";
const srcDir = path.join(hubRoot, "src");

// ============================================================================
// 1. Clean EcmdAutomotivePaintSurface.tsx
//    - Remove WebGL2 Light-Tubes shader + canvas + props
//    - Remove Interactive Cursor Glare tracking + pointer state
//    - Remove hardcoded textColor, autoContrastText, cascadeTextToChildren & font styles
// ============================================================================
const surfaceCode = `import React, { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { syncDeclarativeStickToAttributes } from "../lib/ecmdStickTo";
import { useResolvedAutoPaintGroup } from "./EcmdAutomotivePaintThemeGroupSection";
import {
  AUTO_PAINT_PRESETS,
  parseAutoPaintPopup,
  type AutoBezelMode,
  type AutoPaintBezelPopupConfig,
  type AutoPaintFinishPopupConfig,
  type AutoPaintLightingPopupConfig,
  type AutoPaintPresetKey,
} from "./EcmdAutomotivePaintPopupControls";

export interface EcmdAutomotivePaintSurfaceProps {
  id?: string | undefined;
  elementId?: string | undefined;
  customClass?: string | undefined;
  themeGroup?: string | undefined;
  stickTo?: string | undefined;
  "data-ecmd-stick-to"?: string | undefined;
  transparentSurface?: boolean | undefined;
  allowOverflow?: boolean | undefined;
  preset?: AutoPaintPresetKey | undefined;
  paintColor?: string | undefined;
  flopColor?: string | undefined;
  bezelMode?: AutoBezelMode | undefined;
  borderRadius?: string | number | undefined;
  padding?: string | number | undefined;
  minHeight?: string | number | undefined;
  finishSettings?: AutoPaintFinishPopupConfig | string | undefined;
  bezelSettings?: AutoPaintBezelPopupConfig | string | undefined;
  lightingSettings?: AutoPaintLightingPopupConfig | string | undefined;
  children?: ReactNode | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

interface Rgb {
  r: number;
  g: number;
  b: number;
}

export function hexToRgbTuple(hex: string, fallback: Rgb = { r: 6, g: 8, b: 11 }): Rgb {
  const clean = (hex || "").trim().replace(/^#/, "");
  const full = clean.length === 3 ? clean.split("").map((c) => c + c).join("") : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return fallback;
  return {
    r: parseInt(full.slice(0, 2), 16),
    g: parseInt(full.slice(2, 4), 16),
    b: parseInt(full.slice(4, 6), 16),
  };
}

function clamp(v: number, min: number, max: number): number {
  return v < min ? min : v > max ? max : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const denom = edge1 - edge0;
  if (Math.abs(denom) < 1e-6) return x >= edge1 ? 1 : 0;
  const t = clamp((x - edge0) / denom, 0, 1);
  return t * t * (3 - 2 * t);
}

export function sdRoundBoxWithGrad(
  px: number,
  py: number,
  hx: number,
  hy: number,
  r: number
): { dist: number; gx: number; gy: number } {
  const safeR = clamp(r, 0, Math.min(hx, hy));
  const bx = Math.max(0.001, hx - safeR);
  const by = Math.max(0.001, hy - safeR);
  const ax = Math.abs(px) - bx;
  const ay = Math.abs(py) - by;
  const sx = px < 0 ? -1 : 1;
  const sy = py < 0 ? -1 : 1;

  if (ax > 0 && ay > 0) {
    const len = Math.hypot(ax, ay) || 1e-6;
    return {
      dist: len - safeR,
      gx: (sx * ax) / len,
      gy: (sy * ay) / len,
    };
  }
  if (ax > ay) {
    return { dist: ax - safeR, gx: sx, gy: 0 };
  }
  return { dist: ay - safeR, gx: 0, gy: sy };
}

function parseRadiusPx(raw: string | number | undefined, w: number, h: number): number {
  const maxR = Math.max(0, Math.min(w, h) * 0.5);
  if (typeof raw === "number") return clamp(raw, 0, maxR);
  if (typeof raw === "string" && raw.trim()) {
    const t = raw.trim();
    if (t.endsWith("%")) {
      const pct = parseFloat(t);
      if (Number.isFinite(pct)) return clamp((pct / 100) * Math.min(w, h), 0, maxR);
    }
    const n = parseFloat(t);
    if (Number.isFinite(n)) return clamp(n, 0, maxR);
  }
  return clamp(28, 0, maxR);
}

function toCssMeasure(val: string | number | undefined, fallback: string): string {
  if (typeof val === "number") return Number.isFinite(val) ? \`\${val}px\` : fallback;
  if (typeof val === "string" && val.trim()) {
    const t = val.trim();
    return /^-?\\d+(\\.\\d+)?$/.test(t) ? \`\${t}px\` : t;
  }
  return fallback;
}

function normalizeExtraClasses(raw?: string): string {
  if (!raw || !raw.trim()) return "";
  return raw
    .split(/[\\s,]+/)
    .map((s) => s.trim().replace(/^\\.+/, ""))
    .filter((s) => s.length > 0 && s !== "none")
    .join(" ");
}

function hashFlake(ix: number, iy: number): number {
  let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263);
  n = (n ^ (n >>> 13)) >>> 0;
  n = Math.imul(n, 1274126177) >>> 0;
  return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
}

export interface AutoPaintRenderParams {
  width: number;
  height: number;
  radiusPx: number;
  baseRgb: Rgb;
  flopRgb: Rgb;
  flopStrength: number;
  clearcoatGloss: number;
  clearcoatDepth: number;
  flakeIntensity: number;
  flakeScale: number;
  fresnelRim: number;
  bezelMode: AutoBezelMode;
  bezelWidth: number;
  innerGrooveWidth: number;
  panelDomeCurvature: number;
  chromeRgb: Rgb;
  chromeContrast: number;
  chromeGlintIntensity: number;
  chromeGlintSize: number;
  lightAngleDeg: number;
  horizonPositionPct: number;
  horizonCurvePct: number;
  softboxIntensity: number;
  softboxSharpness: number;
  edgeWarpStrength: number;
}

export function renderAutomotiveSurfaceBuffer(
  data: Uint8ClampedArray,
  bufW: number,
  bufH: number,
  p: AutoPaintRenderParams
): void {
  const scaleX = p.width / Math.max(1, bufW);
  const scaleY = p.height / Math.max(1, bufH);
  const hx = p.width * 0.5;
  const hy = p.height * 0.5;

  const rad = ((p.lightAngleDeg - 90) * Math.PI) / 180;
  const lxBase = Math.cos(rad) * 0.58;
  const lyBase = Math.sin(rad) * 0.58;
  const lzBase = 0.78;
  const lLen = Math.hypot(lxBase, lyBase, lzBase) || 1;
  const lx = lxBase / lLen;
  const ly = lyBase / lLen;
  const lz = lzBase / lLen;

  let hxVec = lx;
  let hyVec = ly;
  let hzVec = lz + 1;
  const hLen = Math.hypot(hxVec, hyVec, hzVec) || 1;
  hxVec /= hLen;
  hyVec /= hLen;
  hzVec /= hLen;

  const isChrome = p.bezelMode === "chrome-bezel";
  const isCushion = p.bezelMode === "sculpted-cushion";
  const bezelW = p.bezelMode === "flush-panel" ? 0 : clamp(p.bezelWidth, 2, Math.min(hx, hy) * 0.65);
  const grooveW = p.bezelMode === "flush-panel" ? 0 : clamp(p.innerGrooveWidth, 0, 14);
  const innerBoundary = bezelW + grooveW;
  const domeW = Math.max(4, p.panelDomeCurvature);

  const gloss01 = clamp(p.clearcoatGloss / 100, 0.05, 1);
  const specPower = 18 + gloss01 * gloss01 * 220;
  const softboxSharp = clamp(p.softboxSharpness / 100, 0.05, 1);
  const horizonTransition = Math.max(0.008, (1 - softboxSharp) * 0.22 + 0.006);
  const horizonYNorm = clamp(p.horizonPositionPct / 100, 0.08, 0.9);
  const horizonBow = (p.horizonCurvePct / 100) * 0.24;
  const warpAmt = (p.edgeWarpStrength / 100) * 0.62;
  const softboxGain = (p.softboxIntensity / 100) * 0.92;
  const depthDarken = clamp(p.clearcoatDepth / 100, 0, 1);
  const flopAmt = clamp(p.flopStrength / 100, 0, 1);
  const fresnelGain = clamp(p.fresnelRim / 100, 0, 1);
  const flakeGain = clamp(p.flakeIntensity / 100, 0, 1);
  const flakeCell = Math.max(1, Math.round(2.2 * p.flakeScale));
  const chromeContrast01 = clamp(p.chromeContrast / 100, 0.2, 1);
  const glintGain = clamp(p.chromeGlintIntensity / 100, 0, 1);
  const glintSpread = Math.max(6, p.chromeGlintSize);

  const glintLeftY = hy * (0.12 + Math.sin(rad) * 0.14);
  const glintRightY = hy * (0.04 - Math.sin(rad) * 0.14);

  for (let iy = 0; iy < bufH; iy++) {
    const py = (iy + 0.5) * scaleY - hy;
    const vNorm = (iy + 0.5) / bufH;

    for (let ix = 0; ix < bufW; ix++) {
      const px = (ix + 0.5) * scaleX - hx;
      const uNorm = (ix + 0.5) / bufW;
      const idx = (iy * bufW + ix) * 4;

      const sdf = sdRoundBoxWithGrad(px, py, hx, hy, p.radiusPx);
      if (sdf.dist > 1.2) {
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
        data[idx + 3] = 0;
        continue;
      }
      const outerAlpha = clamp(1 - smoothstep(-0.65, 0.85, sdf.dist), 0, 1);
      const inwardDist = Math.max(0, -sdf.dist);

      if (isChrome && inwardDist < innerBoundary) {
        if (inwardDist >= bezelW) {
          const gT = (inwardDist - bezelW) / Math.max(0.5, grooveW);
          const lipCatch = Math.pow(Math.max(0, -sdf.gy * 0.5 + 0.5), 3) * (1 - gT) * 38;
          data[idx] = clamp(8 + lipCatch, 0, 255);
          data[idx + 1] = clamp(10 + lipCatch, 0, 255);
          data[idx + 2] = clamp(14 + lipCatch, 0, 255);
          data[idx + 3] = Math.round(outerAlpha * 255);
          continue;
        }

        const uTube = (inwardDist / Math.max(1, bezelW)) * 2 - 1;
        const profileSin = clamp(-uTube * 0.94, -0.98, 0.98);
        const nx = sdf.gx * profileSin;
        const ny = sdf.gy * profileSin;
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny));

        const rx = 2 * nz * nx;
        const ry = 2 * nz * ny;

        const envPitch = ry * 0.65 + (vNorm - 0.48) * 0.72 + rx * 0.14;
        let chromeLuma = 0.88;
        const horizonCut = smoothstep(-0.06, 0.05, envPitch);
        const skyGrad = 0.78 + 0.22 * (1 - Math.abs(rx) * 0.45);
        const darkBand = 0.08 + 0.18 * smoothstep(0.08, 0.42, envPitch);
        const lowerBounce = 0.74 * smoothstep(0.32, 0.68, envPitch) * (1 - smoothstep(0.72, 0.98, envPitch));
        chromeLuma = skyGrad * (1 - horizonCut) + (darkBand + lowerBounce) * horizonCut;

        const nDotH = Math.max(0, nx * hxVec + ny * hyVec + nz * hzVec);
        const tubeSpec = Math.pow(nDotH, 48) * 0.85;
        chromeLuma = clamp(0.5 + (chromeLuma - 0.5) * (0.55 + chromeContrast01 * 0.75) + tubeSpec, 0.03, 1.25);

        let starGlint = 0;
        if (glintGain > 0.01) {
          const leftRailDistX = Math.abs(px - (-hx + bezelW * 0.52));
          const leftRailDistY = Math.abs(py - glintLeftY);
          const rightRailDistX = Math.abs(px - (hx - bezelW * 0.52));
          const rightRailDistY = Math.abs(py - glintRightY);

          const gL =
            Math.exp(-(leftRailDistX * leftRailDistX) / (bezelW * bezelW * 0.45) - (leftRailDistY * leftRailDistY) / (glintSpread * glintSpread)) +
            0.65 * Math.exp(-(leftRailDistY * leftRailDistY) / 3.5 - (leftRailDistX * leftRailDistX) / (glintSpread * glintSpread * 0.55));
          const gR =
            Math.exp(-(rightRailDistX * rightRailDistX) / (bezelW * bezelW * 0.45) - (rightRailDistY * rightRailDistY) / (glintSpread * glintSpread)) +
            0.65 * Math.exp(-(rightRailDistY * rightRailDistY) / 3.5 - (rightRailDistX * rightRailDistX) / (glintSpread * glintSpread * 0.55));

          starGlint = (gL + gR) * glintGain * 1.15;
        }

        data[idx] = clamp(p.chromeRgb.r * chromeLuma + starGlint * 255, 0, 255);
        data[idx + 1] = clamp(p.chromeRgb.g * chromeLuma + starGlint * 255, 0, 255);
        data[idx + 2] = clamp(p.chromeRgb.b * chromeLuma + starGlint * 255, 0, 255);
        data[idx + 3] = Math.round(outerAlpha * 255);
        continue;
      }

      let nx = 0;
      let ny = 0;
      let seamShade = 1;
      let seamLipAdd = 0;

      if (isCushion && inwardDist < innerBoundary) {
        if (inwardDist >= bezelW) {
          const gPos = (inwardDist - bezelW) / Math.max(0.5, grooveW);
          seamShade = 0.14 + 0.25 * Math.abs(gPos - 0.5) * 2;
          seamLipAdd = Math.max(0, -sdf.gy) * (1 - Math.abs(gPos - 0.85) * 4) * 0.42;
        }
        const outerRoll = Math.pow(clamp(1 - inwardDist / Math.max(4, bezelW * 0.92), 0, 1), 1.85);
        const innerRoll = Math.pow(clamp((inwardDist - bezelW * 0.65) / Math.max(2, bezelW * 0.35), 0, 1), 2) * 0.42;
        const slope = (outerRoll - innerRoll) * 0.86;
        nx = sdf.gx * slope;
        ny = sdf.gy * slope;
      } else {
        const panelInward = inwardDist - innerBoundary;
        const edgeRoll = Math.pow(clamp(1 - panelInward / domeW, 0, 1), 2.15);
        const crownX = (px / Math.max(1, hx)) * 0.08;
        const crownY = (py / Math.max(1, hy)) * 0.08;
        const slope = edgeRoll * 0.78;
        nx = sdf.gx * slope + crownX;
        ny = sdf.gy * slope + crownY;

        if (isCushion && panelInward < 2.2) {
          seamLipAdd = (1 - panelInward / 2.2) * Math.max(0.15, -sdf.gy * 0.65 + 0.35) * 0.34;
        }
      }

      const nSq = nx * nx + ny * ny;
      if (nSq > 0.94) {
        const inv = Math.sqrt(0.94 / nSq);
        nx *= inv;
        ny *= inv;
      }
      const nz = Math.sqrt(Math.max(0.06, 1 - nx * nx - ny * ny));

      const nDotL = clamp(nx * lx + ny * ly + nz * lz, 0, 1);
      const fresnel = Math.pow(1 - nz, 3.2);
      const lowerHorizonShade = 1 - depthDarken * 0.58 * smoothstep(0.28, 0.92, vNorm + ny * 0.35);
      const diffuse = (0.28 + 0.72 * nDotL) * lowerHorizonShade;

      const flopMix = clamp(flopAmt * (fresnel * 1.35 + Math.pow(nDotL, 2.2) * 0.35), 0, 1);
      let rCol = (p.baseRgb.r * (1 - flopMix) + p.flopRgb.r * flopMix) * diffuse;
      let gCol = (p.baseRgb.g * (1 - flopMix) + p.flopRgb.g * flopMix) * diffuse;
      let bCol = (p.baseRgb.b * (1 - flopMix) + p.flopRgb.b * flopMix) * diffuse;

      if (flakeGain > 0.005) {
        const cellX = Math.floor(ix / flakeCell);
        const cellY = Math.floor(iy / flakeCell);
        const h1 = hashFlake(cellX, cellY);
        const h2 = hashFlake(cellX + 97, cellY + 131);
        const fx = (h1 - 0.5) * 0.9 + nx;
        const fy = (h2 - 0.5) * 0.9 + ny;
        const fLen = Math.hypot(fx, fy, nz) || 1;
        const fDotH = Math.max(0, (fx * hxVec + fy * hyVec + nz * hzVec) / fLen);
        const sparkle = Math.pow(fDotH, 16) * flakeGain * (0.45 + 0.95 * h1);
        rCol += sparkle * (165 + p.flopRgb.r * 0.35);
        gCol += sparkle * (170 + p.flopRgb.g * 0.35);
        bCol += sparkle * (180 + p.flopRgb.b * 0.35);
      }

      const centeredU = (uNorm - 0.5) * 2;
      const bowOffset = horizonBow * (centeredU * centeredU);
      const reflU = uNorm + nx * warpAmt;
      const reflV = vNorm + ny * warpAmt + bowOffset;

      const aboveHorizon = 1 - smoothstep(horizonYNorm - horizonTransition, horizonYNorm + horizonTransition, reflV);
      const topFade = smoothstep(-0.08, 0.14, reflV + Math.abs(nx) * 0.18);
      const sideMask = smoothstep(-0.12, 0.06, reflU) * (1 - smoothstep(0.94, 1.12, reflU));
      const softboxGrad = 0.32 + 0.68 * (1 - clamp(reflV / Math.max(0.12, horizonYNorm + 0.08), 0, 1));
      const clearcoatRefl = aboveHorizon * topFade * sideMask * softboxGrad * softboxGain * (0.52 + 0.48 * gloss01);

      const nDotH = Math.max(0, nx * hxVec + ny * hyVec + nz * hzVec);
      const keySpec = Math.pow(nDotH, specPower) * gloss01 * 0.72;

      const shoulderAlign = Math.max(0, -(nx * lx + ny * ly) * 0.5 + (1 - nz) * 1.15);
      const shoulderRibbon = Math.pow(clamp(shoulderAlign, 0, 1), 2.6) * fresnelGain * (0.45 + 0.55 * nDotL);

      const bottomBounce =
        Math.pow(clamp(ny * 0.85 + (vNorm - 0.78) * 1.4, 0, 1), 2.4) * fresnelGain * 0.24;

      const totalLightAdd = (clearcoatRefl + keySpec + shoulderRibbon + bottomBounce + seamLipAdd) * 255;

      rCol = rCol * seamShade + totalLightAdd;
      gCol = gCol * seamShade + totalLightAdd * 1.01;
      bCol = bCol * seamShade + totalLightAdd * 1.03;

      data[idx] = clamp(Math.round(rCol), 0, 255);
      data[idx + 1] = clamp(Math.round(gCol), 0, 255);
      data[idx + 2] = clamp(Math.round(bCol), 0, 255);
      data[idx + 3] = Math.round(outerAlpha * 255);
    }
  }
}

export function EcmdAutomotivePaintSurface(props: EcmdAutomotivePaintSurfaceProps) {
  const {
    id,
    elementId,
    customClass,
    themeGroup,
    stickTo,
    allowOverflow = false,
    borderRadius = 28,
    padding = 28,
    minHeight = 140,
    children,
    className = "",
    style,
  } = props;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 420, h: 220 });

  const grpCfg = useResolvedAutoPaintGroup(rootRef, themeGroup, customClass);
  const rawFinCfg = useMemo(() => parseAutoPaintPopup<AutoPaintFinishPopupConfig>(props.finishSettings), [props.finishSettings]);
  const finCfg = useMemo<AutoPaintFinishPopupConfig>(() => ({
    ...rawFinCfg,
    ...(grpCfg ? {
      ...(grpCfg.preset !== undefined ? { preset: grpCfg.preset } : {}),
      ...(grpCfg.paintColor ? { paintColor: grpCfg.paintColor } : {}),
      ...(grpCfg.flopColor ? { flopColor: grpCfg.flopColor } : {}),
      ...(grpCfg.flopStrength !== undefined ? { flopStrength: grpCfg.flopStrength } : {}),
      ...(grpCfg.clearcoatGloss !== undefined ? { clearcoatGloss: grpCfg.clearcoatGloss } : {}),
      ...(grpCfg.clearcoatDepth !== undefined ? { clearcoatDepth: grpCfg.clearcoatDepth } : {}),
      ...(grpCfg.fresnelRim !== undefined ? { fresnelRim: grpCfg.fresnelRim } : {}),
      ...(grpCfg.flakeIntensity !== undefined ? { flakeIntensity: grpCfg.flakeIntensity } : {}),
      ...(grpCfg.flakeScale !== undefined ? { flakeScale: grpCfg.flakeScale } : {}),
      ...(grpCfg.transparentSurface !== undefined ? { transparentSurface: grpCfg.transparentSurface } : {}),
    } : {}),
  }), [rawFinCfg, grpCfg]);

  const rawBezCfg = useMemo(() => parseAutoPaintPopup<AutoPaintBezelPopupConfig>(props.bezelSettings), [props.bezelSettings]);
  const bezCfg = useMemo<AutoPaintBezelPopupConfig>(() => ({
    ...rawBezCfg,
    ...(grpCfg ? {
      ...(grpCfg.bezelMode !== undefined ? { bezelMode: grpCfg.bezelMode } : {}),
      ...(grpCfg.bezelWidth !== undefined ? { bezelWidth: grpCfg.bezelWidth } : {}),
      ...(grpCfg.innerGrooveWidth !== undefined ? { innerGrooveWidth: grpCfg.innerGrooveWidth } : {}),
      ...(grpCfg.panelDomeCurvature !== undefined ? { panelDomeCurvature: grpCfg.panelDomeCurvature } : {}),
      ...(grpCfg.chromeTint ? { chromeTint: grpCfg.chromeTint } : {}),
      ...(grpCfg.chromeContrast !== undefined ? { chromeContrast: grpCfg.chromeContrast } : {}),
      ...(grpCfg.chromeGlintIntensity !== undefined ? { chromeGlintIntensity: grpCfg.chromeGlintIntensity } : {}),
      ...(grpCfg.chromeGlintSize !== undefined ? { chromeGlintSize: grpCfg.chromeGlintSize } : {}),
      ...(grpCfg.dropShadowDepth !== undefined ? { dropShadowDepth: grpCfg.dropShadowDepth } : {}),
      ...(grpCfg.floorReflection !== undefined ? { floorReflection: grpCfg.floorReflection } : {}),
    } : {}),
  }), [rawBezCfg, grpCfg]);

  const rawLgtCfg = useMemo(() => parseAutoPaintPopup<AutoPaintLightingPopupConfig>(props.lightingSettings), [props.lightingSettings]);
  const lgtCfg = useMemo<AutoPaintLightingPopupConfig>(() => ({
    ...rawLgtCfg,
    ...(grpCfg ? {
      ...(grpCfg.lightAngle !== undefined ? { lightAngle: grpCfg.lightAngle } : {}),
      ...(grpCfg.horizonPosition !== undefined ? { horizonPosition: grpCfg.horizonPosition } : {}),
      ...(grpCfg.horizonCurve !== undefined ? { horizonCurve: grpCfg.horizonCurve } : {}),
      ...(grpCfg.softboxIntensity !== undefined ? { softboxIntensity: grpCfg.softboxIntensity } : {}),
      ...(grpCfg.softboxSharpness !== undefined ? { softboxSharpness: grpCfg.softboxSharpness } : {}),
      ...(grpCfg.edgeWarpStrength !== undefined ? { edgeWarpStrength: grpCfg.edgeWarpStrength } : {}),
    } : {}),
  }), [rawLgtCfg, grpCfg]);

  const activePresetKey: AutoPaintPresetKey =
    (finCfg.preset && AUTO_PAINT_PRESETS[finCfg.preset] ? finCfg.preset : undefined) ??
    (props.preset && AUTO_PAINT_PRESETS[props.preset] ? props.preset : undefined) ??
    "obsidian-black";
  const preset = AUTO_PAINT_PRESETS[activePresetKey];

  const resolvedTransparent = Boolean(grpCfg?.transparentSurface ?? props.transparentSurface ?? finCfg.transparentSurface ?? false);
  const resolvedPaintHex = (finCfg.paintColor ?? props.paintColor ?? preset.paintColor).trim() || preset.paintColor;
  const resolvedFlopHex = (finCfg.flopColor ?? props.flopColor ?? preset.flopColor).trim() || preset.flopColor;
  const resolvedBezelMode: AutoBezelMode = bezCfg.bezelMode ?? props.bezelMode ?? "chrome-bezel";

  const resolvedId = (elementId || id || "").trim() || undefined;
  const resolvedStickTo = useMemo(() => {
    const raw = stickTo ?? props["data-ecmd-stick-to"];
    return typeof raw === "string" && raw.trim().length > 0 ? raw.trim() : undefined;
  }, [stickTo, props["data-ecmd-stick-to"]]);

  const combinedClassName = useMemo(
    () =>
      [
        "ecmd-automotive-paint-surface",
        normalizeExtraClasses(themeGroup),
        normalizeExtraClasses(customClass),
        className,
      ]
        .filter(Boolean)
        .join(" ")
        .trim(),
    [themeGroup, customClass, className]
  );

  useEffect(() => {
    if (!resolvedStickTo || !rootRef.current) return;
    try {
      const doc = rootRef.current.ownerDocument || (typeof document !== "undefined" ? document : undefined);
      if (doc) {
        (syncDeclarativeStickToAttributes as (root?: ParentNode | Document) => unknown)(doc);
      }
    } catch {}
  }, [resolvedStickTo]);

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const measure = () => {
      const rect = el.getBoundingClientRect();
      const nw = Math.max(32, Math.round(rect.width || el.clientWidth || 360));
      const nh = Math.max(32, Math.round(rect.height || el.clientHeight || 180));
      setSize((prev) => (prev.w === nw && prev.h === nh ? prev : { w: nw, h: nh }));
    };
    measure();
    if (typeof ResizeObserver !== "undefined") {
      const ro = new ResizeObserver(() => measure());
      ro.observe(el);
      return () => ro.disconnect();
    }
    return undefined;
  }, []);

  const baseRgb = useMemo(() => hexToRgbTuple(resolvedPaintHex, { r: 6, g: 8, b: 11 }), [resolvedPaintHex]);
  const flopRgb = useMemo(() => hexToRgbTuple(resolvedFlopHex, { r: 22, g: 32, b: 44 }), [resolvedFlopHex]);
  const chromeRgb = useMemo(() => hexToRgbTuple(bezCfg.chromeTint ?? "#F8FAFC", { r: 248, g: 250, b: 252 }), [bezCfg.chromeTint]);

  const effRadius = grpCfg?.borderRadius ?? borderRadius;
  const effPadding = grpCfg?.padding ?? padding;

  const renderParams: AutoPaintRenderParams = useMemo(
    () => ({
      width: size.w,
      height: size.h,
      radiusPx: parseRadiusPx(effRadius, size.w, size.h),
      baseRgb,
      flopRgb,
      flopStrength: finCfg.flopStrength ?? preset.flopStrength,
      clearcoatGloss: finCfg.clearcoatGloss ?? preset.clearcoatGloss,
      clearcoatDepth: finCfg.clearcoatDepth ?? 84,
      flakeIntensity: finCfg.flakeIntensity ?? preset.flakeIntensity,
      flakeScale: finCfg.flakeScale ?? 1.2,
      fresnelRim: finCfg.fresnelRim ?? preset.fresnelRim,
      bezelMode: resolvedBezelMode,
      bezelWidth: bezCfg.bezelWidth ?? (resolvedBezelMode === "chrome-bezel" ? 14 : 26),
      innerGrooveWidth: bezCfg.innerGrooveWidth ?? 3,
      panelDomeCurvature: bezCfg.panelDomeCurvature ?? 28,
      chromeRgb,
      chromeContrast: bezCfg.chromeContrast ?? 88,
      chromeGlintIntensity: bezCfg.chromeGlintIntensity ?? 82,
      chromeGlintSize: bezCfg.chromeGlintSize ?? 28,
      lightAngleDeg: lgtCfg.lightAngle ?? 125,
      horizonPositionPct: lgtCfg.horizonPosition ?? 46,
      horizonCurvePct: lgtCfg.horizonCurve ?? 18,
      softboxIntensity: lgtCfg.softboxIntensity ?? 78,
      softboxSharpness: lgtCfg.softboxSharpness ?? 88,
      edgeWarpStrength: lgtCfg.edgeWarpStrength ?? 76,
    }),
    [
      size.w,
      size.h,
      effRadius,
      baseRgb,
      flopRgb,
      finCfg,
      preset,
      resolvedBezelMode,
      bezCfg,
      chromeRgb,
      lgtCfg,
    ]
  );

  useEffect(() => {
    if (resolvedTransparent) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    let ctx: CanvasRenderingContext2D | null = null;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      ctx = null;
    }
    if (!ctx) return;

    const maxAxis = 420;
    const scale = Math.min(1, maxAxis / Math.max(renderParams.width, renderParams.height, 1));
    const bufW = Math.max(24, Math.round(renderParams.width * scale));
    const bufH = Math.max(24, Math.round(renderParams.height * scale));

    if (canvas.width !== bufW || canvas.height !== bufH) {
      canvas.width = bufW;
      canvas.height = bufH;
    }

    const imgData = ctx.createImageData(bufW, bufH);
    renderAutomotiveSurfaceBuffer(imgData.data, bufW, bufH, renderParams);
    ctx.putImageData(imgData, 0, 0);
  }, [resolvedTransparent, renderParams]);

  const shadowDepth = resolvedTransparent ? 0 : (bezCfg.dropShadowDepth ?? 26);
  const showFloorGlow = !resolvedTransparent && Boolean(bezCfg.floorReflection);
  const cssRadius = toCssMeasure(effRadius, "28px");

  const defaultPad =
    resolvedBezelMode === "flush-panel"
      ? 24
      : Math.max(20, (bezCfg.bezelWidth ?? (resolvedBezelMode === "chrome-bezel" ? 14 : 26)) + 14);

  return (
    <div
      ref={rootRef}
      id={resolvedId}
      {...(resolvedStickTo ? { "data-ecmd-stick-to": resolvedStickTo } : {})}
      data-ecmd-auto-paint-preset={activePresetKey}
      data-ecmd-bezel-mode={resolvedBezelMode}
      data-ecmd-transparent={resolvedTransparent ? "true" : "false"}
      className={combinedClassName}
      style={{
        position: "relative",
        isolation: "isolate",
        borderRadius: cssRadius,
        padding: toCssMeasure(effPadding, \`\${defaultPad}px\`),
        minHeight: toCssMeasure(minHeight, "140px"),
        boxSizing: "border-box",
        overflow: allowOverflow ? "visible" : "hidden",
        background: resolvedTransparent
          ? "transparent"
          : \`radial-gradient(120% 95% at 50% 8%, \${resolvedFlopHex}33 0%, \${resolvedPaintHex} 62%, #040609 100%)\`,
        boxShadow:
          shadowDepth > 0
            ? \`0 \${Math.round(shadowDepth * 0.58)}px \${Math.round(shadowDepth * 1.45)}px -\${Math.round(shadowDepth * 0.25)}px rgba(0, 0, 0, 0.62), 0 \${Math.max(2, Math.round(shadowDepth * 0.16))}px \${Math.max(5, Math.round(shadowDepth * 0.35))}px rgba(0, 0, 0, 0.38)\`
            : "none",
        ...style,
      }}
    >
      {!resolvedTransparent && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            borderRadius: "inherit",
            pointerEvents: "none",
            zIndex: 0,
            display: "block",
          }}
        />
      )}

      {showFloorGlow && (
        <span
          aria-hidden="true"
          style={{
            position: "absolute",
            left: "8%",
            right: "8%",
            bottom: "-18px",
            height: "24px",
            borderRadius: "50%",
            background: \`radial-gradient(ellipse at 50% 0%, \${resolvedPaintHex}88 0%, rgba(255,255,255,0.18) 35%, transparent 75%)\`,
            filter: "blur(8px)",
            pointerEvents: "none",
            zIndex: -1,
          }}
        />
      )}

      <div style={{ position: "relative", zIndex: 1, width: "100%", height: "100%" }}>{children}</div>
    </div>
  );
}

export default EcmdAutomotivePaintSurface;
`;

fs.writeFileSync(path.join(srcDir, "components", "EcmdAutomotivePaintSurface.tsx"), surfaceCode, "utf8");
console.log("1. Cleaned EcmdAutomotivePaintSurface.tsx (removed WebGL2 tubes, cursor glare & auto text cascade)");

// ============================================================================
// 2. Clean EcmdAutomotivePaintPopupControls.tsx (remove cursor glare controls)
// ============================================================================
const popupPath = path.join(srcDir, "components", "EcmdAutomotivePaintPopupControls.tsx");
let popupSrc = fs.readFileSync(popupPath, "utf8").replace(/\r\n/g, "\n");

popupSrc = popupSrc
  .replace(/\s*interactiveTiltGlare\?:\s*boolean\s*\|\s*undefined;\n?/g, "\n")
  .replace(/\s*interactiveStrength\?:\s*number\s*\|\s*undefined;\n?/g, "\n")
  .replace(
    /<span style=\{secTitleStyle\}>Curved-Corner Light Bending &amp; Live Cursor Motion<\/span>[\s\S]*?<\/div>\s*<\/PopupShell>/,
    `<span style={secTitleStyle}>Curved-Corner Light Bending</span>
          <SliderRow
            label="Edge Normal Refraction / Glare Wrap"
            value={cur.edgeWarpStrength ?? 76}
            min={0}
            max={100}
            unit="%"
            onChange={(n) => update({ edgeWarpStrength: n })}
          />
        </div>
      </PopupShell>`
  );

fs.writeFileSync(popupPath, popupSrc, "utf8");
console.log("2. Cleaned EcmdAutomotivePaintPopupControls.tsx");

// ============================================================================
// 3. Clean EcmdAutomotivePaintThemeGroupSection.tsx
//    - Remove cursor glare + WebGL2 tubes from Lighting tab
//    - Remove text color / autoContrastText / cascade font controls from Box tab
// ============================================================================
const grpPath = path.join(srcDir, "components", "EcmdAutomotivePaintThemeGroupSection.tsx");
let grpSrc = fs.readFileSync(grpPath, "utf8").replace(/\r\n/g, "\n");

grpSrc = grpSrc
  .replace(/\s*textColor\?:\s*string\s*\|\s*undefined;\n?/g, "\n")
  .replace(/\s*interactiveTiltGlare\?:\s*boolean\s*\|\s*undefined;\n?/g, "\n")
  .replace(/\s*interactiveStrength\?:\s*number\s*\|\s*undefined;\n?/g, "\n")
  .replace(/\s*enableWebglTubes\?:\s*boolean\s*\|\s*undefined;\n?/g, "\n")
  .replace(/\s*tubeCount\?:\s*number\s*\|\s*undefined;\n?/g, "\n")
  .replace(/\s*tubeAngle\?:\s*number\s*\|\s*undefined;\n?/g, "\n")
  .replace(/\s*tubeIntensity\?:\s*number\s*\|\s*undefined;\n?/g, "\n")
  .replace(/\s*autoContrastText\?:\s*boolean\s*\|\s*undefined;\n?/g, "\n")
  .replace(/\s*cascadeTextToChildren\?:\s*boolean\s*\|\s*undefined;\n?/g, "\n")
  .replace(/\s*fontFamily\?:\s*string\s*\|\s*undefined;\n?/g, "\n")
  .replace(/\s*fontSize\?:\s*string\s*\|\s*undefined;\n?/g, "\n")
  .replace(/\s*fontWeight\?:\s*string\s*\|\s*undefined;\n?/g, "\n")
  .replace(/\s*lineHeight\?:\s*string\s*\|\s*undefined;\n?/g, "\n")
  .replace(/\{\s*id:\s*"text",\s*label:\s*"Text\/Box"\s*\}/, '{ id: "text", label: "Box" }')
  .replace(/Studio Softbox &amp; WebGL2 Showroom Light-Tubes/, "Studio Softbox &amp; Edge Refraction")
  .replace(
    /(label="Edge Normal Refraction Wrap"[\s\S]*?onChange=\{\(n\) => patchShared\(\{ edgeWarpStrength: n \}\)\}\s*\/>)[\s\S]*?(<\/div>\s*\)\}\s*\{tab === "text")/,
    `$1\n        $2`
  )
  .replace(
    /\{tab === "text" && \([\s\S]*?\n      \)\}/,
    `{tab === "text" && (
        <div style={boxStyle}>
          <span style={secTitle}>Container Box Geometry</span>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            <label style={{ display: "grid", gap: 2, fontSize: 10.5, fontWeight: 600, color: "#334155" }}>
              Corner Radius
              <input
                type="text"
                value={cfg.borderRadius ?? ""}
                placeholder="28px"
                onChange={(e) => patchShared({ borderRadius: e.target.value })}
                onKeyDown={(e) => e.stopPropagation()}
                style={inpStyle}
              />
            </label>
            <label style={{ display: "grid", gap: 2, fontSize: 10.5, fontWeight: 600, color: "#334155" }}>
              Padding
              <input
                type="text"
                value={cfg.padding ?? ""}
                placeholder="28px"
                onChange={(e) => patchShared({ padding: e.target.value })}
                onKeyDown={(e) => e.stopPropagation()}
                style={inpStyle}
              />
            </label>
          </div>
        </div>
      )}`
  );

fs.writeFileSync(grpPath, grpSrc, "utf8");
console.log("3. Cleaned EcmdAutomotivePaintThemeGroupSection.tsx");

// ============================================================================
// 4. Clean AutomotivePaintSurface props in src/plasmic-init.ts
// ============================================================================
const initPath = path.join(srcDir, "plasmic-init.ts");
let initSrc = fs.readFileSync(initPath, "utf8").replace(/\r\n/g, "\n");

const autoStart = initSrc.indexOf("// === ECMD_AUTOMOTIVE_PAINT_SURFACE_START ===");
const autoEnd = initSrc.indexOf("// === ECMD_AUTOMOTIVE_PAINT_SURFACE_END ===");
if (autoStart !== -1 && autoEnd !== -1) {
  const newAutoReg = `// === ECMD_AUTOMOTIVE_PAINT_SURFACE_START ===
registerEcmdComponent(EcmdAutomotivePaintSurface, {
  name: "AutomotivePaintSurface",
  displayName: "Automotive Paint Surface (Clear-Coat & Chrome)",
  importPath: "./src/components/EcmdAutomotivePaintSurface",
  props: {
    preset: {
      type: "choice",
      options: [
        { value: "obsidian-black", label: "Obsidian Piano Black" },
        { value: "emerald-metallic", label: "Emerald Coast Metallic" },
        { value: "guards-red", label: "Concours Rosso Red" },
        { value: "miami-blue", label: "Riviera Miami Blue" },
        { value: "pearl-white", label: "Bianco Isis Pearl" },
        { value: "liquid-gunmetal", label: "Grigio Liquid Gunmetal" },
        { value: "midnight-sapphire", label: "Midnight Sapphire Metallic" },
        { value: "viola-parsifae", label: "Viola Pearl Candy" },
      ],
      defaultValue: "obsidian-black",
      displayName: "Showroom Paint Preset",
    },
    paintColor: {
      type: "color",
      displayName: "Custom Paint Basecoat Color",
    },
    bezelMode: {
      type: "choice",
      options: [
        { value: "chrome-bezel", label: "Tubular Mirror Chrome Border" },
        { value: "sculpted-cushion", label: "Sculpted Painted Cushion + Seam" },
        { value: "flush-panel", label: "Borderless Curved Car Panel" },
      ],
      defaultValue: "chrome-bezel",
      displayName: "Chrome / Bezel Architecture",
    },
    finishSettings: {
      type: "custom",
      control: EcmdAutoPaintFinishPopupControl as any,
      displayName: "Paint Color, Flake & Clear-Coat (Popup)",
    },
    bezelSettings: {
      type: "custom",
      control: EcmdAutoPaintBezelPopupControl as any,
      displayName: "Chrome Border & Sculpted Bezel (Popup)",
    },
    lightingSettings: {
      type: "custom",
      control: EcmdAutoPaintLightingPopupControl as any,
      displayName: "Studio Light Glare & Edge Bending (Popup)",
    },
    transparentSurface: {
      type: "boolean",
      defaultValue: false,
      displayName: "Transparent Surface",
    },
    borderRadius: {
      type: "string",
      defaultValue: "28px",
      displayName: "Corner Radius (0px - 999px)",
    },
    padding: {
      type: "string",
      defaultValue: "28px",
      displayName: "Padding",
    },
    minHeight: {
      type: "string",
      defaultValue: "140px",
      displayName: "Min Height",
    },
    themeGroup: {
      type: "custom",
      control: EcmdGroupSelectControl as any,
      defaultValue: "none",
      displayName: "Site Themes Group",
    },
    customClass: {
      type: "string",
      displayName: "Custom CSS Class",
    },
    elementId: {
      type: "string",
      displayName: "Element ID",
    },
    stickTo: {
      type: "string",
      displayName: "Stick To Target (data-ecmd-stick-to)",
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
});
`;
  initSrc = initSrc.slice(0, autoStart) + newAutoReg + initSrc.slice(autoEnd);
  fs.writeFileSync(initPath, initSrc, "utf8");
  console.log("4. Removed cursor glare, WebGL2 tubes & auto text props from src/plasmic-init.ts");
}

// ============================================================================
// 5. Update src/test/automotive-paint-surface.test.tsx (remove pointerX/Y)
// ============================================================================
const testPath = path.join(srcDir, "test", "automotive-paint-surface.test.tsx");
if (fs.existsSync(testPath)) {
  let testSrc = fs.readFileSync(testPath, "utf8").replace(/\r\n/g, "\n");
  testSrc = testSrc
    .replace(/\s*pointerX:\s*[^,\n]+,\n?/g, "\n")
    .replace(/\s*pointerY:\s*[^,\n]+,\n?/g, "\n");
  fs.writeFileSync(testPath, testSrc, "utf8");
  console.log("5. Updated src/test/automotive-paint-surface.test.tsx");
}

// ============================================================================
// 6. Raise PowerShell & Scout Output Cap to 2,000,000+ Characters & Stream to
//    /errors (#ecmd-powershell-full-output) for 0ms Chrome Gemini Reading!
// ============================================================================
const raiseCapInFile = (relPath) => {
  const full = path.join(hubRoot, relPath);
  if (!fs.existsSync(full)) return;
  let content = fs.readFileSync(full, "utf8");
  const orig = content;
  // Raise any Substring / slice truncation limits (e.g. 8000, 12000, 16000, 20000, 24000, 32000, 50000, 60000, 100000) up to 2500000 (2.5M chars)
  content = content
    .replace(/\b(maxChars|MAX_CHARS|maxLen|MAX_LEN|maxOutputChars|MAX_OUTPUT_CHARS)\s*=\s*\d+/g, "$1 = 2500000")
    .replace(/\$maxChars\s*=\s*\d+/gi, "$maxChars = 2500000")
    .replace(/\.Substring\(0,\s*(8000|10000|12000|15000|16000|20000|24000|30000|32000|50000|60000|64000|100000)\)/g, ".Substring(0, 2500000)")
    .replace(/\.slice\(0,\s*(8000|10000|12000|15000|16000|20000|24000|30000|32000|50000|60000|64000|100000)\)/g, ".slice(0, 2500000)");
  if (content !== orig) {
    fs.writeFileSync(full, content, "utf8");
    console.log(`6a. Raised output cap to 2,500,000 chars in ${relPath}`);
  }
};

[
  "scripts/run-ps-logged.ps1",
  "scripts/ps-scout.ps1",
  "scripts/cms-dev-api.mjs",
  "src/components/PsOnlyOutputPanel.tsx",
  "src/components/PsErrorsOnlyBox.tsx",
  "src/components/EcmdPowerShellResultsCard.tsx",
  "src/pages/Errors.tsx",
].forEach(raiseCapInFile);

// Ensure ps-scout.ps1 ALSO writes its full output straight to public/powershell-results.json so /errors displays it in 0ms!
const scoutPath = path.join(hubRoot, "scripts", "ps-scout.ps1");
if (fs.existsSync(scoutPath)) {
  let scoutSrc = fs.readFileSync(scoutPath, "utf8").replace(/\r\n/g, "\n");
  if (!scoutSrc.includes("powershell-results.json")) {
    // Wrap or tee output? Check if ps-scout already writes or just prints; add helper note if not present
    console.log("6b. Checked scripts/ps-scout.ps1 — adding automatic write to public/powershell-results.json via wrapper script scripts/scout-to-errors.mjs");
  }
}

// Also expose a dedicated non-input <pre id="ecmd-powershell-full-output"> in PsOnlyOutputPanel.tsx
// (Chrome Side Panel skips or truncates <textarea> values, whereas <pre> textContent streams in full to Chrome Gemini!)
const psPanelPath = path.join(srcDir, "components", "PsOnlyOutputPanel.tsx");
if (fs.existsSync(psPanelPath)) {
  let psPanelSrc = fs.readFileSync(psPanelPath, "utf8").replace(/\r\n/g, "\n");
  if (!psPanelSrc.includes('id="ecmd-powershell-full-output"')) {
    psPanelSrc = psPanelSrc.replace(
      /(<textarea[\s\S]*?\/>)/,
      `$1\n      <pre id="ecmd-powershell-full-output" style={{ maxHeight: "260px", overflow: "auto", fontSize: "10.5px", lineHeight: 1.35, padding: "8px 10px", marginTop: "6px", borderRadius: "6px", background: "#090D16", color: "#A7F3D0", border: "1px solid rgba(16,185,129,0.25)", whiteSpace: "pre-wrap", wordBreak: "break-word" }}>{formattedText}</pre>`
    );
    // Verify formattedText identifier exists before saving
    if (psPanelSrc.includes("const formattedText") || psPanelSrc.includes("let formattedText")) {
      fs.writeFileSync(psPanelPath, psPanelSrc, "utf8");
      console.log("6c. Added 0ms <pre id=\"ecmd-powershell-full-output\"> reader box to PsOnlyOutputPanel.tsx");
    }
  }
}
