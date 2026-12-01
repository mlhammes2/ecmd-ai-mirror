import React, { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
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
  textColor?: string | undefined;
  autoContrastText?: boolean | undefined;
  cascadeTextToChildren?: boolean | undefined;
  fontFamily?: string | undefined;
  font?: string | undefined;
  fontSize?: string | number | undefined;
  fontWeight?: string | number | undefined;
  lineHeight?: string | number | undefined;
  interactiveTiltGlare?: boolean | undefined;
  enableWebglTubes?: boolean | undefined;
  tubeCount?: number | undefined;
  tubeAngle?: number | undefined;
  tubeIntensity?: number | undefined;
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

/**
 * Exact Signed Distance Field (SDF) & analytical 2D gradient for a rounded box
 * centered at (0,0) with half-extents (hx, hy) and corner radius r.
 * Negative inside, 0 on boundary, positive outside.
 */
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
  if (typeof val === "number") return Number.isFinite(val) ? `${val}px` : fallback;
  if (typeof val === "string" && val.trim()) {
    const t = val.trim();
    return /^-?\d+(\.\d+)?$/.test(t) ? `${t}px` : t;
  }
  return fallback;
}

function normalizeExtraClasses(raw?: string): string {
  if (!raw || !raw.trim()) return "";
  return raw
    .split(/[\s,]+/)
    .map((s) => s.trim().replace(/^\.+/, ""))
    .filter((s) => s.length > 0 && s !== "none")
    .join(" ");
}

/** Deterministic high-frequency hash for sub-clearcoat metallic aluminum/pearl flakes */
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
  pointerX: number; // -1 to 1
  pointerY: number; // -1 to 1
}

