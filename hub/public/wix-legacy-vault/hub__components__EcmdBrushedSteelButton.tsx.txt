import React, { useEffect, useId, useMemo, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";
import "../styles/ecmd-brushed-steel-button.css";
import { METAL_THEME_SYNC_EVENT, resolveMatchedMetalGroupForElement, type ResolvedMetalGroupProps } from "./EcmdMetalButtonThemeGroupSection";
import {
  BUTTON_FINISH_PRESETS,
  parsePopupConfig,
  type ButtonClickSelectionMode,
  type MetalButtonBehaviorGlowPopupConfig,
  type MetalButtonContentMode,
  type MetalButtonDepthShadowPopupConfig,
  type MetalButtonFinishPopupConfig,
  type MetalButtonFinishPreset,
  type MetalButtonGrainStyle,
  type MetalButtonHoverDirection,
  type MetalButtonLabelPopupConfig,
  type MetalButtonMountingMode,
  type MetalButtonSelectDirection,
} from "./EcmdMetalButtonPopupControls";

export type EcmdButtonMode = ButtonClickSelectionMode;

export interface ParsedAlloySvg {
  viewBox: string;
  vbHeight: number;
  innerHtml: string;
  fill: string;
  stroke: string;
  strokeWidth?: string | undefined;
  strokeLinecap?: "butt" | "round" | "square" | "inherit" | undefined;
  strokeLinejoin?: "miter" | "round" | "bevel" | "inherit" | undefined;
}

export function parseSanitizedSvg(markup?: string | null): ParsedAlloySvg | null {
  if (typeof DOMParser === "undefined" || !markup || !markup.trim()) return null;
  const doc = new DOMParser().parseFromString(markup, "image/svg+xml");
  if (doc.querySelector("parsererror") || doc.documentElement.localName !== "svg") return null;
  const tags = new Set(["svg", "g", "path", "circle", "ellipse", "rect", "line", "polyline", "polygon", "title"]);
  const attrs = new Set([
    "viewBox", "d", "x", "y", "x1", "x2", "y1", "y2", "cx", "cy", "r", "rx", "ry",
    "width", "height", "points", "transform", "fill", "stroke", "stroke-width",
    "stroke-linecap", "stroke-linejoin", "fill-rule", "clip-rule", "opacity",
  ]);
  const walk = (el: Element) => {
    for (const child of Array.from(el.children)) {
      if (!tags.has(child.localName)) child.remove();
      else walk(child);
    }
    for (const a of Array.from(el.attributes)) {
      if (!attrs.has(a.name) || /url\s*\(|[<>]/i.test(a.value)) el.removeAttribute(a.name);
      else if (a.name === "fill" || a.name === "stroke") {
        el.setAttribute(a.name, a.value.trim().toLowerCase() === "none" ? "none" : "currentColor");
      }
    }
  };
  const root = doc.documentElement;
  walk(root);
  const fallbackW = parseFloat(root.getAttribute("width") || "24") || 24;
  const fallbackH = parseFloat(root.getAttribute("height") || "24") || 24;
  const viewBox = root.getAttribute("viewBox") || `0 0 ${fallbackW} ${fallbackH}`;
  const parts = viewBox.trim().split(/[\s,]+/).map(Number);
  const vbHeight = parts.length === 4 && Number.isFinite(parts[3]) && (parts[3] ?? 0) > 0 ? (parts[3] as number) : fallbackH;
  const rootFill = root.getAttribute("fill");
  const rootStroke = root.getAttribute("stroke");
  const serializer = new XMLSerializer();
  const innerHtml = Array.from(root.children)
    .filter((el) => el.localName !== "title")
    .map((el) => serializer.serializeToString(el))
    .join("");
  if (!innerHtml) return null;
  return {
    viewBox,
    vbHeight,
    innerHtml,
    fill: rootFill === "none" ? "none" : "currentColor",
    stroke: rootStroke ? (rootStroke === "none" ? "none" : "currentColor") : "none",
    strokeWidth: root.getAttribute("stroke-width") || undefined,
    strokeLinecap: (root.getAttribute("stroke-linecap") as ParsedAlloySvg["strokeLinecap"]) || undefined,
    strokeLinejoin: (root.getAttribute("stroke-linejoin") as ParsedAlloySvg["strokeLinejoin"]) || undefined,
  };
}

const BUILTIN_ICON_PATHS: Record<string, ReactNode> = {
  Power: (
    <>
      <path d="M12 3v9" />
      <path d="M6.3 5.8a9 9 0 1 0 11.4 0" />
    </>
  ),
  Arrow: <path d="M4 12h16m-6-6 6 6-6 6" />,
  Plus: <path d="M12 4v16M4 12h16" />,
  Check: <path d="m4 12 5 5L20 6" />,
  Star: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />,
  Sparkles: (
    <>
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
      <path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z" />
    </>
  ),
  Car: (
    <>
      <path d="M5 17h14v-5l-2-5H7L5 12v5z" />
      <circle cx="7.5" cy="17" r="1.5" />
      <circle cx="16.5" cy="17" r="1.5" />
    </>
  ),
};

export interface EcmdBrushedSteelButtonProps {
  transparentSurface?: boolean | undefined;
  lockPositionWhenSelected?: boolean | undefined;
  id?: string | undefined;
  elementId?: string | undefined;
  customClass?: string | undefined;
  themeGroup?: string | undefined;
  stickTo?: string | undefined;
  "data-ecmd-stick-to"?: string | undefined;
  label?: string | undefined;
  contentMode?: MetalButtonContentMode | undefined;
  icon?: string | undefined;
  iconSvg?: string | undefined;
  iconSize?: number | undefined;
  iconGap?: number | undefined;
  iconPosition?: "Left" | "Right" | undefined;
  iconSlot?: ReactNode | undefined;
  engraveDepth?: number | undefined;
  contrast?: number | undefined;
  selectedGlow?: boolean | undefined;
  deselectedGlow?: boolean | undefined;
  hoverGlow?: boolean | undefined;
  selectedColor?: string | undefined;
  idleColor?: string | undefined;
  labelGlow?: number | undefined;
  mounting?: MetalButtonMountingMode | undefined;
  matchSides?: boolean | undefined;
  hoverDirection?: MetalButtonHoverDirection | undefined;
  hoverDistance?: number | undefined;
  hoverSpeed?: number | undefined;
  selectDirection?: MetalButtonSelectDirection | undefined;
  selectDistance?: number | undefined;
  selectSpeed?: number | undefined;
  edgeGlow?: boolean | undefined;
  grainStyle?: MetalButtonGrainStyle | undefined;
  buttonMode?: EcmdButtonMode | undefined;
  clickBehavior?: ButtonClickSelectionMode | undefined;
  finish?: MetalButtonFinishPreset | undefined;
  tint?: string | undefined;
  highlight?: number | undefined;
  angle?: number | undefined;
  grain?: number | undefined;
  bevel?: number | undefined;
  width?: string | number | undefined;
  height?: string | number | undefined;
  radius?: number | undefined;
  depth?: number | undefined;
  glowShadowColor?: string | undefined;
  glowColor?: string | undefined;
  glowIntensity?: number | undefined;
  glowSize?: number | undefined;
  font?: string | undefined;
  fontSize?: number | undefined;
  fontWeight?: string | number | undefined;
  lineHeight?: string | number | undefined;
  labelColor?: string | undefined;
  labelColorOverride?: string | undefined;
  textInnerShadowX?: number | undefined;
  textInnerShadowY?: number | undefined;
  textInnerShadowBlur?: number | undefined;
  textInnerShadowColor?: string | undefined;
  textInnerShadowOpacity?: number | undefined;
  textOuterShadowX?: number | undefined;
  textOuterShadowY?: number | undefined;
  textOuterShadowBlur?: number | undefined;
  textOuterShadowColor?: string | undefined;
  textOuterShadowOpacity?: number | undefined;
  shadowX?: number | undefined;
  shadowY?: number | undefined;
  shadowBlur?: number | undefined;
  shadowSpread?: number | undefined;
  shadowColor?: string | undefined;
  pressed?: boolean | undefined;
  defaultPressed?: boolean | undefined;
  useCustomSlot?: boolean | undefined;
  labelSettings?: MetalButtonLabelPopupConfig | string | undefined;
  finishSettings?: MetalButtonFinishPopupConfig | string | undefined;
  behaviorGlowSettings?: MetalButtonBehaviorGlowPopupConfig | string | undefined;
  depthShadowSettings?: MetalButtonDepthShadowPopupConfig | string | undefined;
  onPressedChange?: ((pressed: boolean) => void) | undefined;
  onAction?: (() => void) | undefined;
  onClick?: (() => void) | undefined;
  children?: ReactNode | undefined;
  className?: string | undefined;
  style?: CSSProperties | undefined;
}

const LINEAR_GRAIN_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='g' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.025 .75' numOctaves='3' stitchTiles='stitch'/%3E%3CfeColorMatrix type='saturate' values='0'/%3E%3C/filter%3E%3Cpath fill='%23888' filter='url(%23g)' d='M0 0h180v180H0z'/%3E%3C/svg%3E\")";

const MOMENTARY_ID_PATTERN =
  /^(packageRepWhatsIncluded|whatsIncludedBtn|packageRepCartButton|addToCartBtn)$/i;
const MOMENTARY_LABEL_PATTERN =
  /^(what['’]?s\s+included\??|add\s+to\s+cart|book\s+now|checkout|continue|submit|save|close|cancel)$/i;

const fmtPx = (n: number) => `${Number(n.toFixed(2))}px`;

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
    if (trimmed.toLowerCase() === "stretch" || trimmed.toLowerCase() === "fill") return "100%";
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

function contrastInk(tint: string): string {
  const hex = /^#[\da-f]{6}$/i.test(tint) ? tint : "#a8adb2";
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return r * 0.299 + g * 0.587 + b * 0.114 < 118 ? "#f4f6f1" : "#181e1b";
}

function computeContrastColor(tintHex: string, highlightPct: number, linearMode: boolean): string {
  const matches = (tintHex || "#a8adb2").match(/[a-fA-F\d]{2}/g);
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

function computeAlloyRigShadows(opts: {
  mounting: MetalButtonMountingMode;
  matchSides: boolean;
  tint: string;
  depth: number;
  shadowX: number;
  shadowY: number;
  shadowBlur: number;
  shadowSpread: number;
  shadowColor: string;
  isLinearGrain: boolean;
  offset: number;
}) {
  const raised = opts.mounting === "Raised / Extruded";
  const seamless = opts.mounting === "Flush seamless";
  const lift = opts.offset < 0 ? -opts.offset : 0;
  const recess = opts.offset > 0 ? opts.offset : 0;
  const sideMid = opts.matchSides ? `color-mix(in srgb,${opts.tint},#000 32%)` : "#626262";
  const sideDark = opts.matchSides ? `color-mix(in srgb,${opts.tint},#000 58%)` : "#333333";

  const edgeDepth = raised ? (recess > 0 ? Math.max(0, opts.depth - recess) : opts.depth) : 0;
  const edgeTopRatio = opts.isLinearGrain ? 2 / 3 : 0.5;
  const edgeShadow =
    edgeDepth > 0
      ? `0 ${fmtPx(edgeDepth * edgeTopRatio)} 0 ${sideMid}, 0 ${fmtPx(edgeDepth)} 0 ${sideDark}`
      : "0 0 0 transparent, 0 0 0 transparent";

  let dropShadow = "0 0 0 0 transparent, 0 0 0 transparent";
  if (raised) {
    const baseDepthRef = opts.isLinearGrain ? 3 : 0.5;
    const baseDropY = opts.shadowY + Math.max(0, opts.depth - baseDepthRef);
    const dropY = lift > 0 ? baseDropY + lift : Math.max(0, baseDropY - recess * 1.5);
    const dropBlur = lift > 0 ? opts.shadowBlur + lift * 1.5 : Math.max(0, opts.shadowBlur - recess * 1.5);
    const contactY = lift > 0 ? 4 + lift : Math.max(0, 4 - recess);
    const contactBlur = lift > 0 ? 6 + lift * 1.2 : Math.max(0, 6 - recess * 1.2);
    dropShadow = `${fmtPx(opts.shadowX)} ${fmtPx(dropY)} ${fmtPx(dropBlur)} ${fmtPx(opts.shadowSpread)} ${opts.shadowColor}, 0 ${fmtPx(contactY)} ${fmtPx(contactBlur)} #0006`;
  } else if (lift > 0) {
    dropShadow = `${fmtPx(opts.shadowX)} ${fmtPx(lift * 2)} ${fmtPx(lift * 3.2)} -2px ${opts.shadowColor}, 0 ${fmtPx(lift)} ${fmtPx(lift * 1.6)} #0006`;
  }

  const socketDepth = raised ? Math.max(0, recess - opts.depth) : recess;
  const socketShadow =
    socketDepth > 0
      ? `inset 0 ${fmtPx(Math.max(1, socketDepth * 1.05))} ${fmtPx(Math.max(1.8, socketDepth * 2.1))} #000b, inset 0 0.75px 0.4px #0009`
      : "inset 0 0 0 transparent, inset 0 0 0 transparent";

  const topRimShadow = seamless ? "inset 0 0 0 transparent" : "inset 0 0.25px 0.25px #fff9";
  return {
    edgeDepth,
    edgeShadow,
    dropShadow,
    socketShadow,
    topRimShadow,
    combinedButtonShadow: `${edgeShadow}, ${dropShadow}, ${topRimShadow}`,
  };
}

export function EcmdBrushedSteelButton(props: EcmdBrushedSteelButtonProps) {
  const {
    id,
    elementId,
    label = "Exterior",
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
  const iconFilterId = uid + "-ico";
  const btnUid = uid + "-btn";
  const rootRef = useRef<HTMLDivElement | null>(null);
  const resolvedId = elementId || id || undefined;
  const [grpCfg, setGrpCfg] = useState<ResolvedMetalGroupProps | null>(null);
  const [hovered, setHovered] = useState(false);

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
  }, [className, resolvedId]);

  const grpAny = (grpCfg || {}) as Record<string, any>;

  const width =
    props.width !== undefined && String(props.width) !== "220px"
      ? props.width
      : grpCfg?.width ?? props.width ?? "220px";
  const height =
    props.height !== undefined && String(props.height) !== "35px"
      ? props.height
      : grpCfg?.height ?? props.height ?? "35px";

  const resolvedGrainStyle: MetalButtonGrainStyle =
    (finCfg.grainStyle ?? (props.grainStyle !== undefined && props.grainStyle !== "radial" ? props.grainStyle : undefined) ?? grpCfg?.grainStyle ?? props.grainStyle ?? "radial") === "linear" ? "linear" : "radial";
  const isLinearGrain = resolvedGrainStyle === "linear";

  const resolvedMounting: MetalButtonMountingMode =
    finCfg.mounting ?? props.mounting ?? grpAny["mounting"] ?? "Raised / Extruded";
  const resolvedTransparent = Boolean(props.transparentSurface ?? finCfg.transparentSurface ?? grpAny["transparentSurface"] ?? false);
  const isSeamless = resolvedMounting === "Flush seamless" || resolvedTransparent;
  const isRaised = resolvedMounting === "Raised / Extruded";
  const resolvedMatchSides = Boolean(finCfg.matchSides ?? props.matchSides ?? grpAny["matchSides"] ?? false);

  const resolvedMode: ButtonClickSelectionMode =
    behCfg.clickBehavior ?? props.clickBehavior ?? (props.buttonMode !== undefined && props.buttonMode !== "auto" ? props.buttonMode : undefined) ?? grpCfg?.clickBehavior ?? props.buttonMode ?? "auto";
  const resolvedDefaultPressed = behCfg.defaultPressed ?? props.defaultPressed ?? grpCfg?.defaultPressed ?? false;
  const controlledPressed = behCfg.pressed !== undefined ? behCfg.pressed : props.pressed !== undefined ? props.pressed : grpCfg?.pressed;

  const effectiveMomentary =
    resolvedMode === "momentary" ||
    (resolvedMode === "auto" && isAutoMomentary(resolvedId, label, rootRef.current));

  const finishRaw = finCfg.finish ?? props.finish ?? grpCfg?.finish ?? "Steel";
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

  const rawTint = String(finCfg.tint ?? props.tint ?? grpCfg?.tint ?? "").trim();
  const isDefaultSteelTint = !rawTint || rawTint.toUpperCase() === "#A8ADB2";
  const resolvedTint =
    activeFinish === "Steel"
      ? rawTint || preset.tint
      : finishChanged || isDefaultSteelTint
        ? preset.tint
        : rawTint;

  const rawHighlight = finCfg.highlight ?? props.highlight ?? grpCfg?.highlight;
  const resolvedHighlight =
    rawHighlight !== undefined && !(finishChanged && rawHighlight === 65)
      ? clampNum(rawHighlight, preset.highlight, 0, 100)
      : preset.highlight;

  const rawAngle = finCfg.angle ?? props.angle ?? grpCfg?.angle;
  const resolvedAngle =
    rawAngle !== undefined && !(finishChanged && rawAngle === 110)
      ? clampNum(rawAngle, preset.angle, 0, 360)
      : preset.angle;

  const rawGrain = finCfg.grain ?? props.grain ?? grpCfg?.grain;
  const resolvedGrain =
    rawGrain !== undefined && !(finishChanged && rawGrain === 18)
      ? clampNum(rawGrain, preset.grain, 0, 100)
      : preset.grain;

  const rawBevel = finCfg.bevel ?? props.bevel ?? grpCfg?.bevel;
  const resolvedBevel =
    rawBevel !== undefined && !(finishChanged && rawBevel === 60)
      ? clampNum(rawBevel, preset.bevel, 0, 100)
      : preset.bevel;

  const outerWidth = resolveCssSize(width, "220px");
  const outerHeight = resolveCssSize(height, "35px");
  const hasExplicitPropWidth = outerWidth !== "220px";
  const effectiveRootWidth = hasExplicitPropWidth
    ? outerWidth
    : style?.width !== undefined
      ? style.width
      : undefined;

  const resolvedLockPosition = Boolean(
    props.lockPositionWhenSelected ?? behCfg.lockPositionWhenSelected ?? grpAny["lockPositionWhenSelected"] ?? false
  );

  const resolvedRadius = geoCfg.radius ?? props.radius ?? grpCfg?.radius;
  const defaultDepth = isLinearGrain ? 3 : 0.5;
  const resolvedDepth = clampNum(geoCfg.depth ?? props.depth ?? grpCfg?.depth, defaultDepth, 0, 24);
  const resolvedShadowX = clampNum(geoCfg.shadowX ?? props.shadowX ?? grpCfg?.shadowX, 0, -100, 100);
  const resolvedShadowY = clampNum(geoCfg.shadowY ?? props.shadowY ?? grpCfg?.shadowY, 14, -100, 150);
  const resolvedShadowBlur = clampNum(geoCfg.shadowBlur ?? props.shadowBlur ?? grpCfg?.shadowBlur, 22, 0, 160);
  const resolvedShadowSpread = clampNum(geoCfg.shadowSpread ?? props.shadowSpread ?? grpCfg?.shadowSpread, -8, -50, 100);
  const resolvedShadowColor = String(geoCfg.shadowColor ?? props.shadowColor ?? grpCfg?.shadowColor ?? "#000000").trim() || "#000000";

  // Motion & Actuation (Hover + Select Latch-In / Raise)
  const resolvedHoverDirection: MetalButtonHoverDirection = resolvedLockPosition
    ? "None"
    : (behCfg.hoverDirection ?? props.hoverDirection ?? grpAny["hoverDirection"] ?? "Raise");
  const resolvedHoverDistance = clampNum(behCfg.hoverDistance ?? props.hoverDistance ?? grpAny["hoverDistance"], 2.4, 0, 12);
  const resolvedHoverSpeed = clampNum(behCfg.hoverSpeed ?? props.hoverSpeed ?? grpAny["hoverSpeed"], 220, 0, 800);

  const resolvedSelectDirection: MetalButtonSelectDirection = resolvedLockPosition
    ? "Neutral / Flat"
    : (behCfg.selectDirection ?? props.selectDirection ?? grpAny["selectDirection"] ?? "Neutral / Flat");
  const resolvedSelectDistance = clampNum(behCfg.selectDistance ?? props.selectDistance ?? grpAny["selectDistance"], 2, 0, 10);
  const resolvedSelectSpeed = clampNum(behCfg.selectSpeed ?? props.selectSpeed ?? grpAny["selectSpeed"], 280, 0, 800);

  const useSelectMotion = active && (resolvedSelectDirection !== "Neutral / Flat" || !hovered);
  const activeMotionDir = useSelectMotion ? resolvedSelectDirection : hovered ? resolvedHoverDirection : "None";
  const activeMotionDist = useSelectMotion ? resolvedSelectDistance : hovered ? resolvedHoverDistance : 0;
  const motionOffset =
    activeMotionDir === "Raise" ? -activeMotionDist : activeMotionDir.startsWith("Recess") ? activeMotionDist : 0;

  const restRig = computeAlloyRigShadows({
    mounting: resolvedMounting,
    matchSides: resolvedMatchSides,
    tint: resolvedTint,
    depth: resolvedDepth,
    shadowX: resolvedShadowX,
    shadowY: resolvedShadowY,
    shadowBlur: resolvedShadowBlur,
    shadowSpread: resolvedShadowSpread,
    shadowColor: resolvedShadowColor,
    isLinearGrain,
    offset: 0,
  });
  const rig = motionOffset > 0
    ? computeAlloyRigShadows({
    mounting: resolvedMounting,
    matchSides: resolvedMatchSides,
    tint: resolvedTint,
    depth: resolvedDepth,
    shadowX: resolvedShadowX,
    shadowY: resolvedShadowY,
    shadowBlur: resolvedShadowBlur,
    shadowSpread: resolvedShadowSpread,
    shadowColor: resolvedShadowColor,
    isLinearGrain,
    offset: motionOffset,
      })
    : restRig;

  const machinedRim = resolvedMatchSides
    ? `conic-gradient(from 30deg,color-mix(in srgb,${resolvedTint},#fff 55%) 0deg,color-mix(in srgb,${resolvedTint},#000 32%) 32deg,color-mix(in srgb,${resolvedTint},#fff 42%) 65deg,color-mix(in srgb,${resolvedTint},#000 52%) 110deg,color-mix(in srgb,${resolvedTint},#fff 20%) 145deg,color-mix(in srgb,${resolvedTint},#fff 62%) 177deg,color-mix(in srgb,${resolvedTint},#000 38%) 210deg,color-mix(in srgb,${resolvedTint},#fff 36%) 248deg,color-mix(in srgb,${resolvedTint},#000 48%) 285deg,color-mix(in srgb,${resolvedTint},#fff 28%) 322deg,color-mix(in srgb,${resolvedTint},#fff 55%) 360deg)`
    : undefined;

  const rimBackgroundOverride = isSeamless
    ? "transparent"
    : isRaised
      ? machinedRim
      : `color-mix(in srgb,${resolvedTint},#000 42%)`;

  const bevelScale = resolvedBevel / 60;
  const sideAlpha = Math.min(1, Number((0.4 * bevelScale).toFixed(3)));
  const topAlpha = Math.min(1, Number((0.6 * bevelScale).toFixed(3)));
  const botAlpha = Math.min(1, Number((0.5 * bevelScale).toFixed(3)));

  const linearBevelTop = Math.min(1, Number(((resolvedBevel / 100) * 1.15).toFixed(3)));
  const linearBevelLeft = Math.min(1, Number(((resolvedBevel / 100) * 0.75).toFixed(3)));
  const linearBevelGlow = Number((linearBevelTop * 0.55).toFixed(3));

  const baseFaceBevel = isSeamless
    ? "inset 0 0 0 transparent"
    : isLinearGrain
      ? `inset 0 1px 0 rgba(255,255,255,${linearBevelTop}), inset 1px 0 0 rgba(255,255,255,${linearBevelLeft}), inset 0 2px 3px rgba(255,255,255,${linearBevelGlow}), inset 0 -0.25px 0 #0003`
      : resolvedBevel === 60
        ? "inset 0.25px 0 0.25px #fff6, inset -0.25px 0 0.25px #fff6, inset 0 0.25px 0.25px #fff9, inset 0 -0.25px 0.25px #ffffff80"
        : `inset 0.25px 0 0.25px rgba(255,255,255,${sideAlpha}), inset -0.25px 0 0.25px rgba(255,255,255,${sideAlpha}), inset 0 0.5px 0.5px rgba(255,255,255,${topAlpha}), inset 0 -0.25px 0.25px rgba(255,255,255,${botAlpha})`;

  const computedFaceBevel = `${baseFaceBevel}, ${rig.socketShadow}`;

  const hasCustomTint = resolvedTint.toUpperCase() !== "#A8ADB2";
  const hasCustomRadialOverlay =
    !resolvedTransparent && !isLinearGrain && (hasCustomTint || resolvedHighlight !== 65 || resolvedAngle !== 110 || resolvedGrain !== 18);

  const resolvedEdgeGlowEnabled = (behCfg.edgeGlow ?? props.edgeGlow ?? grpAny["edgeGlow"]) !== false;
  const resolvedGlowShadowColor = String(behCfg.glowShadowColor ?? props.glowShadowColor ?? grpCfg?.glowShadowColor ?? "#54E9EA").trim() || "#54E9EA";

  // Content Mode, SVG Icon & CNC Engraving + Cavity Illumination
  const resolvedContentMode: MetalButtonContentMode =
    lblCfg.contentMode ?? props.contentMode ?? grpAny["contentMode"] ?? "Text only";
  const resolvedIconName = String(lblCfg.icon ?? props.icon ?? grpAny["icon"] ?? "Plus").trim() || "Plus";
  const resolvedIconSvgRaw = String(lblCfg.iconSvg ?? props.iconSvg ?? grpAny["iconSvg"] ?? "");
  const resolvedIconSize = clampNum(lblCfg.iconSize ?? props.iconSize ?? grpAny["iconSize"], 20, 10, 160);
  const resolvedIconGap = clampNum(lblCfg.iconGap ?? props.iconGap ?? grpAny["iconGap"], 8, 0, 48);
  const resolvedIconPosition = (lblCfg.iconPosition ?? props.iconPosition ?? grpAny["iconPosition"] ?? "Left") === "Right" ? "Right" : "Left";

  const parsedCustomSvg = useMemo(
    () => (resolvedIconName === "Custom" && resolvedIconSvgRaw ? parseSanitizedSvg(resolvedIconSvgRaw) : null),
    [resolvedIconName, resolvedIconSvgRaw]
  );

  const resolvedEngraveDepth = clampNum(lblCfg.engraveDepth ?? props.engraveDepth ?? grpAny["engraveDepth"], 0.75, 0, 3);
  const resolvedContrast = clampNum(lblCfg.contrast ?? props.contrast ?? grpAny["contrast"], 85, 0, 100);
  const resolvedSelectedGlow = Boolean(lblCfg.selectedGlow ?? props.selectedGlow ?? grpAny["selectedGlow"] ?? false);
  const resolvedDeselectedGlow = Boolean(lblCfg.deselectedGlow ?? props.deselectedGlow ?? grpAny["deselectedGlow"] ?? false);
  const resolvedHoverGlow = Boolean(lblCfg.hoverGlow ?? props.hoverGlow ?? grpAny["hoverGlow"] ?? false);
  const resolvedSelectedColor = String(lblCfg.selectedColor ?? props.selectedColor ?? grpAny["selectedColor"] ?? "#54E9EA").trim() || "#54E9EA";
  const resolvedIdleColor = String(lblCfg.idleColor ?? props.idleColor ?? grpAny["idleColor"] ?? "#D7F4FF").trim() || "#D7F4FF";
  const resolvedLabelGlow = clampNum(lblCfg.labelGlow ?? props.labelGlow ?? grpAny["labelGlow"], 8, 0, 30);

  const isCavityLit = active ? resolvedSelectedGlow : hovered ? resolvedHoverGlow || resolvedDeselectedGlow : resolvedDeselectedGlow;
  const activeLightColor = active ? resolvedSelectedColor : resolvedIdleColor;
  const hasEngraveOrCavityGlow = resolvedEngraveDepth > 0 || isCavityLit;

  const rawLabelColor = String(lblCfg.labelColor ?? props.labelColor ?? props.labelColorOverride ?? grpCfg?.labelColor ?? "").trim();
  const baseInk = rawLabelColor || contrastInk(resolvedTint);
  const cavityInk = rawLabelColor ? rawLabelColor : `color-mix(in srgb,${baseInk} ${resolvedContrast}%,${resolvedTint})`;

  const engravedLabelFill = isCavityLit
    ? `radial-gradient(ellipse at 50% 54%,#ffffffd9 0%,${activeLightColor} 54%,color-mix(in srgb,${activeLightColor} 58%,#000 42%) 100%)`
    : `linear-gradient(180deg,color-mix(in srgb,${cavityInk},#000 ${resolvedEngraveDepth > 0 ? 46 : 0}%) 0%,${cavityInk} 42%,color-mix(in srgb,${cavityInk},#000 ${resolvedEngraveDepth > 0 ? 16 : 0}%) 100%)`;

  const engraveCutColor = resolvedEngraveDepth > 0 ? "rgb(0 0 0 / .48)" : "transparent";
  const engraveLipColor = resolvedEngraveDepth > 0 ? "rgb(255 255 255 / .62)" : "transparent";
  const haloTight = isCavityLit && resolvedLabelGlow > 0 ? `color-mix(in srgb,${activeLightColor},transparent 28%)` : "transparent";
  const haloWide = isCavityLit && resolvedLabelGlow > 0 ? `color-mix(in srgb,${activeLightColor},transparent 52%)` : "transparent";
  const engravedTextShadow = `0 ${fmtPx(-resolvedEngraveDepth)} ${fmtPx(resolvedEngraveDepth * 0.65)} ${engraveCutColor}, 0 ${fmtPx(resolvedEngraveDepth)} ${fmtPx(resolvedEngraveDepth * 0.4)} ${engraveLipColor}, 0 0 ${fmtPx(resolvedLabelGlow * 0.3)} ${haloTight}, 0 0 ${fmtPx(resolvedLabelGlow)} ${haloWide}`;

  const customScopedCss = useMemo(() => {
    const rules: string[] = [];
    if (!resolvedEdgeGlowEnabled) {
      rules.push(`[data-ecmd-steel-btn="${btnUid}"]::before { opacity: 0 !important; display: none !important; }`);
    } else if (resolvedGlowShadowColor.toUpperCase() !== "#54E9EA") {
      const c1 = hexToRgba(resolvedGlowShadowColor, 0.8);
      const c2 = hexToRgba(resolvedGlowShadowColor, 0.6);
      const c3 = hexToRgba(resolvedGlowShadowColor, 0.34);
      const c4 = hexToRgba(resolvedGlowShadowColor, 0.16);
      rules.push(
        `[data-ecmd-steel-btn="${btnUid}"]::before { box-shadow: 0 0 3px 1px ${c1}, 0 3px 10px 2px ${c2}, 0 7px 24px 5px ${c3}, 0 12px 46px 9px ${c4} !important; }`
      );
    }
    if (resolvedTransparent) {
      rules.push(`
[data-ecmd-steel-btn="${btnUid}"],
[data-ecmd-steel-btn="${btnUid}"] .steel-face {
  background: transparent !important;
  background-image: none !important;
  box-shadow: none !important;
}
[data-ecmd-steel-btn="${btnUid}"] .steel-face::before,
[data-ecmd-steel-btn="${btnUid}"] .steel-face::after {
  opacity: 0 !important;
  background: none !important;
}
`);
    } else if (isLinearGrain) {
      rules.push(`
[data-ecmd-steel-btn="${btnUid}"] .steel-face {
  background-color: ${resolvedTint} !important;
  background-image:
    linear-gradient(0deg, #0000000c, #ffffff26 46%, #0000000a),
    linear-gradient(90deg, #00000030, transparent 22%, #ffffff36 35%, #00000026 55%, #ffffff28 76%, #00000026) !important;
}
[data-ecmd-steel-btn="${btnUid}"] .steel-face::before {
  content: "" !important;
  position: absolute !important;
  inset: 0 !important;
  z-index: 0 !important;
  pointer-events: none !important;
  border-radius: inherit !important;
  background: linear-gradient(${resolvedAngle}deg, transparent 5%, #ffffff14 17%, #ffffffd9 34%, #ffffff08 54%, #00000026 67%, #ffffff80 86%, transparent) !important;
  opacity: ${resolvedHighlight / 100} !important;
  mix-blend-mode: normal !important;
}
[data-ecmd-steel-btn="${btnUid}"] .steel-face::after {
  content: "" !important;
  position: absolute !important;
  inset: 0 !important;
  z-index: 0 !important;
  pointer-events: none !important;
  border-radius: inherit !important;
  background-image: ${LINEAR_GRAIN_DATA_URI} !important;
  background-repeat: repeat !important;
  background-size: 180px 180px !important;
  mix-blend-mode: multiply !important;
  opacity: ${resolvedGrain / 100} !important;
}
`);
    }
    return rules.join("\n");
  }, [
    btnUid,
    resolvedEdgeGlowEnabled,
    resolvedGlowShadowColor,
    resolvedTransparent,
    isLinearGrain,
    resolvedTint,
    resolvedAngle,
    resolvedHighlight,
    resolvedGrain,
  ]);

  const resolvedGlowIntensity = clampNum(behCfg.glowIntensity ?? props.glowIntensity ?? grpCfg?.glowIntensity, 0, 0, 100);
  const resolvedGlowSize = clampNum(behCfg.glowSize ?? props.glowSize ?? grpCfg?.glowSize, 260, 80, 3840);
  const resolvedGlowColor = String(behCfg.glowColor ?? props.glowColor ?? grpCfg?.glowColor ?? "#a3ad87").trim() || "#a3ad87";

  const defaultOutOpacity = isLinearGrain && !hasEngraveOrCavityGlow ? 18 : 0;
  const inOpacity = clampNum(lblCfg.textInnerShadowOpacity ?? props.textInnerShadowOpacity ?? grpCfg?.textInnerShadowOpacity, 0, 0, 100) / 100;
  const outOpacity = clampNum(lblCfg.textOuterShadowOpacity ?? props.textOuterShadowOpacity ?? grpCfg?.textOuterShadowOpacity, defaultOutOpacity, 0, 100) / 100;
  const useCustomTextShadows = !hasEngraveOrCavityGlow && (inOpacity > 0 || outOpacity > 0);
  const inDx = clampNum(lblCfg.textInnerShadowX ?? props.textInnerShadowX ?? grpCfg?.textInnerShadowX, 0, -50, 50);
  const inDy = clampNum(lblCfg.textInnerShadowY ?? props.textInnerShadowY ?? grpCfg?.textInnerShadowY, isLinearGrain ? 1 : 0.65, -50, 50);
  const inBlur = Math.max(0.01, clampNum(lblCfg.textInnerShadowBlur ?? props.textInnerShadowBlur ?? grpCfg?.textInnerShadowBlur, isLinearGrain ? 0.8 : 0.5, 0, 40));
  const inColor = String(lblCfg.textInnerShadowColor ?? props.textInnerShadowColor ?? grpCfg?.textInnerShadowColor ?? (isLinearGrain ? "#000000" : "#161618")).trim() || "#161618";

  const outDx = clampNum(lblCfg.textOuterShadowX ?? props.textOuterShadowX ?? grpCfg?.textOuterShadowX, 0, -50, 50);
  const outDy = clampNum(lblCfg.textOuterShadowY ?? props.textOuterShadowY ?? grpCfg?.textOuterShadowY, isLinearGrain ? 1 : 0.65, -50, 50);
  const outBlur = Math.max(0.01, clampNum(lblCfg.textOuterShadowBlur ?? props.textOuterShadowBlur ?? grpCfg?.textOuterShadowBlur, isLinearGrain ? 0.8 : 0.5, 0, 40));
  const outColor = String(lblCfg.textOuterShadowColor ?? props.textOuterShadowColor ?? grpCfg?.textOuterShadowColor ?? "#ffffff").trim() || "#ffffff";

  const resolvedLabelColor = useMemo(() => {
    if (rawLabelColor) return rawLabelColor;
    if (isLinearGrain || hasCustomTint) {
      return computeContrastColor(resolvedTint, resolvedHighlight, isLinearGrain);
    }
    return undefined;
  }, [rawLabelColor, isLinearGrain, hasCustomTint, resolvedTint, resolvedHighlight]);

  const topFont = typeof props.font === "string" && props.font.trim() ? props.font.trim() : undefined;
  const rawFont = topFont ?? lblCfg.font ?? grpCfg?.font ?? (isLinearGrain ? '"DM Sans", sans-serif' : undefined);
  const resolvedFont = rawFont && String(rawFont).trim() === "inherit" ? "inherit" : rawFont;
  const resolvedFontSize = lblCfg.fontSize ?? props.fontSize ?? grpCfg?.fontSize ?? (isLinearGrain ? 19 : undefined);
  const resolvedFontWeight = lblCfg.fontWeight ?? props.fontWeight ?? grpCfg?.fontWeight;
  const resolvedLineHeight = lblCfg.lineHeight ?? props.lineHeight ?? grpCfg?.lineHeight;

  const labelStyle: CSSProperties = {
    position: "relative",
    zIndex: 2,
    ...(resolvedFont && String(resolvedFont).trim() ? { fontFamily: String(resolvedFont).trim() } : {}),
    ...(typeof resolvedFontSize === "number" && Number.isFinite(resolvedFontSize) && resolvedFontSize > 0
      ? { fontSize: `${clampNum(resolvedFontSize, 8, 8, 160)}px` }
      : {}),
    ...(resolvedFontWeight !== undefined && String(resolvedFontWeight).trim() !== ""
      ? { fontWeight: resolvedFontWeight as CSSProperties["fontWeight"] }
      : {}),
    ...(resolvedLineHeight !== undefined && String(resolvedLineHeight).trim() !== ""
      ? { lineHeight: resolvedLineHeight }
      : {}),
    ...(hasEngraveOrCavityGlow
      ? {
          backgroundImage: engravedLabelFill,
          backgroundClip: "text",
          WebkitBackgroundClip: "text",
          color: "transparent",
          WebkitTextFillColor: "transparent",
          WebkitTextStroke: "0px transparent",
          textShadow: engravedTextShadow,
        }
      : {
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
                filter: `url(#${uid})`,
              }
            : {}),
        }),
  };

  const activeTransitionMs = active ? resolvedSelectSpeed : hovered ? resolvedHoverSpeed : resolvedSelectSpeed;
  const rootVars: Record<string, string | number | undefined> = {
    "--button-outer-width": effectiveRootWidth ? String(effectiveRootWidth) : outerWidth,
    "--button-width": "100%",
    "--button-height": outerHeight,
    "--ecmd-motion-ms": `${activeTransitionMs}ms`,
    ...(typeof resolvedRadius === "number" && Number.isFinite(resolvedRadius) && resolvedRadius >= 0
      ? {
          "--ecmd-custom-radius": `${clampNum(resolvedRadius, 4, 0, 999)}px`,
          "--button-radius": `${clampNum(resolvedRadius, 4, 0, 999)}px`,
        }
      : {}),
  };

  const resolvedLabelText = typeof label === "string" && label.length > 0 ? label : "Exterior";
  const activeVbHeight = parsedCustomSvg ? parsedCustomSvg.vbHeight : 24;
  const vbScale = activeVbHeight / Math.max(1, resolvedIconSize);
  const engraveDy = Number((resolvedEngraveDepth * vbScale).toFixed(3));
  const innerGlowBlur = Number(Math.max(0.15, resolvedLabelGlow * 0.22 * vbScale).toFixed(3));
  const outerHaloBlur = Number(Math.max(0.2, resolvedLabelGlow * 0.52 * vbScale).toFixed(3));
  const iconInkColor = isCavityLit ? `color-mix(in srgb,${activeLightColor} 82%,#fff)` : cavityInk;

  const iconElement = props.iconSlot ? (
    <span
      style={{
        width: `${resolvedIconSize}px`,
        height: `${resolvedIconSize}px`,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        flexShrink: 0,
        color: iconInkColor,
      }}
    >
      {props.iconSlot}
    </span>
  ) : (
    <svg
      viewBox={parsedCustomSvg ? parsedCustomSvg.viewBox : "0 0 24 24"}
      width={resolvedIconSize}
      height={resolvedIconSize}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      style={{
        width: `${resolvedIconSize}px`,
        height: `${resolvedIconSize}px`,
        flexShrink: 0,
        color: iconInkColor,
        overflow: "visible",
      }}
    >
      <defs>
        <filter id={iconFilterId} x="-75%" y="-75%" width="250%" height="250%" colorInterpolationFilters="sRGB">
          <feGaussianBlur in="SourceAlpha" stdDeviation={outerHaloBlur} result="haloBlur" />
          <feFlood floodColor={activeLightColor} floodOpacity={isCavityLit && resolvedLabelGlow > 0 ? 0.72 : 0} result="haloColor" />
          <feComposite in="haloColor" in2="haloBlur" operator="in" result="outerHalo" />

          <feOffset in="SourceAlpha" dx="0" dy={engraveDy} result="lipOffset" />
          <feComposite in="lipOffset" in2="SourceAlpha" operator="out" result="lipMask" />
          <feFlood floodColor="#ffffff" floodOpacity={resolvedEngraveDepth > 0 ? 0.68 : 0} result="lipColor" />
          <feComposite in="lipColor" in2="lipMask" operator="in" result="bottomLip" />

          <feGaussianBlur in="SourceAlpha" stdDeviation={innerGlowBlur} result="coreBlur" />
          <feComposite in="coreBlur" in2="SourceAlpha" operator="in" result="coreMask" />
          <feFlood floodColor="#ffffff" floodOpacity={isCavityLit ? 0.78 : 0} result="coreColor" />
          <feComposite in="coreColor" in2="coreMask" operator="in" result="innerGlow" />

          <feOffset in="SourceAlpha" dx="0" dy={engraveDy} result="cutOffset" />
          <feComposite in="SourceAlpha" in2="cutOffset" operator="out" result="cutMask" />
          <feFlood floodColor="#000000" floodOpacity={resolvedEngraveDepth > 0 ? 0.76 : 0} result="cutColor" />
          <feComposite in="cutColor" in2="cutMask" operator="in" result="topCut" />

          <feMerge>
            <feMergeNode in="outerHalo" />
            <feMergeNode in="bottomLip" />
            <feMergeNode in="SourceGraphic" />
            <feMergeNode in="innerGlow" />
            <feMergeNode in="topCut" />
          </feMerge>
        </filter>
      </defs>
      {parsedCustomSvg ? (
        <g
          filter={`url(#${iconFilterId})`}
          fill={parsedCustomSvg.fill}
          stroke={parsedCustomSvg.stroke}
          {...(parsedCustomSvg.strokeWidth ? { strokeWidth: parsedCustomSvg.strokeWidth } : {})}
          {...(parsedCustomSvg.strokeLinecap ? { strokeLinecap: parsedCustomSvg.strokeLinecap } : {})}
          {...(parsedCustomSvg.strokeLinejoin ? { strokeLinejoin: parsedCustomSvg.strokeLinejoin } : {})}
          dangerouslySetInnerHTML={{ __html: parsedCustomSvg.innerHtml }}
        />
      ) : (
        <g filter={`url(#${iconFilterId})`}>{BUILTIN_ICON_PATHS[resolvedIconName] || BUILTIN_ICON_PATHS["Plus"]}</g>
      )}
    </svg>
  );

    const faceInset = isSeamless ? "0px" : "0.25px";

  return (
    <div
      ref={rootRef}
      id={resolvedId}
      {...(resolvedLockPosition ? { "data-ecmd-lock-selected": "true" } : {})}
      data-ecmd-alloy-motion="true"
      data-ecmd-btn-mode={effectiveMomentary ? "momentary" : resolvedMode}
      data-ecmd-selected={active ? "true" : "false"}
      data-ecmd-finish={activeFinish}
      data-ecmd-grain={resolvedGrainStyle}
      data-ecmd-mounting={resolvedMounting}
      data-ecmd-transparent={resolvedTransparent ? "true" : "false"}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      {...((props.stickTo || props["data-ecmd-stick-to"]) ? { "data-ecmd-stick-to": String(props.stickTo || props["data-ecmd-stick-to"]).trim() } : {})}
      className={["ecmd-steel-button-root button-mount", (props.themeGroup || "").replace(/^\.+/, "").replace(/^none$/, ""), (props.customClass || "").split(/[\s,]+/).map((t) => t.trim().replace(/^\.+/, "")).filter(Boolean).join(" "), className].filter(Boolean).join(" ").trim()}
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

      {isRaised && !isSeamless && !resolvedLockPosition && (
        <span
          aria-hidden="true"
          data-ecmd-hover-shadow="true"
          style={{
            position: "absolute",
            inset: "4px 6px 0px 6px",
            borderRadius: "var(--button-radius)",
            boxShadow: `${fmtPx(resolvedShadowX)} ${fmtPx(resolvedShadowY + 6)} ${fmtPx(resolvedShadowBlur + 8)} ${fmtPx(resolvedShadowSpread)} ${resolvedShadowColor}`,
            opacity: motionOffset < 0 ? 0.55 : 0,
            transition: `opacity ${activeTransitionMs}ms cubic-bezier(.22,1,.36,1)`,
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
          ...(rimBackgroundOverride ? { background: rimBackgroundOverride } : {}),
          transform: resolvedLockPosition ? "none" : `translate3d(0, ${fmtPx(motionOffset)}, 0)`,
          backfaceVisibility: "hidden",
          boxShadow: rig.combinedButtonShadow,
          transition: `transform ${activeTransitionMs}ms cubic-bezier(.22,1,.36,1)`,
        }}
        type="button"
        data-ecmd-selected={active ? "true" : "false"}
        {...(effectiveMomentary ? {} : { "aria-pressed": active })}
        aria-label={resolvedLabelText}
        onClick={handleClick}
      >
        <span
          className="steel-face"
          style={{
            inset: faceInset,
            borderRadius: isSeamless ? "var(--button-radius)" : "max(0px, calc(var(--button-radius) - 0.25px))",
            boxShadow: computedFaceBevel,
            overflow: "hidden",
            transition: "none",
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
          {useCustomSlot && children ? (
            <span style={{ position: "relative", zIndex: 2 }}>{children}</span>
          ) : (
            <span
              className="alloy-content"
              style={{
                position: "relative",
                zIndex: 2,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexDirection: resolvedIconPosition === "Right" ? "row-reverse" : "row",
                gap: `${resolvedIconGap}px`,
                maxWidth: "100%",
                maxHeight: "100%",
                padding: resolvedContentMode === "Icon only" ? "0px" : "2px 8px",
              }}
            >
              {resolvedContentMode !== "Text only" && iconElement}
              {resolvedContentMode !== "Icon only" && (
                <span className="button-label" style={labelStyle}>
                  {resolvedLabelText}
                </span>
              )}
            </span>
          )}
        </span>
      </button>
    </div>
  );
}

export default EcmdBrushedSteelButton;