/**
 * Pure pixel-shader style clear-coat & chrome renderer onto ImageData.
 * Computes real 3D surface normals around rounded corners so reflections
 * curve, stretch, and slide around edges like physical automotive clear-coat.
 */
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
  const lxBase = Math.cos(rad) * 0.58 + p.pointerX * 0.38;
  const lyBase = Math.sin(rad) * 0.58 + p.pointerY * 0.34;
  const lzBase = 0.78;
  const lLen = Math.hypot(lxBase, lyBase, lzBase) || 1;
  const lx = lxBase / lLen;
  const ly = lyBase / lLen;
  const lz = lzBase / lLen;

  // Halfway vector H between Light L and Viewer V=(0,0,1)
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
  const horizonYNorm = clamp(p.horizonPositionPct / 100, 0.08, 0.9) + p.pointerY * 0.08;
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

  // Two opposing rail star-glint centers that shift smoothly with light/pointer!
  const glintLeftY = hy * (0.12 - p.pointerY * 0.28 + Math.sin(rad) * 0.14);
  const glintRightY = hy * (0.04 + p.pointerY * 0.28 - Math.sin(rad) * 0.14);

  for (let iy = 0; iy < bufH; iy++) {
    const py = (iy + 0.5) * scaleY - hy;
    const vNorm = (iy + 0.5) / bufH; // 0 top -> 1 bottom

    for (let ix = 0; ix < bufW; ix++) {
      const px = (ix + 0.5) * scaleX - hx;
      const uNorm = (ix + 0.5) / bufW; // 0 left -> 1 right
      const idx = (iy * bufW + ix) * 4;

      const sdf = sdRoundBoxWithGrad(px, py, hx, hy, p.radiusPx);
      // Anti-aliased outer silhouette
      if (sdf.dist > 1.2) {
        data[idx] = 0;
        data[idx + 1] = 0;
        data[idx + 2] = 0;
        data[idx + 3] = 0;
        continue;
      }
      const outerAlpha = clamp(1 - smoothstep(-0.65, 0.85, sdf.dist), 0, 1);
      const inwardDist = Math.max(0, -sdf.dist); // 0 at outer edge, grows inward

      // ----------------------------------------------------------------------
      // MODE A: TUBULAR MIRROR CHROME BEZEL RING (Reference Image 2)
      // ----------------------------------------------------------------------
      if (isChrome && inwardDist < innerBoundary) {
        if (inwardDist >= bezelW) {
          // Dark recessed rubber/machined inner gasket channel between chrome & paint
          const gT = (inwardDist - bezelW) / Math.max(0.5, grooveW);
          const lipCatch = Math.pow(Math.max(0, -sdf.gy * 0.5 + 0.5), 3) * (1 - gT) * 38;
          data[idx] = clamp(8 + lipCatch, 0, 255);
          data[idx + 1] = clamp(10 + lipCatch, 0, 255);
          data[idx + 2] = clamp(14 + lipCatch, 0, 255);
          data[idx + 3] = Math.round(outerAlpha * 255);
          continue;
        }

        // Cylindrical cross-section across chrome tube: uTube in [-1, +1]
        const uTube = (inwardDist / Math.max(1, bezelW)) * 2 - 1;
        const profileSin = clamp(-uTube * 0.94, -0.98, 0.98);
        const nx = sdf.gx * profileSin;
        const ny = sdf.gy * profileSin;
        const nz = Math.sqrt(Math.max(0.04, 1 - nx * nx - ny * ny));

        // Reflect view ray V=(0,0,1) across N: R = (2*nz*nx, 2*nz*ny, 2*nz^2 - 1)
        const rx = 2 * nz * nx - p.pointerX * 0.25;
        const ry = 2 * nz * ny - p.pointerY * 0.25;

        // Studio chrome environment map: sky dome + sharp dark studio horizon + floor bounce
        const envPitch = ry * 0.65 + (vNorm - 0.48) * 0.72 + rx * 0.14;
        let chromeLuma = 0.88;
        const horizonCut = smoothstep(-0.06, 0.05, envPitch); // 0 = sky above, 1 = below horizon
        const skyGrad = 0.78 + 0.22 * (1 - Math.abs(rx) * 0.45);
        const darkBand = 0.08 + 0.18 * smoothstep(0.08, 0.42, envPitch);
        const lowerBounce = 0.74 * smoothstep(0.32, 0.68, envPitch) * (1 - smoothstep(0.72, 0.98, envPitch));
        chromeLuma = skyGrad * (1 - horizonCut) + (darkBand + lowerBounce) * horizonCut;

        // Specular tube crest highlight
        const nDotH = Math.max(0, nx * hxVec + ny * hyVec + nz * hzVec);
        const tubeSpec = Math.pow(nDotH, 48) * 0.85;
        chromeLuma = clamp(0.5 + (chromeLuma - 0.5) * (0.55 + chromeContrast01 * 0.75) + tubeSpec, 0.03, 1.25);

        // Twin Anamorphic Rail Star-Glints on left & right vertical chrome rails!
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

        const cr = clamp(p.chromeRgb.r * chromeLuma + starGlint * 255, 0, 255);
        const cg = clamp(p.chromeRgb.g * chromeLuma + starGlint * 255, 0, 255);
        const cb = clamp(p.chromeRgb.b * chromeLuma + starGlint * 255, 0, 255);

        data[idx] = cr;
        data[idx + 1] = cg;
        data[idx + 2] = cb;
        data[idx + 3] = Math.round(outerAlpha * 255);
        continue;
      }

      // ----------------------------------------------------------------------
      // MODE B & C: SCULPTED CUSHION BOLSTER OR INNER CAR BODY CLEAR-COAT PANEL
      // ----------------------------------------------------------------------
      let nx = 0;
      let ny = 0;
      let seamShade = 1;
      let seamLipAdd = 0;

      if (isCushion && inwardDist < innerBoundary) {
        if (inwardDist >= bezelW) {
          // Sharp machined groove between outer painted cushion & inner switch face (Ref Image 1!)
          const gPos = (inwardDist - bezelW) / Math.max(0.5, grooveW);
          seamShade = 0.14 + 0.25 * Math.abs(gPos - 0.5) * 2;
          // Crisp specular catchlight on inner lip top edge
          seamLipAdd = Math.max(0, -sdf.gy) * (1 - Math.abs(gPos - 0.85) * 4) * 0.42;
        }
        // Outer cushion bolster curves strongly at outer perimeter AND rolls gently into the seam
        const outerRoll = Math.pow(clamp(1 - inwardDist / Math.max(4, bezelW * 0.92), 0, 1), 1.85);
        const innerRoll = Math.pow(clamp((inwardDist - bezelW * 0.65) / Math.max(2, bezelW * 0.35), 0, 1), 2) * 0.42;
        const slope = (outerRoll - innerRoll) * 0.86;
        nx = sdf.gx * slope;
        ny = sdf.gy * slope;
      } else {
        // Inner clear-coat panel (with 3D edge curvature rolling into the bezel or outer edge)
        const panelInward = inwardDist - innerBoundary;
        const edgeRoll = Math.pow(clamp(1 - panelInward / domeW, 0, 1), 2.15);
        // Subtle overall automotive hood crown across the entire container
        const crownX = (px / Math.max(1, hx)) * 0.08;
        const crownY = (py / Math.max(1, hy)) * 0.08;
        const slope = edgeRoll * 0.78;
        nx = sdf.gx * slope + crownX;
        ny = sdf.gy * slope + crownY;

        if (isCushion && panelInward < 2.2) {
          // Subtle inner panel perimeter catchlight right inside the groove (just like Image 1!)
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

      // 1. Deep Automotive Basecoat + Candy/Pearl Grazing Flop
      const nDotL = clamp(nx * lx + ny * ly + nz * lz, 0, 1);
      const fresnel = Math.pow(1 - nz, 3.2);
      const lowerHorizonShade = 1 - depthDarken * 0.58 * smoothstep(0.28, 0.92, vNorm + ny * 0.35);
      const diffuse = (0.28 + 0.72 * nDotL) * lowerHorizonShade;

      const flopMix = clamp(flopAmt * (fresnel * 1.35 + Math.pow(nDotL, 2.2) * 0.35), 0, 1);
      let rCol = (p.baseRgb.r * (1 - flopMix) + p.flopRgb.r * flopMix) * diffuse;
      let gCol = (p.baseRgb.g * (1 - flopMix) + p.flopRgb.g * flopMix) * diffuse;
      let bCol = (p.baseRgb.b * (1 - flopMix) + p.flopRgb.b * flopMix) * diffuse;

      // 2. Sub-Clearcoat Metallic Sparkle Flake (lit by local surface normal & light angle)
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

      // 3. Curved Studio Softbox Reflection (Warped by 3D Edge Normals!)
      //    Notice how ny & nx bend the reflection coordinate around rounded corners!
      const centeredU = (uNorm - 0.5) * 2;
      const bowOffset = horizonBow * (centeredU * centeredU);
      const reflU = uNorm + nx * warpAmt - p.pointerX * 0.14;
      const reflV = vNorm + ny * warpAmt + bowOffset - p.pointerY * 0.12;

      // Softbox bounds: crisp horizon cut across middle + gentle side falloff
      const aboveHorizon = 1 - smoothstep(horizonYNorm - horizonTransition, horizonYNorm + horizonTransition, reflV);
      const topFade = smoothstep(-0.08, 0.14, reflV + Math.abs(nx) * 0.18);
      const sideMask = smoothstep(-0.12, 0.06, reflU) * (1 - smoothstep(0.94, 1.12, reflU));
      // Vertical gradient inside the studio softbox (brightest near top/shoulder, smooth toward horizon)
      const softboxGrad = 0.32 + 0.68 * (1 - clamp(reflV / Math.max(0.12, horizonYNorm + 0.08), 0, 1));
      const clearcoatRefl = aboveHorizon * topFade * sideMask * softboxGrad * softboxGain * (0.52 + 0.48 * gloss01);

      // 4. Direct Sun / Studio Key-Light Specular Hot-Spot + Grazing Shoulder Ribbon
      const nDotH = Math.max(0, nx * hxVec + ny * hyVec + nz * hzVec);
      const keySpec = Math.pow(nDotH, specPower) * gloss01 * 0.72;

      // Corner & Top-Shoulder Grazing Specular Ribbon (signature look in Reference Image 1!)
      const shoulderAlign = Math.max(0, -(nx * lx + ny * ly) * 0.5 + (1 - nz) * 1.15);
      const shoulderRibbon = Math.pow(clamp(shoulderAlign, 0, 1), 2.6) * fresnelGain * (0.45 + 0.55 * nDotL);

      // Subtle lower floor bounce catchlight near bottom curved edge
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
    textColor,
    autoContrastText = true,
    enableWebglTubes = true,
    tubeCount = 3,
    tubeAngle = 125,
    tubeIntensity = 75,
    cascadeTextToChildren = true,
    fontFamily,
    fontSize,
    fontWeight,
    lineHeight,
    children,
    className = "",
    style,
  } = props;

  const uid = "ecmd-autopaint-" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const webglTubeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [size, setSize] = useState<{ w: number; h: number }>({ w: 420, h: 220 });
  const [pointer, setPointer] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const rafRef = useRef<number | null>(null);

  const grpCfg = useResolvedAutoPaintGroup(rootRef, themeGroup, customClass);
  /* ECMD_AUTO_PAINT_GROUP_FULL_MERGE */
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
  }), [rawFinCfg, grpCfg]);
  const rawBezCfg = useMemo(() => parseAutoPaintPopup<AutoPaintBezelPopupConfig>(props.bezelSettings), [props.bezelSettings]);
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
      ...(grpCfg.interactiveTiltGlare !== undefined ? { interactiveTiltGlare: grpCfg.interactiveTiltGlare } : {}),
      ...(grpCfg.interactiveStrength !== undefined ? { interactiveStrength: grpCfg.interactiveStrength } : {}),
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
  const resolvedInteractive = (props.interactiveTiltGlare ?? lgtCfg.interactiveTiltGlare) !== false;
  const interactiveGain = clamp((lgtCfg.interactiveStrength ?? 55) / 100, 0, 1);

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

  // Declarative Stick-To sync
  useEffect(() => {
    if (!resolvedStickTo || !rootRef.current) return;
    try {
      const doc = rootRef.current.ownerDocument || (typeof document !== "undefined" ? document : undefined);
      if (doc) {
        (syncDeclarativeStickToAttributes as (root?: ParentNode | Document) => unknown)(doc);
      }
    } catch {}
  }, [resolvedStickTo]);

  // Track exact container size via ResizeObserver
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

  const renderParams: AutoPaintRenderParams = useMemo(
    () => ({
      width: size.w,
      height: size.h,
      radiusPx: parseRadiusPx(borderRadius, size.w, size.h),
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
      pointerX: resolvedInteractive ? pointer.x * interactiveGain : 0,
      pointerY: resolvedInteractive ? pointer.y * interactiveGain : 0,
    }),
    [
      size.w,
      size.h,
      borderRadius,
      baseRgb,
      flopRgb,
      finCfg,
      preset,
      resolvedBezelMode,
      bezCfg,
      chromeRgb,
      lgtCfg,
      resolvedInteractive,
      pointer.x,
      pointer.y,
      interactiveGain,
    ]
  );

  // Real-time Canvas clear-coat & chrome optical pass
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

    // Adaptive super-crisp internal resolution (capped at ~420px max axis so 60fps cursor tracking stays silky-smooth!)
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

  
  useEffect(() => {
    const effWebglTubes = grpCfg?.enableWebglTubes ?? props.enableWebglTubes ?? true;
    if (resolvedTransparent || !effWebglTubes) return;
    const glCanvas = webglTubeCanvasRef.current;
    if (!glCanvas || typeof glCanvas.getContext !== "function") return;
    const gl = glCanvas.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
    if (!gl) return;

    let rafId = 0;
    let disposed = false;

    const vsSource = `#version 300 es
      in vec2 aPos;
      out vec2 vUv;
      void main() {
        vUv = aPos * 0.5 + 0.5;
        gl_Position = vec4(aPos, 0.0, 1.0);
      }
    `;

    const fsSource = `#version 300 es
      precision highp float;
      in vec2 vUv;
      out vec4 fragColor;
      uniform vec2 uPointer;
      uniform float uAngleDeg;
      uniform float uTubeCount;
      uniform float uIntensity;
      uniform float uTime;

      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float rad = radians(uAngleDeg);
        float c = cos(rad);
        float s = sin(rad);
        vec2 rot = vec2(p.x * c - p.y * s, p.x * s + p.y * c) + uPointer * 0.25;
        float count = max(1.0, uTubeCount);
        float wave = sin(rot.y * 3.14159265 * count + uTime * 0.6);
        float tube = pow(max(0.0, wave), 14.0);
        float hdr = tube * uIntensity * 0.45;
        vec3 col = vec3(0.95, 0.98, 1.0) * hdr;
        fragColor = vec4(col, clamp(hdr * 0.65, 0.0, 0.55));
      }
    `;

    const compileShader = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compileShader(gl.VERTEX_SHADER, vsSource);
    const fs = compileShader(gl.FRAGMENT_SHADER, fsSource);
    if (!vs || !fs) return;

    const prog = gl.createProgram();
    if (!prog) return;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const aPos = gl.getAttribLocation(prog, "aPos");
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

    const uPointer = gl.getUniformLocation(prog, "uPointer");
    const uAngleDeg = gl.getUniformLocation(prog, "uAngleDeg");
    const uTubeCount = gl.getUniformLocation(prog, "uTubeCount");
    const uIntensity = gl.getUniformLocation(prog, "uIntensity");
    const uTime = gl.getUniformLocation(prog, "uTime");

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);

    const renderFrame = (nowMs: number) => {
      if (disposed) return;
      if (typeof document !== "undefined" && document.hidden) {
        rafId = requestAnimationFrame(renderFrame);
        return;
      }
      const dpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, 1.5);
      const targetW = Math.max(16, Math.round(size.w * dpr));
      const targetH = Math.max(16, Math.round(size.h * dpr));
      if (glCanvas.width !== targetW || glCanvas.height !== targetH) {
        glCanvas.width = targetW;
        glCanvas.height = targetH;
      }
      gl.viewport(0, 0, targetW, targetH);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(prog);
      gl.uniform2f(uPointer, pointer.x, pointer.y);
      gl.uniform1f(uAngleDeg, Number(grpCfg?.tubeAngle ?? props.tubeAngle ?? lgtCfg.lightAngle ?? 125));
      gl.uniform1f(uTubeCount, Number(grpCfg?.tubeCount ?? props.tubeCount ?? 3));
      gl.uniform1f(uIntensity, clamp(Number(grpCfg?.tubeIntensity ?? props.tubeIntensity ?? 75) / 100, 0, 1));
      gl.uniform1f(uTime, nowMs * 0.001);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);
    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [resolvedTransparent, grpCfg?.enableWebglTubes, grpCfg?.tubeCount, grpCfg?.tubeAngle, grpCfg?.tubeIntensity, props.enableWebglTubes, props.tubeCount, props.tubeAngle, props.tubeIntensity, lgtCfg.lightAngle, size.w, size.h, pointer.x, pointer.y]);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null && typeof cancelAnimationFrame === "function") {
        cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!resolvedInteractive || resolvedTransparent || !rootRef.current) return;
    const rect = rootRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = clamp(((e.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
    const ny = clamp(((e.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
    if (rafRef.current !== null && typeof cancelAnimationFrame === "function") {
      cancelAnimationFrame(rafRef.current);
    }
    if (typeof requestAnimationFrame === "function") {
      rafRef.current = requestAnimationFrame(() => {
        setPointer({ x: Number(nx.toFixed(3)), y: Number(ny.toFixed(3)) });
      });
    } else {
      setPointer({ x: Number(nx.toFixed(3)), y: Number(ny.toFixed(3)) });
    }
  };

  const handlePointerLeave = () => {
    if (!resolvedInteractive) return;
    setPointer({ x: 0, y: 0 });
  };

  const resolvedTextColor = useMemo(() => {
    const effTextOverride = (grpCfg?.textColor && grpCfg.textColor.trim()) || (textColor && textColor.trim()) || "";
    if (effTextOverride) return effTextOverride;
    const effAutoContrast = grpCfg?.autoContrastText ?? autoContrastText;
    if (effAutoContrast) {
      const luma = (baseRgb.r * 299 + baseRgb.g * 587 + baseRgb.b * 114) / 1000;
      return luma > 150 ? "#0F172A" : "#F8FAFC";
    }
    return "#F8FAFC";
  }, [grpCfg?.textColor, grpCfg?.autoContrastText, textColor, autoContrastText, baseRgb]);

  
  const resolvedCascadeText = (grpCfg?.cascadeTextToChildren ?? props.cascadeTextToChildren) !== false;
  const resolvedFontFamily = (grpCfg?.fontFamily && grpCfg.fontFamily.trim()) || (fontFamily && fontFamily.trim()) || "inherit";
  const effFontSize = grpCfg?.fontSize || fontSize;
  const resolvedFontSizeCss = effFontSize !== undefined && String(effFontSize).trim() !== "" ? toCssMeasure(effFontSize, "") : "";
  const effFontWeight = grpCfg?.fontWeight || fontWeight;
  const resolvedFontWeightVal = effFontWeight !== undefined && String(effFontWeight).trim() !== "" ? effFontWeight : undefined;
  const effLineHeight = grpCfg?.lineHeight || lineHeight;
  const resolvedLineHeightVal = effLineHeight !== undefined && String(effLineHeight).trim() !== "" ? effLineHeight : undefined;

  const cascadeContentStyle: CSSProperties = {
    position: "relative",
    zIndex: 1,
    width: "100%",
    height: "100%",
    ...(resolvedCascadeText
      ? {
          color: "inherit",
          ...(resolvedFontFamily && resolvedFontFamily !== "inherit" ? { fontFamily: resolvedFontFamily } : {}),
          ...(resolvedFontSizeCss ? { fontSize: resolvedFontSizeCss } : {}),
          ...(resolvedFontWeightVal !== undefined
            ? { fontWeight: resolvedFontWeightVal as CSSProperties["fontWeight"] }
            : {}),
          ...(resolvedLineHeightVal !== undefined ? { lineHeight: resolvedLineHeightVal } : {}),
        }
      : {
          color: "initial",
        }),
  };

  const cascadeRulesCss = useMemo(() => {
    if (!resolvedCascadeText) return "";
    const declarations: string[] = [`color: ${resolvedTextColor};`];
    if (resolvedFontFamily && resolvedFontFamily !== "inherit") {
      declarations.push(`font-family: ${resolvedFontFamily};`);
    }
    if (resolvedFontSizeCss) {
      declarations.push(`font-size: ${resolvedFontSizeCss};`);
    }
    if (resolvedFontWeightVal !== undefined) {
      declarations.push(`font-weight: ${String(resolvedFontWeightVal)};`);
    }
    if (resolvedLineHeightVal !== undefined) {
      declarations.push(`line-height: ${String(resolvedLineHeightVal)};`);
    }
    const declText = declarations.join(" ");
    return `
/* ECMD_PAINT_TEXT_CASCADE_UNLOCKED */
[data-ecmd-autopaint-id="${uid}"] [data-ecmd-cascade-text="true"] {
  ${declText}
}
`;
  }, [
    uid,
    resolvedCascadeText,
    resolvedTextColor,
    resolvedFontFamily,
    resolvedFontSizeCss,
    resolvedFontWeightVal,
    resolvedLineHeightVal,
  ]);


  const shadowDepth = resolvedTransparent ? 0 : (bezCfg.dropShadowDepth ?? 26);
  const showFloorGlow = !resolvedTransparent && Boolean(bezCfg.floorReflection);
  const cssRadius = toCssMeasure(borderRadius, "28px");

  // Extra inset padding so content naturally clears the chrome or sculpted bolster unless overridden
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
      data-ecmd-autopaint-id={uid}
      data-ecmd-transparent={resolvedTransparent ? "true" : "false"}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={combinedClassName}
      style={{
        position: "relative",
        isolation: "isolate",
        borderRadius: cssRadius,
        padding: toCssMeasure(padding, `${defaultPad}px`),
        minHeight: toCssMeasure(minHeight, "140px"),
        color: resolvedTextColor,
        boxSizing: "border-box",
        overflow: allowOverflow ? "visible" : "hidden",
        background: resolvedTransparent
          ? "transparent"
          : `radial-gradient(120% 95% at 50% 8%, ${resolvedFlopHex}33 0%, ${resolvedPaintHex} 62%, #040609 100%)`,
        boxShadow:
          shadowDepth > 0
            ? `0 ${Math.round(shadowDepth * 0.58)}px ${Math.round(shadowDepth * 1.45)}px -${Math.round(shadowDepth * 0.25)}px rgba(0, 0, 0, 0.62), 0 ${Math.max(2, Math.round(shadowDepth * 0.16))}px ${Math.max(5, Math.round(shadowDepth * 0.35))}px rgba(0, 0, 0, 0.38)`
            : "none",
        ...style,
      }}
    >
      {!resolvedTransparent && (
        <>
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
          {(grpCfg?.enableWebglTubes ?? props.enableWebglTubes) !== false && (
            <canvas
              ref={webglTubeCanvasRef}
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                borderRadius: "inherit",
                pointerEvents: "none",
                zIndex: 1,
                display: "block",
              }}
            />
          )}
        </>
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
            background: `radial-gradient(ellipse at 50% 0%, ${resolvedPaintHex}88 0%, rgba(255,255,255,0.18) 35%, transparent 75%)`,
            filter: "blur(8px)",
            pointerEvents: "none",
            zIndex: -1,
          }}
        />
      )}

      {cascadeRulesCss && <style dangerouslySetInnerHTML={{ __html: cascadeRulesCss }} />}
      <div data-ecmd-cascade-text={resolvedCascadeText ? "true" : "false"} style={cascadeContentStyle}>{children}</div>
    </div>
  );
}

export default EcmdAutomotivePaintSurface;
